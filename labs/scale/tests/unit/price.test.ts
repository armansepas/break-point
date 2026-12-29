import { expect, test } from 'vitest'
import { quote } from '../../price.ts'

test.each([[1, 1300], [2, 2000], [3, 3000], [6, 6000]])(
  '%i bowls cost %i cents including delivery', (quantity, total) => {
    expect(quote(quantity)).toBe(total)
  })
