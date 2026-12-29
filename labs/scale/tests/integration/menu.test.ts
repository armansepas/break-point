import { createClient } from 'redis'
import { expect } from 'vitest'
import { createApi } from '../../api/app.ts'
import { test } from './shop.ts'

test('stale Redis cannot approve a sale and losing the cache still permits reads', async ({ shop }) => {
  const url = process.env.TEST_REDIS_URL
  if (!url || !/^redis:\/\/127\.0\.0\.1:\d+$/.test(url)) throw Error('Use the disposable Redis service')
  const cache = createClient({ url })
  await cache.connect()
  try {
    const app = createApi(shop, cache)
    const menu = async () => (await app.request('/menu')).json()
    expect(await menu()).toEqual({ source: 'database', remaining: 12 })
    await expect.poll(menu).toEqual({ source: 'cache', remaining: 12 })
    await shop.query('UPDATE stock SET remaining=0')
    const response = await app.request('/orders', {
      method: 'POST', body: JSON.stringify({ attempt: crypto.randomUUID(), quantity: 1 })
    })
    expect(response.status).toBe(409)
    expect(await response.json()).toEqual({ error: 'Too few bowls' })
    cache.destroy()
    expect(await menu()).toEqual({ source: 'database', remaining: 0 })
  } finally {
    if (cache.isOpen) cache.destroy()
  }
})
