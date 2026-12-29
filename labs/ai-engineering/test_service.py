import asyncio
import json
import tempfile
import unittest
from contextlib import asynccontextmanager
from pathlib import Path

import httpx
from pydantic import ValidationError

from forecast import Artifact, Trip
from service import DEFAULT, create_app
from train import REPLAY, evaluate, fit


@asynccontextmanager
async def api(**options):
    app = create_app(**options)
    async with app.router.lifespan_context(app):
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://lab") as client:
            yield client


def message(content='{"topic":"estimate"}', **extra):
    return httpx.Response(200, json={"done": True, "message": {"content": content}, **extra})


class Release(unittest.TestCase):
    def test_training_and_golden_prediction(self):
        model = Artifact.model_validate_json(DEFAULT.read_bytes())
        self.assertEqual(fit(), model)
        self.assertEqual(model.predict(Trip(queue=2, km=3)), 21)

    def test_replay(self):
        result = evaluate(fit())
        self.assertEqual(result["slices"]["all"], {"n": 5, "old": 3.2, "new": 1.8})
        self.assertEqual(result["slices"]["express"]["new"], 9)
        self.assertEqual(result["decision"], "hold")

    def test_gate_reasons_are_independent(self):
        for extra in ([], [("express", 3, 5, 20)], [("express", 3, 5, 29)]):
            result = evaluate(fit(), REPLAY[:-1] + extra)
            self.assertEqual(result["decision"], "hold")
        self.assertEqual(evaluate(fit(), REPLAY[:-1] + [("express", 1, 1, 13),
                         ("express", 2, 3, 21)])["decision"], "eligible for review")


class Contract(unittest.IsolatedAsyncioTestCase):
    async def test_ready_and_disabled(self):
        async with api() as c:
            self.assertFalse((await c.get("/ready")).json()["assistant_configured"])
            answer = await c.post("/v1/questions", json={"text": "How?"})
            self.assertEqual(answer.json()["outcome"], "review")

    async def test_prediction_and_private_logs(self):
        async with api() as c, self.log_context() as records:
            a = await c.post("/v1/estimates", json={"queue": 2, "km": 3})
            b = await c.post("/v1/questions", json={"text": "private fixture"})
            self.assertEqual(a.json(), {"minutes": 21, "revision": "eta-1"})
            self.assertNotEqual(a.headers["x-request-id"], b.headers["x-request-id"])
            self.assertEqual(a.headers["cache-control"], "no-store")
        self.assertNotIn("private fixture", str(records.output))
        self.assertEqual(json.loads(records.records[0].msg)["request_id"], a.headers["x-request-id"])

    @asynccontextmanager
    async def log_context(self):
        with self.assertLogs("dispatch", level="INFO") as records:
            yield records

    async def test_refusal_does_not_echo_input(self):
        async with api() as c:
            for obj in ({"queue": "2", "km": 3}, {"queue": True, "km": 3},
                        {"queue": 0, "km": 0}, {"queue": 7, "km": 1},
                        {"queue": 1, "km": 1, "secret": "hidden value"}):
                r = await c.post("/v1/estimates", json=obj)
                self.assertEqual(r.status_code, 422)
                self.assertNotIn("hidden value", r.text)

    async def test_schema_mismatch_refuses_startup(self):
        with tempfile.TemporaryDirectory() as d:
            path = Path(d) / "bad.json"
            path.write_text(DEFAULT.read_text().replace("km/v1", "miles/v1"))
            with self.assertRaises(ValidationError):
                async with api(path=path):
                    self.fail("wrong units loaded")

    async def test_approved_text_only(self):
        def provider(request):
            sent = json.loads(request.content)
            self.assertFalse(sent["stream"])
            self.assertEqual(sent["messages"][-1]["role"], "user")
            self.assertIn("topic", sent["format"]["properties"])
            return message()

        async with api(model="fixture", transport=httpx.MockTransport(provider)) as c:
            r = await c.post("/v1/questions", json={"text": "How?"})
            self.assertEqual(r.json()["outcome"], "explained")

    async def test_handoff(self):
        for result in (message("bad"), message('{"topic":"other"}'),
                       message('{"topic":"estimate","refund":1}'), message(done=False),
                       message(done_reason="length"), httpx.Response(503), httpx.Response(200, json={})):
            async with api(model="fixture", transport=httpx.MockTransport(lambda req: result)) as c:
                r = await c.post("/v1/questions", json={"text": "Refund?"})
                self.assertEqual(r.json()["outcome"], "review")

    async def test_timeout_releases_capacity(self):
        async def slow(request):
            await asyncio.sleep(1)
            return message()

        async with api(model="fixture", transport=httpx.MockTransport(slow), budget=0.02) as c:
            for _ in range(3):
                r = await c.post("/v1/questions", json={"text": "How?"})
                self.assertEqual(r.json()["outcome"], "review")

    async def test_saturation_isolates_forecast(self):
        entered, release = asyncio.Event(), asyncio.Event()
        active = 0

        async def slow(request):
            nonlocal active
            active += 1
            if active == 2:
                entered.set()
            await release.wait()
            return message()

        async with api(model="fixture", transport=httpx.MockTransport(slow), budget=5) as c:
            async def ask():
                return await c.post("/v1/questions", json={"text": "How?"})
            tasks = [asyncio.create_task(ask()) for _ in range(2)]
            try:
                await asyncio.wait_for(entered.wait(), 2)
                self.assertEqual((await ask()).status_code, 503)
                r = await c.post("/v1/estimates", json={"queue": 2, "km": 3})
                self.assertEqual(r.json()["minutes"], 21)
            finally:
                release.set()
                await asyncio.gather(*tasks)
            self.assertEqual((await ask()).status_code, 200)
