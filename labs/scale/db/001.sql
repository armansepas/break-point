BEGIN;
CREATE TABLE IF NOT EXISTS stock (
  dish integer PRIMARY KEY,
  remaining integer NOT NULL CHECK (remaining >= 0)
);
INSERT INTO stock VALUES (7, 12) ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS orders (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  attempt uuid UNIQUE NOT NULL,
  dish integer NOT NULL REFERENCES stock(dish),
  quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 6),
  cents integer NOT NULL CHECK (cents > 0),
  placed_at timestamptz NOT NULL DEFAULT now()
);
COMMIT;
