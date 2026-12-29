import { atlas } from "./atlas.ts";
import { keyOf } from "../wild/storage.ts";
import type { Profile } from "./scene";
export const profileKey = (owner: string | null) =>
  keyOf(owner) + ":driftline:v1";
export function readProfile(raw: string | null): Profile {
  if (raw === null)
    return {
      name: "Vale",
      coat: "db5038",
      votes: {},
      delivered: [],
      x: 0,
      z: 9,
    };
  const p = JSON.parse(raw);
  if (
    !p ||
    typeof p.name !== "string" ||
    typeof p.coat !== "string" ||
    !/^[a-f0-9]{6}$/.test(p.coat) ||
    !Number.isFinite(p.x) ||
    !Number.isFinite(p.z) ||
    Math.abs(p.x) > 830 ||
    p.z < -510 ||
    p.z > 830 ||
    !p.votes ||
    typeof p.votes !== "object" ||
    Array.isArray(p.votes) ||
    Object.entries(p.votes).some(
      ([k, v]) =>
        !atlas.some((a) => a.id === k) || (v !== "iona" && v !== "rook"),
    )
  )
    throw Error(
      "Unreadable courier save. Your original record has been left untouched.",
    );
  if (p.delivered === undefined) p.delivered = [];
  if (
    !Array.isArray(p.delivered) ||
    !p.delivered.every((s: unknown) => typeof s === "string") ||
    (p.manifest !== undefined &&
      (!p.manifest ||
        typeof p.manifest.from !== "string" ||
        typeof p.manifest.to !== "string"))
  )
    throw Error("Unreadable cargo");
  if (
    p.weapons !== undefined &&
    (!p.weapons ||
      typeof p.weapons !== "object" ||
      Array.isArray(p.weapons) ||
      Object.values(p.weapons).some(
        (v: any) =>
          !v ||
          typeof v.source !== "string" ||
          v.source.length > 5000 ||
          typeof v.label !== "string" ||
          v.label.length > 18,
      ))
  )
    throw Error("Unreadable weapons");
  return p;
}
