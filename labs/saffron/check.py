"""Integration checks. Run only against an empty, disposable Saffron lab."""
import json
import os
import time
from concurrent.futures import ThreadPoolExecutor
from urllib.request import Request, urlopen
from urllib.error import HTTPError

base = "http://127.0.0.1:" + os.getenv("SAFFRON_PORT", "3000")


def request(path, body=None, key="lunch-42"):
    headers = {"Content-Type": "application/json", "Idempotency-Key": key}
    try:
        with urlopen(Request(base + path, json.dumps(body).encode() if body else None,
                             headers=headers), timeout=8) as response:
            return json.load(response)
    except HTTPError as exc:
        return exc.code


def wait_for(field, value):
    for _ in range(100):
        row = request("/orders/42")
        if isinstance(row, dict) and row[field] == value:
            return row
        time.sleep(0.5)
    raise AssertionError(row)


basket = dict(dish_id=7, quantity=2, topping="tofu")
if __name__ == "__main__":
    assert request("/report")["orders"] == 0, "Use a new Compose project"
    with ThreadPoolExecutor(4) as pool:
        replies = list(pool.map(lambda _: request("/orders", basket), range(4)))
        assert all(r["id"] == 42 and r["total_cents"] == 2000 for r in replies), replies
        assert request("/menu")[0]["stock"] == 10
        assert request("/orders", {**basket, "quantity": 1}) == 409
        assert request("/orders", {**basket, "quantity": 0}) == 422
        print("Same order survived four requests. Waiting for the worker.", flush=True)
        assert wait_for("status", "accepted")["job"] == "done"
        assert request("/orders/42/advance", {"expected": "accepted"})["status"] == "in_transit"
        assert request("/orders/42/advance", {"expected": "accepted"}) == 409
        assert request("/orders/42/advance", {"expected": "in_transit"})["status"] == "delivered"
        rival = {**basket, "quantity": 8}
        results = list(pool.map(lambda key: request("/orders", rival, key), ["a", "b"]))
        assert results.count(409) == 1 and request("/menu")[0]["stock"] == 2
        assert request("/report") == dict(orders=2, delivered=1, delivered_cents=2000,
                                           model_error_minutes=1.5, baseline_error_minutes=3.5)
    print("Delivery, stale actions, stock race, analytics and ETA passed.")
