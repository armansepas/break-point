import { workshops } from "./workshops.ts";
export const stops = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
  [1, 2],
  [2, 0],
  [2, 1],
  [2, 2],
  [3, 0],
  [3, 1],
  [3, 2],
  [4, 0],
  [4, 1],
  [4, 2],
  [5, 2],
  [5, 0],
  [5, 1],
  [11, 0],
  [11, 1],
  [11, 2],
];
export const records = [
  "dish_id 7 · quantity 2 · tofu",
  "POST /orders · key lunch-42",
  "route matched → /orders",
  "application/json · basket read",
  "gateway → kitchen:8000/orders",
  "quantity 2 ✓ · topping tofu ✓",
  "(800 + 200) × 2 = 2,000 cents",
  "lunch-42 → look for a prior receipt",
  "lock held · no prior receipt",
  "rice bowls in stock · 12 → 10",
  "order 42 · placed + order-42-placed",
  "outbox · publication time empty",
  "orders.v1 · key 42 · order-42-placed",
  "dispatch reads event → job pending",
  "one job · event_id order-42-placed",
  "attempt 1 · running · 15s lease",
  "job done · order 42 accepted",
  "accepted → in_transit",
  "GET /orders/42 · in_transit",
  "delivered · 2,000 cents",
];

export function orderProgress(earned: string[]) {
  const missing = stops.filter(
    ([z, k]) => !earned.includes(workshops[z][k].id),
  );
  return { count: stops.length - missing.length, next: missing.at(0) };
}
