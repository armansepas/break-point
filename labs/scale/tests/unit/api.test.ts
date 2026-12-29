import { expect, test } from 'vitest'
import { createApi } from '../../api/app.ts'

test('a client cannot set the price', async () => {
  const response = await createApi().request('/quote', {
    method: 'POST', body: JSON.stringify({ quantity: 2, cents: 1 })
  })
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ cents: 2000 })
})

test.each(['{', '{}', '{"quantity":"2"}', '{"quantity":0}', '{"quantity":1.5}', '{"quantity":7}'])(
  'rejects invalid basket %s', async body => {
    expect((await createApi().request('/quote', { method: 'POST', body })).status).toBe(400)
  })

test('a running API can be unready for orders', async () => {
  const app = createApi()
  expect((await app.request('/live')).status).toBe(200)
  expect((await app.request('/ready')).status).toBe(503)
  const order = (attempt: string) => app.request('/orders', {
    method: 'POST', body: JSON.stringify({ quantity: 1, attempt })
  })
  expect((await order('wrong')).status).toBe(400)
  expect((await order(crypto.randomUUID())).status).toBe(503)
  const metrics = await (await app.request('/metrics')).text()
  expect(metrics).toContain('checkout_requests_total{code="400"} 1')
  expect(metrics).toContain('checkout_requests_total{code="503"} 1')
})
