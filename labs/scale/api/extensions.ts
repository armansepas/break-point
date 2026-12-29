import Stripe from 'stripe'
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import type { Pool } from 'pg'

// Call only with a receipt read from the database after checking its owner.
export function checkout(stripe: Stripe, receipt: { id: number, cents: number }, returnUrl: string) {
  return stripe.checkout.sessions.create({
    mode: 'payment', success_url: returnUrl,
    line_items: [{ quantity: 1, price_data: { currency: 'usd', unit_amount: receipt.cents,
      product_data: { name: 'Olive Kitchen order ' + receipt.id } } }]
  }, { idempotencyKey: 'olive:checkout:' + receipt.id })
}

export async function paid(pool: Pool, stripe: Stripe, raw: string, signature: string, secret: string) {
  const event = stripe.webhooks.constructEvent(raw, signature, secret)
  if (event.livemode || event.type !== 'checkout.session.completed') return false
  const session = event.data.object
  if (session.payment_status !== 'paid' || session.currency !== 'usd') return false
  // One SQL statement makes the payment transition and its job atomic.
  const result = await pool.query(`
    WITH confirmed AS (
      UPDATE payments p SET paid_at=now() FROM orders o
      WHERE p.order_id=o.id AND p.session_id=$1 AND o.cents=$2 AND p.paid_at IS NULL
      RETURNING p.order_id
    )
    INSERT INTO kitchen_jobs(order_id) SELECT order_id FROM confirmed RETURNING order_id
  `, [session.id, session.amount_total])
  return result.rowCount === 1
}

export async function upload(client: S3Client, bucket: string) {
  const key = 'quarantine/' + crypto.randomUUID()
  const url = await getSignedUrl(client, new PutObjectCommand({
    Bucket: bucket, Key: key, ContentType: 'image/jpeg'
  }), { expiresIn: 120 })
  return { key, url }
}
