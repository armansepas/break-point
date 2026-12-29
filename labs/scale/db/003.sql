BEGIN;
ALTER TABLE kitchen_jobs ADD COLUMN IF NOT EXISTS lease_until timestamptz;
ALTER TABLE kitchen_jobs ADD COLUMN IF NOT EXISTS claim uuid;
ALTER TABLE kitchen_jobs ADD COLUMN IF NOT EXISTS attempts integer NOT NULL DEFAULT 0;
COMMIT;
