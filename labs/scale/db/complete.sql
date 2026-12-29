UPDATE kitchen_jobs SET completed_at = now()
WHERE claim = $1::uuid AND completed_at IS NULL AND lease_until > now()
RETURNING order_id;
