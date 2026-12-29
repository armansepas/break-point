import { readFile } from 'node:fs/promises'
import { Pool } from 'pg'
import { test as base } from 'vitest'

export function sqlFile(name: string) {
  return readFile(new URL('../../db/' + name + '.sql', import.meta.url), 'utf8')
}

export const test = base.extend<{ shop: Pool }>({
  shop: async ({}, use) => {
    const url = process.env.TEST_DATABASE_URL
    if (!url || !/^postgres:\/\/postgres:practice@127\.0\.0\.1:\d+\/lunch$/.test(url))
      throw Error('Run npm run test:integration to create disposable services')
    const schema = 'test_' + crypto.randomUUID().replaceAll('-', '')
    const pool = new Pool({ connectionString: url, options: '-c search_path=' + schema })
    try {
      await pool.query('CREATE SCHEMA ' + schema)
      await pool.query(await sqlFile('001'))
      await use(pool)
    } finally {
      try {
        await pool.query('DROP SCHEMA IF EXISTS ' + schema + ' CASCADE')
      } finally {
        await pool.end()
      }
    }
  }
})
