import { atlas } from "./atlas.ts";
import chart from "./chart.json" with { type: "json" };
export type Point = { x: number; z: number };
export type Island = (typeof atlas)[number];
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.z - b.z);
export const clamp = (x: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, x));
export const nearest = (p: Point) =>
  atlas.reduce((a, b) => (distance(p, a) < distance(p, b) ? a : b));
export const landing = (a: Island) => ({ x: a.x, z: a.z + 9 });
export const cache = (a: Island) => {
  const angle = a.id.charCodeAt(0) * 0.7 + atlas.indexOf(a);
  return { x: a.x + Math.sin(angle) * 84, z: a.z + Math.cos(angle) * 84 };
};
export function height(a: Island, x: number, z: number) {
  const u = x - a.x,
    v = z - a.z,
    r = Math.hypot(u, v);
  const t = atlas.indexOf(a);
  const edge = r + Math.sin(u * 0.07 + t) * 7 + Math.sin(v * 0.1 + t) * 4;
  const ridge = Math.max(
    0,
    Math.sin(0.056 * u + t) * Math.cos(v * 0.052) + 0.15,
  );
  return (
    6 +
    clamp((r - 22) / 36, 0, 1) *
      (ridge * ridge * 17 + Math.sin(u * 0.12) * 1.6 + Math.sin(v * 0.16)) -
    Math.max(0, edge - 92) * 0.74
  );
}
export const files = chart.map((f) => {
  const a = atlas.find((a) => a.id === f.region)!;
  const local = chart.filter((l) => l.region === a.id);
  const angle = ((local.indexOf(f) + 0.5) * Math.PI * 2) / local.length;
  return { ...f, x: a.x + Math.sin(angle) * 39, z: a.z + Math.cos(angle) * 39 };
});
export const rails = atlas.flatMap((a) =>
  atlas
    .filter(
      (b) =>
        b !== a &&
        files.some(
          (f) =>
            f.region === a.id &&
            f.imports.some((path) =>
              files.some((g) => g.file === path && g.region === b.id),
            ),
        ),
    )
    .map((b) => ({ a, b })),
);
export function track(a: Island, b: Island, t: number) {
  return {
    x: a.x + (b.x - a.x) * t,
    z: a.z + (b.z - a.z) * t,
    y: 13 + Math.sin(t * Math.PI) * 32,
  };
}
export type Freight = { from: string; to: string };
export const parcelId = (f: Freight) => f.from + " → " + f.to;
export function destination(f: Freight | undefined) {
  return f && files.some((g) => g.file === f.from && g.imports.includes(f.to))
    ? files.find((g) => g.file === f.to)
    : undefined;
}
export function speed(atSea: boolean, sprint: boolean, deliveries: number) {
  return (atSea ? 29 : sprint ? 18 : 9) * (1 + Math.min(10, deliveries) * 0.05);
}

// Place field encounters along the open approaches between the village houses.
export const shrine = (a: Island) => ({ x: a.x + 7, z: a.z - 3 });
export const patrolSites = (a: Island) => [
  { x: a.x, z: a.z + 22 },
  { x: a.x - 22, z: a.z },
  { x: a.x, z: a.z - 22 },
];
