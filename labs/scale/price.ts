export function quote(quantity: number) {
  const food = quantity * 1000
  return food + (food < 2000 ? 300 : 0)
}
