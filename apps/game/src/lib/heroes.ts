export const roles = [
  {
    name: "Warden",
    color: "#8dd9ff",
    skill: "Start with an extra heart.",
    passive: "Extra heart",
    move: "Bulwark",
    effect: "Block damage for three seconds.",
  },
  {
    name: "Alchemist",
    color: "#8ae7a0",
    skill: "Start with a second potion.",
    passive: "Extra healing fruit",
    move: "Remedy",
    effect: "Heal two hearts and clear incoming shots.",
  },
  {
    name: "Ranger",
    color: "#f7d07d",
    skill: "Every second consecutive hit restores a heart.",
    passive: "Faster dash",
    move: "Longshot",
    effect: "Strike from three times the usual distance for four seconds.",
  },
  {
    name: "Frost mage",
    color: "#91f2ff",
    skill: "Begin each battle with an extra ward.",
    passive: "Slower enemy shots",
    move: "Deep freeze",
    effect: "Freeze enemies for three seconds and shatter their shots.",
  },
  {
    name: "Duelist",
    color: "#ff9482",
    skill: "Every third hit in a streak grants a ward.",
    passive: "Faster strikes",
    move: "Blade dance",
    effect: "Gain four double strikes and refresh your dash.",
  },
  {
    name: "Oracle",
    color: "#d5adff",
    skill: "Survive one lethal mistake per battle.",
    passive: "One revival per attempt",
    move: "Time veil",
    effect: "Clear danger zones and stun foes for two seconds.",
  },
  {
    name: "Stormsmith",
    color: "#ffb96c",
    skill: "Start with two focus. Charge a shield before your first turn.",
    passive: "Longer reach",
    move: "Thunderclap",
    effect: "Stun nearby foes and reduce their guard to one point.",
  },
] as const;
export function loadRole() {
  try {
    const id = Number(localStorage.getItem("bp:role"));
    return Number.isInteger(id) && roles[id] ? id : 0;
  } catch {
    return 0;
  }
}
export function storeRole(id: number) {
  try {
    localStorage.setItem("bp:role", String(id));
  } catch {}
}
