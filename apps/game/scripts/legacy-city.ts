import { roadTrials } from "../src/wild/campaigns.ts";
import { districts } from "../src/city/districts.ts";
import { clamp, distance, type Point } from "../src/wild/field.ts";
export const tile = 384,
  span = tile * 32,
  width = span * 4,
  height = span * 3;
export function index(x: number, y: number) {
  const row = clamp(Math.floor(y / span), 0, 2),
    col = clamp(Math.floor(x / span), 0, 3);
  return row * 4 + (row === 1 ? 3 - col : col);
}
export function center(i: number) {
  const row = Math.floor(i / 4);
  return {
    x: ((row === 1 ? 3 - (i % 4) : i % 4) + 0.5) * span,
    y: (row + 0.5) * span,
  };
}
export function hash(x: number, y: number) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return (n ^ (n >>> 16)) >>> 0;
}
export function area(x: number, y: number) {
  const local = x - center(index(x, y)).x;
  return local < -2048 ? 0 : local > 2048 ? 2 : 1;
}
export function stop(i: number, section = 1) {
  const p = center(i);
  return { x: p.x + (section - 1) * 4096, y: p.y };
}
// Migrate the previous eight-block districts while preserving relative positions.
export function restorePoint(p?: Point & { version?: number }) {
  if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return;
  const scale = p.version === 2 ? 1 : 4;
  if (passable(p.x * scale, p.y * scale))
    return { x: p.x * scale, y: p.y * scale };
}
export function passable(x: number, y: number) {
  if (x < 30 || y < 30 || x > width - 30 || y > height - 30) return false;
  const p = stop(index(x, y), area(x, y));
  return !(Math.abs(x - p.x) < 104 && y < p.y - 135 && y > p.y - 230);
}
const ranks = ["Glitch", "Warden", "Overseer"];
const roads = districts.map((d) => roadTrials(d.id));
function spawn(idx: number, slot: number, road = -1) {
  const base = center(idx),
    delta =
      road >= 0
        ? [
            [1250, 100],
            [2660, -170],
            [-2670, 210],
            [-5050, -120],
            [-1040, 220],
            [5040, 180],
          ][road]
        : [
            [230, 0],
            [-3860, 0],
            [4340, 0],
          ][slot];
  const x = base.x + delta[0],
    y = base.y + delta[1],
    max = 3 + slot * 2 + Math.floor(idx / 4);
  const d = districts[idx],
    bonus = road >= 0 ? roads[idx][road] : undefined,
    task = bonus?.task ?? d.tasks[slot];
  return {
    x,
    y,
    home: { x, y },
    slot,
    idx,
    road,
    language: bonus?.language ?? d.language,
    mark: bonus?.mark ?? "city/" + d.id + "/" + task.id,
    task,
    max,
    hp: max,
    name: bonus ? "Courier rogue" : ranks[slot],
    wind: 0,
    cool: 1,
    hit: 0,
    aim: { x: 0, y: 0 },
  };
}
export type Enemy = ReturnType<typeof spawn>;
export type Shot = Point & { dx: number; dy: number; life: number };
export class City {
  hero = center(0);
  camera = center(0);
  velocity = { x: 0, y: 0 };
  stick = { x: 0, y: 0 };
  keys = new Set<string>();
  queued = new Set<string>();
  marks: Set<string>;
  actors = districts.flatMap((_, i) => [
    ...[0, 1, 2].map((slot) => spawn(i, slot)),
    ...Array.from({ length: 6 }, (_, n) => spawn(i, n % 3, n)),
  ]);
  shots: Shot[] = [];
  sparks: Shot[] = [];
  clock = 0;
  stride = 0;
  face = 0;
  aim = 0;
  dash = 0;
  dashWait = 0;
  hit = 0;
  hp = 6;
  swing = 0;
  cool = 0;
  charge = 0;
  started = false;
  fight: Enemy | null = null;
  fallen = false;
  constructor(marks: string[], point?: Point) {
    this.marks = new Set(
      marks.filter((m) => m.startsWith("city/") || m.startsWith("road/")),
    );
    if (
      point &&
      Number.isFinite(point.x) &&
      Number.isFinite(point.y) &&
      passable(point.x, point.y)
    )
      this.hero = { ...point };
    this.seals = this.actors.filter(
      (m) => m.road < 0 && this.marks.has(m.mark),
    ).length;
    this.camera = { ...this.hero };
    this.hp = this.max;
  }
  seals = 0;
  get zone() {
    return index(this.hero.x, this.hero.y);
  }
  get max() {
    return this.seals >= 9 ? 8 : 6;
  }
  get reach() {
    return this.seals >= 3 ? 145 : 116;
  }
  reset() {
    this.stick = { x: 0, y: 0 };
    this.keys.clear();
    this.queued.clear();
    this.velocity = { x: 0, y: 0 };
    this.dash = 0;
  }
  get section() {
    return area(this.hero.x, this.hero.y);
  }
  get mentor() {
    const p = stop(this.zone, this.section);
    return { x: p.x - 105, y: p.y + 22 };
  }
  get near() {
    return distance(this.hero, this.mentor) < 168;
  }
  travel(i: number, section = 1) {
    this.hero = stop(i, section);
    this.camera = { ...this.hero };
    this.shots = [];
    this.sparks = [];
    this.reset();
    this.started = false;
    this.hit = 1;
    this.fallen = false;
    this.hp = this.max;
    for (const m of this.actors) {
      m.x = m.home.x;
      m.y = m.home.y;
      m.wind = 0;
      m.cool = 1;
      m.hp = m.max;
    }
  }
  target() {
    let found: Enemy | undefined;
    let best = Infinity;
    const zone = this.zone;
    for (const m of this.actors) {
      if (m.idx !== zone || this.marks.has(m.mark)) continue;
      // Prefer station guards as waypoints. Nearby attackers always take priority.
      const dist = distance(this.hero, m);
      const priority = dist + (m.road >= 0 && dist > 345 ? span : 0);
      if (priority < best) {
        found = m;
        best = priority;
      }
    }
    return found;
  }
  resolve(success: boolean) {
    const m = this.fight;
    if (!m) return;
    this.fight = null;
    if (!success) {
      this.travel(this.zone);
      return;
    }
    if (m.road < 0 && !this.marks.has(m.mark)) this.seals++;
    this.marks.add(m.mark);
    this.hp = Math.min(this.max, this.hp + 1);
    this.hit = 1.6;
    this.shots = [];
    this.burst(m);
    this.charge = 3;
  }
  burst(p: Point) {
    for (let i = 0; i < 12; i++)
      this.sparks.push({
        x: p.x,
        y: p.y - 24,
        dx: Math.cos(i * 2.4) * 145,
        dy: Math.sin(i * 2.4) * 145,
        life: 0.3,
      });
  }
  hurt() {
    if (this.hit > 0 || this.dash > 0 || this.fallen) return;
    this.hp--;
    this.hit = 1.2;
    this.burst(this.hero);
    if (this.hp <= 0) {
      this.fallen = true;
      this.reset();
    }
  }
  tick(dt: number) {
    if (this.fallen || this.fight) return;
    this.clock += dt;
    if (
      !this.started &&
      !this.keys.size &&
      !this.queued.size &&
      !this.stick.x &&
      !this.stick.y
    )
      return;
    this.started = true;
    this.dash -= dt;
    this.dashWait -= dt;
    this.swing -= dt;
    this.cool -= dt;
    this.hit -= dt;
    const h = this.hero;
    const down = (...ks: string[]) =>
      Number(ks.some((k) => this.keys.has(k) || this.queued.has(k)));
    const x =
      down("KeyD", "ArrowRight") - down("KeyA", "ArrowLeft") + this.stick.x;
    const y =
      down("KeyS", "ArrowDown") - down("KeyW", "ArrowUp") + this.stick.y;
    const len = Math.hypot(x, y);
    if (len > 0.1 && this.dash <= 0) this.face = Math.atan2(y, x);
    if (down("ShiftLeft", "ShiftRight") && this.dashWait <= 0) {
      this.dash = 0.18;
      this.dashWait = this.seals >= 6 ? 0.65 : 1.15;
    }
    const cruise = this.actors.every(
      (m) =>
        m.idx !== this.zone || this.marks.has(m.mark) || distance(h, m) > 430,
    );
    const speed =
      len > 0.1
        ? Math.min(1, len) *
          (this.seals >= 18 ? 388 : 310) *
          (cruise ? 2.35 : 1)
        : 0;
    const before = { ...h };
    for (const a of ["x", "y"] as const) {
      const dir = a === "x" ? Math.cos(this.face) : Math.sin(this.face);
      this.velocity[a] +=
        (speed * dir - this.velocity[a]) *
        (1 - Math.exp(-dt * (speed ? 16 : 27)));
      const step = (this.dash > 0 ? dir * 970 : this.velocity[a]) * dt;
      h[a] += step;
      if (!passable(h.x, h.y)) h[a] -= step;
      this.camera[a] +=
        (h[a] + this.velocity[a] * 0.13 - this.camera[a]) *
        (1 - Math.exp(-dt * 11));
    }
    this.stride += distance(h, before) / 14;
    if (this.dash > 0)
      this.sparks.push({ x: h.x, y: h.y - 12, dx: 0, dy: 0, life: 0.15 });
    const nearby = this.target();
    if (down("Space", "KeyJ") && this.cool <= 0) {
      this.cool = this.seals >= 24 ? 0.22 : 0.32;
      this.swing = 0.21;
      this.aim = nearby
        ? Math.atan2(nearby.y - h.y, nearby.x - h.x)
        : this.face;
      if (nearby && distance(h, nearby) < this.reach) {
        nearby.hp -= this.charge > 0 ? 2 : 1;
        if (this.charge) this.charge--;
        nearby.hit = 0.17;
        this.burst(nearby);
        if (nearby.hp <= 0) {
          this.fight = nearby;
          this.reset();
          return;
        }
      }
    }
    this.queued.clear();
    const zone = this.zone;
    for (const m of this.actors) {
      if (m.idx !== zone || this.marks.has(m.mark)) continue;
      const d = distance(h, m);
      m.hit -= dt;
      m.cool -= dt;
      if (m.wind > 0) {
        m.wind -= dt;
        if (m.wind <= 0) {
          if (m.slot === 0) {
            if (d < 97) this.hurt();
          } else {
            const angle = Math.atan2(m.aim.y - m.y, m.aim.x - m.x);
            for (const delta of m.slot === 2
              ? [-0.42, -0.21, 0, 0.21, 0.42]
              : [0]) {
              this.shots.push({
                x: m.x,
                y: m.y,
                dx: Math.cos(angle + delta) * 304,
                dy: Math.sin(angle + delta) * 304,
                life: 1.65,
              });
            }
          }
          m.cool = m.slot === 2 ? 0.74 : 1.1;
        }
      } else if (d < (m.slot ? 316 : 78) && m.cool <= 0) {
        m.wind = 0.7 - m.idx * 0.019;
        m.aim = { ...h };
      } else {
        const goal = d < 400 ? h : m.home;
        const dist = distance(goal, m);
        if (dist > (goal === h ? 56 : 2)) {
          for (const a of ["x", "y"] as const) {
            const delta = ((goal[a] - m[a]) / dist) * dt * (95 + 4 * m.idx);
            m[a] += delta;
            if (!passable(m.x, m.y)) m[a] -= delta;
          }
        }
      }
    }
    for (const group of [this.shots, this.sparks]) {
      for (let i = group.length - 1; i >= 0; i--) {
        const s = group[i];
        s.x += s.dx * dt;
        s.y += s.dy * dt;
        s.life -= dt;
        if (group === this.shots && distance(s, h) < 23) {
          this.hurt();
          s.life = 0;
        }
        if (s.life <= 0) group.splice(i, 1);
      }
    }
  }
}
