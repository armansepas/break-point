BEGIN;
CREATE TABLE IF NOT EXISTS payments (
  order_id integer PRIMARY KEY REFERENCES orders(id),
  session_id text UNIQUE NOT NULL,
  paid_at timestamptz
);
CREATE TABLE IF NOT EXISTS kitchen_jobs (
  order_id integer PRIMARY KEY REFERENCES payments(order_id),
  completed_at timestamptz
);
COMMIT;
