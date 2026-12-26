import { marks } from "./campaigns.ts";
export type Save = { owner: string | null; marks: string[] };
export function keyOf(owner: string | null) {
  return "bp:adventure:v1:" + (owner ? "account:" + owner : "guest");
}
export function merge(save: Save, local: string[]) {
  return {
    ...save,
    marks: [...new Set([...save.marks, ...local])].filter((m) =>
      marks.includes(m),
    ),
  };
}
export function saveLocal(save: Save) {
  const key = keyOf(save.owner);
  const next = merge(save, JSON.parse(localStorage.getItem(key) || "[]"));
  localStorage.setItem(key, JSON.stringify(next.marks));
  return next;
}
export async function sync(save: Save) {
  if (!save.owner || !save.marks.length) return;
  const r = await fetch("/api/adventure", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(save),
  });
  if (!r.ok) throw Error("Sync unavailable");
}
