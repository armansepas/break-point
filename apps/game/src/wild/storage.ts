export function keyOf(owner: string | null) {
  return "bp:adventure:v1:" + (owner ? "account:" + owner : "guest");
}
