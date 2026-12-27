# Saffron study exercises

These are independent, offline examples with synthetic inputs. The existing service lab in [saffron](../saffron) does not deploy them. No payment account, AI provider, API key or real customer data is needed. Run from this directory after installing dependencies.

## Can two couriers win the same order?

With Go 1.22 or newer and a working race detector, run the following.

```sh
(cd dispatch && go test -race -count=10 ./...)
```

Read [the board](dispatch/dispatch.go) alongside [the tests](dispatch/dispatch_test.go). The winner may change. Exactly one wins, replay succeeds, and one courier cannot take two orders. The example holds everything in one process and accepts an injected test identity.

For the database version, point a **disposable** PostgreSQL session at [claims.sql](claims.sql). Run `psql -v ON_ERROR_STOP=1 -f claims.sql` in that session's environment. It creates a temporary table, runs the requests in sequence, checks the rejected double booking and rolls back. The SQL example demonstrates stale writes, not a parallel benchmark.

## What can support and analytics safely say?

```sh
python3.13 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python report.py
.venv/bin/python support.py
.venv/bin/python -m unittest -v
```

[report.py](report.py) counts three receipts, two deliveries, 3,100 delivered cents and a 38-minute 90th percentile. [support.py](support.py) returns `accepted` for a different snapshot of order 42, before pickup. Its tool uses a fixed identity and its policy lookup only quotes one in-scope revision. [test_study.py](test_study.py) also exercises duplicate events, missing keys, unknown receipts, extra arguments, ambiguous policies and an empty report.
