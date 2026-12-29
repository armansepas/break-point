import Stripe from 'stripe'
import { expect } from 'vitest'
import { paid } from '../../api/extensions.ts'
import { reserve } from '../../api/orders.ts'
import { test, sqlFile } from './shop.ts'

test('only a matching signed payment can enqueue a ticket, exactly once', async ({ shop }) => {
  await shop.query(await sqlFile('002'))
  const order = await reserve(shop, crypto.randomUUID(), 2)
  if (order.status !== 201) throw Error('Fixture order failed')
  await shop.query("INSERT INTO payments VALUES ($1,'cs_test_example',NULL)", [order.body.id])
  const stripe = new Stripe('sk_test_local')
  const secret = 'local-only'
  function notify(overrides = {}, tamper = false) {
    const payload = JSON.stringify({ type: 'checkout.session.completed', livemode: false,
      data: { object: { id: 'cs_test_example', payment_status: 'paid', currency: 'usd',
        amount_total: 2000, ...overrides } } })
    const header = stripe.webhooks.generateTestHeaderString({ payload, secret })
    return paid(shop, stripe, tamper ? payload + ' ' : payload, header, secret)
  }
  await expect(notify({}, true)).rejects.toThrow()
  for (const change of [{ amount_total: 13 }, { currency: 'eur' },
    { payment_status: 'unpaid' }, { id: 'cs_wrong' }]) {
    expect(await notify(change)).toBe(false)
  }
  expect((await shop.query('TABLE kitchen_jobs')).rowCount).toBe(0)
  expect((await Promise.all([notify(), notify()])).sort()).toEqual([false, true])
  expect((await shop.query('SELECT order_id FROM kitchen_jobs')).rows)
    .toEqual([{ order_id: order.body.id }])
})
