export const regions = [
  {
    name: "Moonreach",
    boss: "Vesper, the Star Wolf",
    relic: "Moonstone",
    story:
      "The beacon above the pass has gone dark. Trace the old lantern road to the wolf that swallowed its light.",
    trails: ["Lantern Pass", "The Bell Tower", "Wolf's Vigil"],
    topics: ["javascript", "typescript", "front-end-interview"],
  },
  {
    name: "Elderwild",
    boss: "The Hollow King",
    relic: "Heartwood",
    story:
      "Roots have closed the aqueduct. Follow the water upstream and wake the king beneath the arch.",
    trails: ["Fern Hollow", "The Lost Weir", "Crown of Roots"],
    topics: ["sql", "postgresql", "drizzle-orm"],
  },
  {
    name: "Emberfall",
    boss: "Cinderwing",
    relic: "Sunscale",
    story:
      "A dragon nests in the last furnace. Cross the ash bridge and bring fire back to the mountain forges.",
    trails: ["Copper Steps", "Ash Bridge", "The Last Forge"],
    topics: ["python", "fastapi", "sqlalchemy"],
  },
  {
    name: "The Astral Rift",
    boss: "The Glass Regent",
    relic: "North Star",
    story:
      "The observatory points to a missing star. Climb through the aurora and shatter the mirror that holds it.",
    trails: ["Frostline", "Silent Observatory", "Mirror of Night"],
    topics: ["ai-fundamentals", "langchain", "langgraph"],
  },
];
export const docs = process.env.NEXT_PUBLIC_DOCS_URL || "http://localhost:3000";
export function imageFor(i: number, boss = false) {
  return "url(/art/" + (boss ? "boss" : "realm") + "-" + (i % 4) + ".webp)";
}
export const roles = [
  { name: "Warden", skill: "Start with an extra heart." },
  { name: "Alchemist", skill: "Heal twice per fight instead of once." },
  { name: "Ranger", skill: "Two consecutive hits restore a heart." },
];
export function localSet(key: string): string[] {
  try {
    return JSON.parse(localStorage.getItem("bp:" + key) || "[]");
  } catch {
    return [];
  }
}
export function remember(key: string, id: string) {
  localStorage.setItem(
    "bp:" + key,
    JSON.stringify([...new Set([...localSet(key), id])]),
  );
}
