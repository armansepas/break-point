import { keyOf } from "../wild/storage.ts";
import type { UserDashboardState } from "./progress-service";
export type Group = { name: string; href: string; ids: string[] };
export type ProgressCatalog = {
  lessons: Group[];
  regions: string[][][];
  arenas: (Group & { patrol: string[] })[];
  drift?: string[];
  hunts?: string[];
  receipt: string[];
  city: string[];
  workshops: string[];
  roads: string[];
  beacons: string[];
  deliveries: string[];
};

function storedIds(storage: Storage, key: string) {
  const data: unknown = JSON.parse(storage.getItem(key) ?? "[]");
  if (!Array.isArray(data) || !data.every((v) => typeof v === "string"))
    throw Error("Unreadable progress");
  return data as string[];
}

export function summarizeProgress(
  catalog: ProgressCatalog,
  me: UserDashboardState,
  save: { owner: string | null; marks: string[] },
  storage: Storage,
) {
  const guest = me.mode === "guest";
  const owner = guest ? null : me.user?.id;
  if (owner === undefined || owner !== save.owner || !Array.isArray(save.marks))
    throw Error("Player changed");
  const journal = keyOf(owner);
  const marks = new Set([...save.marks, ...storedIds(storage, journal)]);
  const solved = new Set(
    guest ? storedIds(storage, "bp:solved") : me.solvedChallengeIds,
  );
  const read = new Set(
    guest ? storedIds(storage, "bp:read") : me.completedLessonIds,
  );
  function tally(ids: string[], earned = marks) {
    const checks = ids.map((id) => earned.has(id));
    return {
      checks,
      count: checks.filter(Boolean).length,
      total: checks.length,
    };
  }
  const lessons = catalog.lessons.map((group) => ({
    ...group,
    ...tally(group.ids, read),
  }));
  const trials = catalog.regions.map((region) =>
    region.map((ids) => ids.every((id) => solved.has(id))),
  );
  const arenas = catalog.arenas.map((group) => ({
    ...group,
    ...tally(group.ids),
    bonus: tally(group.patrol),
  }));
  return {
    lessons,
    reading: tally([...new Set(catalog.lessons.flatMap((g) => g.ids))], read),
    trials,
    relics: trials.filter((region) => region.every(Boolean)).length,
    arenas,
    hunts: tally(catalog.hunts ?? []),
    drift: tally(catalog.drift ?? []),
    receipt: tally(catalog.receipt),
    city: tally(catalog.city),
    workshops: tally(catalog.workshops),
    roads: tally(catalog.roads),
    beacons: tally(catalog.beacons),
    deliveries: tally(catalog.deliveries),
  };
}
