import { sql } from 'drizzle-orm'
import { check, integer, pgTable, timestamp, uuid } from 'drizzle-orm/pg-core'

export const stock = pgTable('stock', {
  dish: integer().primaryKey(),
  remaining: integer().notNull()
}, t => [check('nonnegative', sql`${t.remaining} >= 0`)])

export const orders = pgTable('orders', {
  id: integer().generatedAlwaysAsIdentity().primaryKey(),
  attempt: uuid().unique().notNull(),
  dish: integer().notNull().references(() => stock.dish),
  quantity: integer().notNull(),
  cents: integer().notNull(),
  placedAt: timestamp('placed_at', { withTimezone: true }).defaultNow().notNull()
}, t => [
  check('basket_size', sql`${t.quantity} BETWEEN 1 AND 6`),
  check('positive_price', sql`${t.cents} > 0`)
])
