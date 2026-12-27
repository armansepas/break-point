CREATE TABLE dishes (
 id int PRIMARY KEY, name text NOT NULL, stock int NOT NULL CHECK(stock>=0),
 price_cents int NOT NULL CHECK(price_cents>0)
);
INSERT INTO dishes VALUES (7,'Lemon rice bowl',12,800),(8,'Sumac wrap',8,600);
CREATE TABLE orders (
 id int GENERATED ALWAYS AS IDENTITY (START WITH 42) PRIMARY KEY,
 request_key text UNIQUE NOT NULL, dish_id int REFERENCES dishes NOT NULL,
 quantity int NOT NULL CHECK(quantity>0), topping text NOT NULL,
 total_cents int NOT NULL, status text NOT NULL DEFAULT 'placed',
 created_at timestamptz DEFAULT now(), delivered_at timestamptz
);
CREATE TABLE outbox (
 event_id text PRIMARY KEY, payload jsonb NOT NULL, published_at timestamptz
);
CREATE TABLE jobs (
 event_id text PRIMARY KEY REFERENCES outbox, status text DEFAULT 'pending',
 attempts int DEFAULT 0, available_at timestamptz DEFAULT now(), lease_until timestamptz
);
