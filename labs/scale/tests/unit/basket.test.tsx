// @vitest-environment jsdom
import { afterEach, expect, test, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Basket from '../../app/basket'

afterEach(() => {
  cleanup()
  sessionStorage.clear()
  vi.unstubAllGlobals()
})

test('delivery disappears at two bowls and returns at one', async () => {
  const user = userEvent.setup()
  render(<Basket />)
  const count = screen.getByRole('combobox', { name: 'Bowls' })
  await user.selectOptions(count, '2')
  expect(screen.getByText('Total $20')).toBeTruthy()
  await user.selectOptions(count, '1')
  expect(screen.getByText('Total $13')).toBeTruthy()
})

test('a lost response locks the basket until a definite conflict', async () => {
  const user = userEvent.setup()
  vi.stubGlobal('fetch', vi.fn().mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(Response.json({ error: 'Too few bowls' }, { status: 409 })))
  render(<Basket />)
  await user.click(screen.getByRole('button', { name: 'Place new order' }))
  expect(screen.getByRole('combobox').hasAttribute('disabled')).toBe(true)
  await user.click(screen.getByRole('button', { name: 'Retry order' }))
  expect(screen.getByRole('status').textContent).toBe('Too few bowls')
  expect(screen.getByRole('combobox').hasAttribute('disabled')).toBe(false)
})
