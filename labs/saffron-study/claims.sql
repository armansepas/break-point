-- Run with psql -v ON_ERROR_STOP=1 in a disposable database.
BEGIN;
CREATE TEMP TABLE assignments (
    order_id bigint PRIMARY KEY,
    courier_id bigint,
    version integer NOT NULL DEFAULT 0,
    released_at timestamptz
);
CREATE UNIQUE INDEX one_active_trip
    ON assignments(courier_id) WHERE released_at IS NULL;
INSERT INTO assignments (order_id) VALUES (42), (43);

-- Two responses to the same offer. Only the first returns a row.
UPDATE assignments SET courier_id=7, version=version+1
WHERE order_id=42 AND courier_id IS NULL AND version=0 AND released_at IS NULL
RETURNING order_id, courier_id, version;
UPDATE assignments SET courier_id=8, version=version+1
WHERE order_id=42 AND courier_id IS NULL AND version=0 AND released_at IS NULL
RETURNING order_id, courier_id, version;

DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM assignments WHERE order_id=42 AND courier_id=7 AND version=1) THEN
        RAISE EXCEPTION 'late claim overwrote the winner';
    END IF;
    BEGIN
        UPDATE assignments SET courier_id=7 WHERE order_id=43;
        RAISE EXCEPTION 'double booking was allowed';
    EXCEPTION WHEN unique_violation THEN
        RAISE NOTICE 'courier 7 still holds 42';
    END;
END $$;
UPDATE assignments SET released_at=now(), version=version+1 WHERE order_id=42;
UPDATE assignments SET courier_id=7, version=version+1 WHERE order_id=43;
TABLE assignments;
ROLLBACK;
