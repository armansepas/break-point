export const menu = [
  { name: "Lemon rice bowl", cents: 800, side: "Roasted tofu", extra: 200 },
  { name: "Garden wrap", cents: 600, side: "Pickled onions", extra: 100 },
  { name: "Tomato soup", cents: 500, side: "Garlic toast", extra: 150 },
];

export const stages = [
  ["In your basket", "The kitchen hasn't received anything yet.", "Place order"],
  ["Order received", "The restaurant has one receipt for your whole basket.", "Kitchen accepts"],
  ["Preparing", "The kitchen is making the food. The receipt is fixed.", "Courier picks up"],
  ["Out for delivery", "The courier has your order. The kitchen can start another.", "Mark delivered"],
  ["Delivered", "Your order is complete. A late update cannot move it backwards.", ""],
];

export type Basket = Record<number, number>;
// Each dish has two possible versions, plain and with its own extra.
export function lines(basket: Basket) {
  return Object.entries(basket).map(([key, count]) => {
    const id = Number(key);
    const dish = menu[Math.floor(id / 2)];
    const extra = id % 2 === 1;
    return {
      id, count, name: dish.name + (extra ? " + " + dish.side : ""),
      cents: count * (dish.cents + (extra ? dish.extra : 0)),
    };
  });
}

export const initial = { basket: {} as Basket, stage: 0, soldOut: false, error: "" };
type Action = { type: "change"; id: number; by: 1 | -1 } | { type: "stock" } | { type: "reset" } | { type: "advance"; from: number };

export function update(state: typeof initial, action: Action): typeof initial {
  if (action.type === "reset") return initial;
  if (action.type === "advance") {
    if (state.stage !== action.from || state.stage === stages.length - 1) return state;
    if (!Object.keys(state.basket).length) return state;
    if (state.soldOut && (state.basket[0] || state.basket[1])) {
      return { ...state, error: "Rice sold out before checkout. Remove the bowls or restore stock. No order was placed." };
    }
    return { ...state, stage: state.stage + 1, error: "" };
  }
  if (state.stage) return state;
  if (action.type === "stock") return { ...state, soldOut: !state.soldOut, error: "" };
  if (state.soldOut && action.id < 2 && action.by > 0) return state;
  const basket = { ...state.basket };
  const next = (basket[action.id] ?? 0) + action.by;
  if (next > 0) basket[action.id] = next;
  else delete basket[action.id];
  return { ...state, basket, error: "" };
}

export function receipt(basket: Basket) {
  const items = lines(basket);
  const subtotal = items.reduce((sum, line) => sum + line.cents, 0);
  const fee = subtotal > 0 && subtotal < 2000 ? 300 : 0;
  return { items, subtotal, fee, total: subtotal + fee };
}
