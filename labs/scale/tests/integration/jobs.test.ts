import { expect } from 'vitest'
import { test, sqlFile } from './shop.ts'

test('only the replacement worker can finish an expired claim', async ({ shop }) => {
  await shop.query(await sqlFile('002'))
  await shop.query(await sqlFile('003'))
  await shop.query(`
    INSERT INTO orders(attempt,dish,quantity,cents) VALUES(gen_random_uuid(),7,1,1300);
    INSERT INTO payments VALUES(1,'cs_test_job',now());
    INSERT INTO kitchen_jobs(order_id) VALUES(1)`)
  const claim = await sqlFile('claim')
  const complete = await sqlFile('complete')
  const workers = await Promise.all([shop.query(claim), shop.query(claim)])
  expect(workers.map(r => r.rowCount).sort()).toEqual([0, 1])
  const [old] = workers.flatMap(r => r.rows)
  await shop.query("UPDATE kitchen_jobs SET lease_until=now()-interval '1 second'")
  const [fresh] = (await shop.query(claim)).rows
  expect(fresh.attempts).toBe(2)
  expect((await shop.query(complete, [old.claim])).rowCount).toBe(0)
  expect((await shop.query(complete, [fresh.claim])).rowCount).toBe(1)
  expect((await shop.query(claim)).rowCount).toBe(0)
})
