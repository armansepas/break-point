import { serve } from '@hono/node-server'
import { Pool } from 'pg'
import { createClient } from 'redis'
import { createApi } from './app.ts'

const pool = process.env.DATABASE_URL ? new Pool({
  connectionString: process.env.DATABASE_URL, max: 5, connectionTimeoutMillis: 1500,
  statement_timeout: 2500, idle_in_transaction_session_timeout: 5000
}) : undefined
pool?.on('error', () => console.error('Idle database connection failed'))
const cache = process.env.REDIS_URL ? createClient({
  url: process.env.REDIS_URL, disableOfflineQueue: true, socket: { reconnectStrategy: false }
}) : undefined
cache?.on('error', () => console.warn('Cache unavailable'))
void cache?.connect().catch(() => {})
const api = createApi(pool, cache)
serve({ fetch: api.fetch, hostname: process.env.HOST_BIND ?? '127.0.0.1',
  port: Number(process.env.PORT ?? 4000) })
