WITH candidate AS (
  SELECT order_id FROM kitchen_jobs
  WHERE completed_at IS NULL AND attempts < 5
    AND (lease_until IS NULL OR lease_until < now())
  ORDER BY order_id LIMIT 1 FOR UPDATE SKIP LOCKED
)
UPDATE kitchen_jobs AS job
SET lease_until = now() + interval '30 seconds',
    claim = gen_random_uuid(), attempts = attempts + 1
FROM candidate
WHERE job.order_id = candidate.order_id
RETURNING job.order_id, job.claim, job.attempts;
