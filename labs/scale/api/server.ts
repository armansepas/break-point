import { Hono } from 'hono'
import { serve } from '@hono/node-server'
import { bodyLimit } from 'hono/body-limit'
import { Pool } from 'pg'
import { createClient } from 'redis'
import { quote } from '../price.ts'
import { reserve } from './orders.ts'

const api = new Hono()
const pool = process.env.DATABASE_URL ? new Pool({
  connectionString: process.env.DATABASE_URL, max: 5, connectionTimeoutMillis: 1500,
  statement_timeout: 2500, idle_in_transaction_session_timeout: 5000
}) : null
pool?.on('error', () => console.error('Idle database connection failed'))
const cache = process.env.REDIS_URL ? createClient({
  url: process.env.REDIS_URL, disableOfflineQueue: true, socket: { reconnectStrategy: false }
}) : null
cache?.on('error', () => console.warn('Cache unavailable'))
void cache?.connect().catch(() => {})
const counts = new Map<number, number>()
api.use('/orders', async (c, next) => {
  const start = performance.now()
  await next()
  const status = c.res.status
  counts.set(status, (counts.get(status) ?? 0) + 1)
  console.log(JSON.stringify({ event: 'checkout', requestId: crypto.randomUUID(),
    status, ms: Math.round(performance.now() - start) }))
})
api.use('*', bodyLimit({ maxSize: 1024, onError: c => c.json({ error: 'Too large' }, 413) }))
api.onError((_, c) => c.json({ error: 'Retry the same attempt' }, 503))
api.get('/live', c => c.json({ alive: true }))
api.get('/ready', async c => {
  if (!pool) return c.json({ ready: false }, 503)
  await pool.query('SELECT id FROM orders LIMIT 0')
  return c.json({ ready: true })
})
api.get('/metrics', c => c.text('# TYPE checkout_requests_total counter\n' +
  Array.from(counts, ([code, n]) => `checkout_requests_total{code="${code}"} ${n}\n`).join(''),
  200, { 'Content-Type': 'text/plain; version=0.0.4' }))
api.get('/menu', async c => {
  if (!pool) return c.json({ error: 'Connect PostgreSQL' }, 503)
  const key = 'saffron:v1:dish:7:stock'
  const hit = cache?.isReady ? await cache.get(key).catch(() => null) : null
  if (hit !== null) return c.json({ remaining: Number(hit), source: 'cache' })
  const { rows: [dish] } = await pool.query('SELECT remaining FROM stock WHERE dish=7')
  if (cache?.isReady) void cache.set(key, String(dish.remaining), { EX: 5 }).catch(() => {})
  return c.json({ remaining: dish.remaining, source: 'database' })
})
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
api.on('POST', ['/quote', '/orders'], async c => {
  const body = await c.req.json().catch(() => null)
  if (!body || typeof body !== 'object' || !('quantity' in body)) return c.json({ error: 'Missing quantity' }, 400)
  const n = body.quantity
  if (typeof n !== 'number' || !Number.isInteger(n) || n < 1 || n > 6)
    return c.json({ error: 'Choose one through six bowls' }, 400)
  if (c.req.path === '/quote') return c.json({ cents: quote(n) })
  if (!('attempt' in body) || typeof body.attempt !== 'string' || !uuid.test(body.attempt))
    return c.json({ error: 'Missing or invalid attempt' }, 400)
  if (!pool) return c.json({ error: 'Connect PostgreSQL' }, 503)
  const result = await reserve(pool, body.attempt, n)
  return c.json(result.body, result.status)
})
serve({ fetch: api.fetch, hostname: process.env.HOST_BIND ?? '127.0.0.1',
  port: Number(process.env.PORT ?? 4000) })
