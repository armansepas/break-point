# Two endpoints, one release decision

Start in [AI Engineering](../../content/notes/AI%20Engineering/_AI%20Engineering.mdx). This local teaching fixture has no accounts, real shipments or public deployment. All times and thresholds are invented. The bundled candidate fails the release exercise on purpose.

From this folder with Python 3.13, activate an isolated environment.

```sh
python3.13 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python train.py
python -m unittest -v
python -m uvicorn service:local --factory --host 127.0.0.1 --port 8765 --no-access-log
```

In another terminal request a prediction and ask about the estimate.

```sh
curl -i http://127.0.0.1:8765/ready
curl -i -H 'Content-Type: application/json' -d '{"queue":2,"km":3}' http://127.0.0.1:8765/v1/estimates
curl -i -H 'Content-Type: application/json' -d '{"text":"How is it calculated?"}' http://127.0.0.1:8765/v1/questions
```

Expect revision eta-1, 21 minutes, then review. Compare the X-Request-ID with the terminal. Change 2 to "2" for a 422. Stop with Ctrl+C.

The bundled artifact is ordinary JSON. To create another without overwriting it, run `python train.py --write trial.local.json` once. Fit uses only TRAIN. The five later rows are a release rehearsal. Overall mean absolute error falls from 3.2 to 1.8 minutes but express error rises from 0 to 9 and has only one observation. The decision is hold. The fixture illustrates the implementation, not generalization.

## Optional local model

The tests run without credentials, downloaded models or outbound calls after dependency installation. The optional path expects an already running Ollama on 127.0.0.1:11434 with a local model supporting structured outputs. Set DEMO_OLLAMA_MODEL to its exact installed name before starting the server. Use synthetic questions only. Two seconds is a deliberately tight deadline for a cold model. A failure routes to review. No ticket is actually created. Tests use HTTPX MockTransport and verify the wire contract, not any model's ability to classify a question.

The application emits one JSON event per ordinary HTTP request via the dispatch logger. Other server/library output may share the terminal. Do not expose this demo publicly. It has no authentication, proxy body cap, persistent queue, or fleet-wide limits.
