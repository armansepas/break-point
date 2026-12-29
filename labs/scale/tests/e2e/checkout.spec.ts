import { expect, test } from '@playwright/test'

test('the deployed shop can sell a single bowl', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Total $13')).toBeVisible()
  await page.getByRole('button', { name: 'Place new order' }).click()
  await expect(page.getByRole('status')).toHaveText(/^Receipt \d+ · \$13$/)
})

test('a phone recovers the committed receipt after a lost reply and reload', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const count = page.getByRole('combobox', { name: 'Bowls' })
  await count.selectOption('2')
  await expect(page.getByText('Total $20')).toBeVisible()

  let committed: { id: number, cents: number } | undefined
  await page.route('**/api/orders', async route => {
    // Send the real write first. Drop only the answer on the way back.
    const result = await route.fetch()
    expect(result.status()).toBe(201)
    committed = await result.json()
    await route.abort()
  }, { times: 1 })
  await page.getByRole('button', { name: 'Place new order' }).click()
  await expect(page.getByRole('status')).toContainText('No confirmed result')
  expect(committed).toMatchObject({ id: expect.any(Number), cents: 2000 })
  await page.reload()
  await expect(count).toHaveValue('2')
  await expect(count).toBeDisabled()

  const replay = page.waitForResponse('**/api/orders')
  await page.getByRole('button', { name: 'Retry order' }).click()
  const response = await replay
  expect(response.status()).toBe(200)
  expect(await response.json()).toEqual(committed)
  await expect(page.getByRole('status')).toHaveText('Receipt ' + committed!.id + ' · $20')
  await expect(count).toBeEnabled()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Place new order' })).toBeEnabled()
})

test('the public route rejects invalid input and conflicting reuse', async ({ request }) => {
  const attempt = crypto.randomUUID()
  const buy = (quantity: number) => request.post('/api/orders', { data: { attempt, quantity } })
  expect((await buy(0)).status()).toBe(400)
  expect((await buy(1)).status()).toBe(201)
  const conflict = await buy(2)
  expect(conflict.status()).toBe(409)
  expect(await conflict.json()).toEqual({ error: 'Attempt already used' })
})
