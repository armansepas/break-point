import { expect } from 'vitest'
import { createApi } from '../../api/app.ts'
import { reserve } from '../../api/orders.ts'
import { test, sqlFile } from './shop.ts'

test('four simultaneous copies make one receipt and consume two bowls', async ({ shop }) => {
  const app = createApi(shop)
  const attempt = crypto.randomUUID()
  const order = (quantity: number) => app.request('/orders', {
    method: 'POST', body: JSON.stringify({ attempt, quantity })
  })
  const replies = await Promise.all([order(2), order(2), order(2), order(2)])
  expect(replies.map(r => r.status).sort()).toEqual([200, 200, 200, 201])
  const receipts = await Promise.all(replies.map(r => r.json()))
  expect(receipts[0]).toMatchObject({ cents: 2000, quantity: 2 })
  for (const receipt of receipts) expect(receipt).toEqual(receipts[0])
  expect((await order(1)).status).toBe(409)
  expect(await (await app.request('/menu')).json()).toMatchObject({ remaining: 10 })
})

test('two independent requests cannot both spend the last bowl', async ({ shop }) => {
  await shop.query('UPDATE stock SET remaining=1')
  const buy = () => reserve(shop, crypto.randomUUID(), 1)
  const race = await Promise.all([buy(), buy()])
  expect(race.map(r => r.status).sort()).toEqual([201, 409])
  expect((await shop.query('SELECT remaining FROM stock')).rows).toEqual([{ remaining: 0 }])
  expect((await shop.query('SELECT quantity FROM orders')).rows).toEqual([{ quantity: 1 }])
})

test('a populated shop survives two migration runs and an old retry', async ({ shop }) => {
  const key = crypto.randomUUID()
  const first = await reserve(shop, key, 2)
  expect(first.status).toBe(201)
  for (const name of ['001', '002', '001', '002']) await shop.query(await sqlFile(name))
  expect(await reserve(shop, key, 2)).toEqual({ status: 200, body: first.body })
  expect((await shop.query('SELECT remaining FROM stock')).rows).toEqual([{ remaining: 10 }])
  expect((await shop.query('SELECT * FROM payments')).rows).toEqual([])
})
