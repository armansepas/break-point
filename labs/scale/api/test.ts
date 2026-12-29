import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { Pool } from 'pg'
import { quote } from '../price.ts'
import { reserve } from './orders.ts'

test('delivery threshold', () => {
  assert.deepEqual([1, 2, 3].map(quote), [1300, 2000, 3000])
})

test('migration, retry, conflict and last bowl', async () => {
  const url = process.env.TEST_DATABASE_URL
  assert.ok(url, 'Set TEST_DATABASE_URL to a disposable PostgreSQL database')
  const schema = 'test_' + crypto.randomUUID().replaceAll('-', '')
  const pool = new Pool({ connectionString: url, options: '-c search_path=' + schema })
  try {
    await pool.query('CREATE SCHEMA ' + schema)
    const sql = await readFile(new URL('../db/001.sql', import.meta.url), 'utf8')
    await pool.query(sql)
    const key = crypto.randomUUID()
    const copies = await Promise.all([1, 2, 3, 4].map(() => reserve(pool, key, 2)))
    assert.deepEqual(copies.map(r => r.status).sort(), [200, 200, 200, 201])
    for (const copy of copies) assert.deepEqual(copy.body, copies[0].body)
    assert.equal((await reserve(pool, key, 1)).status, 409)
    await pool.query(sql)
    assert.equal((await pool.query('SELECT remaining FROM stock')).rows[0].remaining, 10)
    await pool.query('UPDATE stock SET remaining=1')
    const race = await Promise.all([1, 2].map(() => reserve(pool, crypto.randomUUID(), 1)))
    assert.deepEqual(race.map(r => r.status).sort(), [201, 409])
    assert.equal((await pool.query('SELECT remaining FROM stock')).rows[0].remaining, 0)
    assert.equal((await pool.query('SELECT count(*)::int AS n FROM orders')).rows[0].n, 2)
    const change = await readFile(new URL('../db/002.sql', import.meta.url), 'utf8')
    await pool.query(change)
    await pool.query(change)
    await pool.query("INSERT INTO payments VALUES ($1,'cs_test_example',NULL)", [(await pool.query('SELECT id FROM orders WHERE attempt=$1', [key])).rows[0].id])
    const stripe = new Stripe('sk_test_local')
    const secret = 'local-only'
    const notify = (amount: number, tamper = false) => {
      const payload = JSON.stringify({ type: 'checkout.session.completed', livemode: false,
        data: { object: { id: 'cs_test_example', payment_status: 'paid', currency: 'usd', amount_total: amount } } })
      const header = stripe.webhooks.generateTestHeaderString({ payload, secret })
      return paid(pool, stripe, tamper ? payload + ' ' : payload, header, secret)
    }
    await assert.rejects(notify(2000, true))
    assert.equal(await notify(13), false)
    assert.equal(await notify(2000), true)
    assert.equal(await notify(2000), false)
    assert.equal((await pool.query('SELECT count(*)::int AS n FROM kitchen_jobs')).rows[0].n, 1)
  } finally {
    await pool.query('DROP SCHEMA IF EXISTS ' + schema + ' CASCADE')
    await pool.end()
  }
})

import Stripe from 'stripe'
import { S3Client } from '@aws-sdk/client-s3'
import { paid, upload } from './extensions.ts'

test('sign an upload without contacting AWS', async () => {
  const client = new S3Client({ region: 'us-east-1',
    credentials: { accessKeyId: 'practice', secretAccessKey: 'practice' } })
  const { key, url } = await upload(client, 'olive-practice')
  assert.equal(new URL(url).pathname, '/' + key)
  assert.equal(new URL(url).searchParams.get('X-Amz-Expires'), '120')
  client.destroy()
})
