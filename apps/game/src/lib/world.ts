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
  { name:"Sunken Meridian",boss:"Tideglass Manta",relic:"Pearl Compass",trails:["Diver’s Watch","The Salt Mill","Abyssal Lens"],topics:["javascript","typescript","front-end-interview"],story:"A drowned city surfaces for one tide. Relight its signal mirrors before the manta pulls them under."},
 { name:"Ironwood Spires",boss:"The Iron Hart",relic:"Copper Antler",trails:["Root Cellar","Rust Cathedral","The Last Canopy"],topics:["sql","postgresql","drizzle-orm"],story:"The roots of the forest hold every record in the valley. Track a missing entry through three layers of the archive."},
 { name:"Violet Caldera",boss:"The Ash Phoenix",relic:"Dawn Feather",trails:["Cinder Run","Glass Bridge","Sun Nest"],topics:["python","pydantic","fastapi"],story:"The phoenix feeds on bad requests. Trace the input, close the broken gate and reach its nest above the lava."},
 { name:"Midnight Exchange",boss:"The Clockwork Owl",relic:"Twelfth Bell",trails:["Prediction Hall","Courier Vault","Last Delivery"],topics:["ai-fundamentals","sqlalchemy","job-board"],story:"The midnight train carries one order through a maze of signals. Find the missing courier before the twelfth bell."},
];
export const docs = process.env.NEXT_PUBLIC_DOCS_URL || "http://localhost:3000";
export function imageFor(i: number, boss = false) {
  if(i>=4)return "url(/art/frontier-"+i+".svg)";
  return "url(/art/" + (boss ? "boss" : "realm") + "-" + (i % 4) + ".webp)";
}
export {roles} from "./heroes";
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

export function relicText(n:number){
 return ["First relic grants a potion.","Extra potion equipped. Next comes a heart.","Extra potion and heart equipped. Next comes a ward.","A ward now blocks your first miss.","The original road is clear. The fifth relic grants starting focus.","One starting focus. Next comes a second ward.","Two wards equipped. Next comes an extra potion.","Extra potion equipped. One guardian remains.","All eight relics recovered. Begin each fight with full focus."][n];
}
