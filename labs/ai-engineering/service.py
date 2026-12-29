"""Local teaching service. Public demo facts only, no customer records."""
import asyncio
import json
import logging
import os
from contextlib import asynccontextmanager
from pathlib import Path
from time import perf_counter
from typing import Literal
from uuid import uuid4

import httpx
from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import Field

from forecast import Artifact, Record, Trip

log = logging.getLogger("dispatch")
DEFAULT = Path(__file__).with_name("candidate.json")


class Estimate(Record):
    minutes: float
    revision: str


class Question(Record):
    text: str = Field(min_length=1, max_length=400, pattern=r"\S")


class Intent(Record):
    topic: Literal["estimate", "other"]


class Reply(Record):
    outcome: Literal["explained", "review"]
    text: str


REVIEW = Reply(outcome="review", text="Ask a dispatcher.")
EXPLAIN = Reply(outcome="explained", text="The estimate uses queue length and distance.")


async def classify(client: httpx.AsyncClient, model: str, question: Question) -> Intent:
    response = await client.post("/api/chat", json={
        "model": model, "stream": False, "format": Intent.model_json_schema(),
        "messages": [
            {"role": "system", "content": "Choose estimate only for how this estimate is calculated. Otherwise choose other."},
            {"role": "user", "content": question.text},
        ],
    })
    response.raise_for_status()
    body = response.json()
    if body["done"] is not True or body.get("done_reason") == "length":
        raise ValueError("incomplete generation")
    return Intent.model_validate_json(body["message"]["content"])


def create_app(path=DEFAULT, model=None, transport=None, budget=2.0):
    @asynccontextmanager
    async def lifespan(app):
        app.state.forecast = Artifact.model_validate_json(path.read_bytes())
        app.state.slots = asyncio.Semaphore(2)
        async with httpx.AsyncClient(base_url="http://127.0.0.1:11434", trust_env=False,
                                     transport=transport, timeout=budget) as client:
            app.state.client = client
            yield

    app = FastAPI(lifespan=lifespan)

    @app.middleware("http")
    async def measure(request: Request, call_next):
        start = perf_counter()
        rid = uuid4().hex
        status = 500
        try:
            response = await call_next(request)
            status = response.status_code
            response.headers["X-Request-ID"] = rid
            response.headers["Cache-Control"] = "no-store"
            return response
        finally:
            route = request.scope.get("route")
            log.info(json.dumps({
                "event": "response_selected", "request_id": rid,
                "route": getattr(route, "path", "unmatched"), "status": status,
                "elapsed_ms": round((perf_counter() - start) * 1000, 2),
                "revision": app.state.forecast.revision,
                "reason": getattr(request.state, "reason", "none"),
            }))

    @app.exception_handler(RequestValidationError)
    async def invalid(request, exc):
        return JSONResponse({"detail": "Check the request schema."}, status_code=422)

    @app.get("/ready")
    async def ready():
        return {"revision": app.state.forecast.revision, "assistant_configured": model is not None}

    @app.post("/v1/estimates")
    async def estimate(trip: Trip) -> Estimate:
        artifact = app.state.forecast
        return Estimate(minutes=artifact.predict(trip), revision=artifact.revision)

    @app.post("/v1/questions")
    async def explain(question: Question, request: Request) -> Reply:
        if not model:
            request.state.reason = "disabled"
            return REVIEW
        if app.state.slots.locked():
            raise HTTPException(503, "Assistant busy")
        async with app.state.slots:
            try:
                async with asyncio.timeout(budget):
                    intent = await classify(app.state.client, model, question)
            except (TimeoutError, httpx.TimeoutException):
                request.state.reason = "timeout"
                return REVIEW
            except httpx.HTTPError:
                request.state.reason = "upstream"
                return REVIEW
            except (KeyError, TypeError, ValueError):
                request.state.reason = "invalid_output"
                return REVIEW
        request.state.reason = intent.topic
        return EXPLAIN if intent.topic == "estimate" else REVIEW

    return app


def local():
    logging.basicConfig(level=logging.INFO, format="%(message)s")
    return create_app(model=os.getenv("DEMO_OLLAMA_MODEL") or None)
