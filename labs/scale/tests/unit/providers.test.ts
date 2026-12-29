import { expect, test, vi } from 'vitest'
import { S3Client } from '@aws-sdk/client-s3'
import Stripe from 'stripe'
import { checkout, upload } from '../../api/extensions.ts'

test('two upload grants name different private keys and expire in two minutes', async () => {
  const client = new S3Client({ region: 'us-east-1',
    credentials: { accessKeyId: 'practice', secretAccessKey: 'practice' } })
  try {
    const first = await upload(client, 'olive-practice')
    const second = await upload(client, 'olive-practice')
    expect(first.key).toMatch(/^quarantine\//)
    expect(first.key).not.toBe(second.key)
    const url = new URL(first.url)
    expect(url.pathname).toBe('/' + first.key)
    expect(url.searchParams.get('X-Amz-Expires')).toBe('120')
  } finally {
    client.destroy()
  }
})

test('the provider sees one complete receipt and a stable retry key', async () => {
  const stripe = new Stripe('sk_test_local')
  const create = vi.spyOn(stripe.checkout.sessions, 'create')
    .mockRejectedValue(new Error('simulated timeout'))
  const send = () => checkout(stripe, { id: 42, cents: 2000 }, 'https://example.org/return')
  await expect(send()).rejects.toThrow('simulated timeout')
  await expect(send()).rejects.toThrow('simulated timeout')
  expect(create).toHaveBeenCalledTimes(2)
  for (const [request, options] of create.mock.calls) {
    expect(request).toMatchObject({ mode: 'payment', line_items: [
      { quantity: 1, price_data: { currency: 'usd', unit_amount: 2000 } }
    ] })
    expect(options).toEqual({ idempotencyKey: 'olive:checkout:42' })
  }
})
