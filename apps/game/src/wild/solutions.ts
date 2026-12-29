// Worked answers are available on request. The same programs run in the runner tests.
export const solutions: Record<string, string> = {
  "bazaar-packs": `function solve(values) {
  const packs = [];
  for (let i=0; i<values.length; i+=2) packs.push(values.slice(i,i+2));
  return packs;
}`,
  "eclipse-run": `function solve(values) {
  const seen = new Set();
  let left=0, best=0;
  for(const n of values){
    while(seen.has(n)) seen.delete(values[left++]);
    seen.add(n);
    best=Math.max(best,seen.size);
  }
  return best;
}`,
  "wharf-range":
    "SELECT hero, MAX(gold)-MIN(gold) FROM loot GROUP BY hero HAVING COUNT(gold)>=2 ORDER BY hero",
  "abyss-first":
    "SELECT id, SUM(COALESCE(gold,0)) OVER (PARTITION BY hero ORDER BY id) FROM loot ORDER BY id",
  "siding-swap": `def solve(values):
    return values[-2:] + values[:-2]`,
  "summit-balance": `def solve(values):
    left = 0
    right = sum(values)
    for i, n in enumerate(values):
        right -= n
        if left == right:
            return i
        left += n
    return -1`,
  embers: `function solve(values) {
  return values.filter(n => n > 0).map(n => n * 2);
}`,
  dupes: `function solve(values) {
  const seen = new Set();
  for (const value of values) {
    if (seen.has(value)) return value;
    seen.add(value);
  }
  return null;
}`,
  "lamp-total": `function solve(values) {
  let total = 0;
  for (const n of values) total += n ?? 5;
  return total;
}`,
  "relay-repeat": `function solve(values) {
  const seen = new Set();
  const twice = new Set();
  for (const x of values) {
    if (seen.has(x)) twice.add(x);
    seen.add(x);
  }
  return [...twice];
}`,
  "beacon-peak": `function solve(values) {
  let now = 0;
  let peak = 0;
  for (const n of values) {
    now += n;
    peak = Math.max(peak, now);
  }
  return peak;
}`,
  sum: `SELECT hero, SUM(gold)
FROM loot
GROUP BY hero
HAVING SUM(gold) >= 10
ORDER BY hero;`,
  richest: `SELECT id FROM loot
WHERE gold IS NOT NULL
ORDER BY gold DESC, id
LIMIT 1;`,
  "audit-count": `SELECT hero, COUNT(*) - COUNT(gold)
FROM loot
GROUP BY hero
ORDER BY hero;`,
  "vault-runner": `SELECT DISTINCT gold FROM loot
WHERE gold IS NOT NULL
ORDER BY gold DESC
LIMIT 1 OFFSET 1;`,
  "crown-best": `WITH ranked AS (
  SELECT hero, id, ROW_NUMBER() OVER (
    PARTITION BY hero ORDER BY gold DESC, id
  ) AS place
  FROM loot WHERE gold IS NOT NULL
)
SELECT hero, id FROM ranked
WHERE place = 1 ORDER BY hero;`,
  fuel: `def solve(values):
    return sum(x for x in values if x % 2 == 0)`,
  unique: `def solve(values):
    return list(dict.fromkeys(values))`,
  "ore-pairs": `def solve(values):
    carts = []
    for i in range(0, len(values), 2):
        carts.append(sum(values[i:i+2]))
    return carts`,
  "ore-rare": `def solve(values):
    counts = {}
    for x in values:
        counts[x] = counts.get(x, 0) + 1
    for x in values:
        if counts[x] == 1:
            return x
    return None`,
  "ore-streak": `def solve(values):
    run = best = 0
    for n in values:
        run = run + 1 if n > 0 else 0
        best = max(best, run)
    return best`,
};

export const weaponSolutions: Record<string, string> = {
  nautilus: `function solve(values) {
  const shots = [];
  for (const n of values) {
    if (n > 0) shots.push(n * 2);
  }
  return shots;
}`,
  briar: `function solve(values) {
  let best = null;
  for (const d of values) {
    if (d < 0) continue;
    if (best === null || d < best) best = d;
  }
  return best === null ? [] : [best];
}`,
  vesper: `function solve(values) {
  const seen = new Set();
  const shots = [];
  for (const n of values) {
    if (n <= 0 || seen.has(n)) continue;
    seen.add(n);
    shots.push(n);
  }
  return shots;
}`,
  meridian: `function solve(values) {
  const shots = [];
  for (const n of values) shots.push(n ?? 3);
  return shots.reverse();
}`,
};
