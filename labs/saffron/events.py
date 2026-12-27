import json
import sys
import time

from confluent_kafka import Consumer, Producer
from kitchen import db

topic = "orders.v1"
broker = {"bootstrap.servers": "kafka:9092"}


def relay():
    producer = Producer({**broker, "enable.idempotence": True, "message.timeout.ms": 10000})
    while True:
        with db() as conn:
            row = conn.execute("""SELECT * FROM outbox WHERE published_at IS NULL
                ORDER BY event_id LIMIT 1 FOR UPDATE SKIP LOCKED""").fetchone()
            if row:
                # A crash between the broker acknowledgement and SQL commit can replay this event.
                ack = []
                producer.produce(topic, key=str(row["payload"]["order_id"]),
                                 value=json.dumps(row["payload"]), on_delivery=lambda err, msg: ack.append(err))
                producer.flush(11)
                if ack == [None]:
                    conn.execute("UPDATE outbox SET published_at=now() WHERE event_id=%s", (row["event_id"],))
                    print("published", row["event_id"])
        if not row:
            time.sleep(0.5)


def consume():
    reader = Consumer({**broker, "group.id": "dispatch", "auto.offset.reset": "earliest",
                       "enable.auto.commit": False})
    reader.subscribe([topic])
    while True:
        msg = reader.poll(1)
        if not msg or msg.error():
            continue
        event_id = json.loads(msg.value())["event_id"]
        with db() as conn:
            conn.execute("INSERT INTO jobs(event_id) VALUES (%s) ON CONFLICT DO NOTHING", (event_id,))
        reader.commit(message=msg, asynchronous=False)
        print("received", event_id)


def worker():
    while True:
        with db() as conn:
            job = conn.execute("""
                UPDATE jobs SET attempts=attempts+1, status='running', lease_until=now()+interval '15 seconds'
                WHERE event_id=(SELECT event_id FROM jobs WHERE (status='pending' AND available_at<=now())
                    OR (status='running' AND lease_until<now())
                    ORDER BY available_at LIMIT 1 FOR UPDATE SKIP LOCKED) RETURNING *""").fetchone()
        if not job:
            time.sleep(0.5)
            continue
        with db() as conn:
            # Only the current lease holder may finish the job and accept this order.
            owned = conn.execute("""UPDATE jobs SET status='done', lease_until=NULL
                WHERE event_id=%s AND attempts=%s AND status='running' AND lease_until>now()
                RETURNING event_id""", (job["event_id"], job["attempts"])).fetchone()
            if owned:
                conn.execute("""UPDATE orders SET status='accepted' FROM outbox
                    WHERE id=(payload->>'order_id')::int AND event_id=%s AND status='placed'""",
                             (job["event_id"],))
                print("accepted", job["event_id"])


if __name__ == "__main__":
    {"relay": relay, "consumer": consume, "worker": worker}[sys.argv[1]]()
