import type { Pool } from 'pg'
import { and, eq, gte, sql } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { orders, stock } from '../db/schema.ts'
import { quote } from '../price.ts'

const receipt = { id: orders.id, quantity: orders.quantity, cents: orders.cents }
class SoldOut extends Error {}

export async function reserve(pool: Pool, attempt: string, quantity: number) {
  try {
    return await drizzle(pool).transaction(async tx => {
      const [created] = await tx.insert(orders)
        .values({ attempt, dish: 7, quantity, cents: quote(quantity) })
        .onConflictDoNothing({ target: orders.attempt }).returning(receipt)
      if (!created) {
        // A new statement sees the winner at Read Committed.
        const [prior] = await tx.select(receipt).from(orders).where(eq(orders.attempt, attempt))
        return prior.quantity === quantity
          ? { status: 200, body: prior } as const
          : { status: 409, body: { error: 'Attempt already used' } } as const
      }
      const taken = await tx.update(stock)
        .set({ remaining: sql`${stock.remaining} - ${quantity}` })
        .where(and(eq(stock.dish, 7), gte(stock.remaining, quantity)))
        .returning({ dish: stock.dish })
      // Throw inside the transaction so the provisional receipt disappears too.
      if (!taken.length) throw new SoldOut()
      return { status: 201, body: created } as const
    })
  } catch (error) {
    if (error instanceof SoldOut) return { status: 409, body: { error: 'Too few bowls' } } as const
    throw error
  }
}
