import os
from typing import Literal

import psycopg
from fastapi import FastAPI, Header, HTTPException
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb
from pydantic import BaseModel, ConfigDict, Field

from eta import predict, score

app = FastAPI()


def db():
    return psycopg.connect(os.environ["DATABASE_URL"], row_factory=dict_row)


class Basket(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    dish_id: int
    quantity: int = Field(ge=1, le=8)
    topping: Literal["plain", "tofu"]


@app.get("/menu")
def menu():
    with db() as conn:
        return conn.execute("SELECT * FROM dishes ORDER BY id").fetchall()


@app.post("/orders")
def place(basket: Basket, idempotency_key: str = Header(min_length=1, max_length=100)):
    with db() as conn:
        # Serialize requests with this key before reading an existing receipt.
        conn.execute("SELECT pg_advisory_xact_lock(hashtext(%s))", (idempotency_key,))
        old = conn.execute("SELECT * FROM orders WHERE request_key=%s", (idempotency_key,)).fetchone()
        if old:
            if any(old[k] != v for k, v in basket.model_dump().items()):
                raise HTTPException(409, "This key belongs to a different basket")
            return old
        dish = conn.execute(
            "UPDATE dishes SET stock=stock-%s WHERE id=%s AND stock >= %s RETURNING price_cents",
            (basket.quantity, basket.dish_id, basket.quantity),
        ).fetchone()
        if not dish:
            raise HTTPException(409, "Insufficient stock")
        subtotal = (dish["price_cents"] + (200 if basket.topping == "tofu" else 0)) * basket.quantity
        order = conn.execute(
            """INSERT INTO orders (request_key,dish_id,quantity,topping,total_cents)
               VALUES (%s,%s,%s,%s,%s) RETURNING *""",
            (idempotency_key, basket.dish_id, basket.quantity, basket.topping,
             subtotal + (300 if subtotal < 2000 else 0)),
        ).fetchone()
        event = {"event_id": f"order-{order['id']}-placed", "order_id": order["id"],
                 "total_cents": order["total_cents"]}
        conn.execute("INSERT INTO outbox(event_id,payload) VALUES (%s,%s)",
                     (event["event_id"], Jsonb(event)))
        return order


@app.get("/orders/{order_id}")
def track(order_id: int):
    with db() as conn:
        row = conn.execute("""
            SELECT o.*, e.event_id,e.published_at,j.status AS job,j.attempts
            FROM orders o JOIN outbox e ON e.event_id='order-' || o.id || '-placed'
            LEFT JOIN jobs j USING (event_id) WHERE o.id=%s""", (order_id,)).fetchone()
        if not row:
            raise HTTPException(404, "No such order")
        return {**row, "eta_minutes": predict(2.5)}


class Transition(BaseModel):
    expected: Literal["accepted", "in_transit"]


@app.post("/orders/{order_id}/advance")
def advance(order_id: int, change: Transition):
    with db() as conn:
        row = conn.execute("""
            UPDATE orders SET status=CASE WHEN status='accepted' THEN 'in_transit' ELSE 'delivered' END,
            delivered_at=CASE WHEN status='in_transit' THEN now() END
            WHERE id=%s AND status=%s RETURNING *""", (order_id, change.expected)).fetchone()
        if not row:
            raise HTTPException(409, "Refresh before advancing an order")
        return row


@app.get("/report")
def report():
    with db() as conn:
        data = conn.execute("""SELECT count(*) AS orders, count(delivered_at) AS delivered,
            coalesce(sum(total_cents) FILTER (WHERE delivered_at IS NOT NULL),0) AS delivered_cents
            FROM orders""").fetchone()
        return {**data, **score()}
