import { ambushes, features, formation } from "./arenas.ts";
export type Point = { x: number; y: number };
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y);
export const clamp = (x: number, a: number, b: number) =>
  Math.max(a, Math.min(x, b));
export const bounds = { w: 1536, h: 1024 };
export const isBoss = (stage: number, index: number) =>
  index === 2 && (stage + 1) % 3 === 0;
export const abilities = [
  { at: 1, name: "Long blade", effect: "Reach enemies 16 steps farther away." },
  {
    at: 3,
    name: "Ward",
    effect:
      "Press E or tap the shield to block hits for one second and clear incoming shots.",
  },
  { at: 6, name: "Gale", effect: "Dashes recharge 25% faster." },
  {
    at: 9,
    name: "Riposte",
    effect: "Block a hit with Ward to charge two double strikes.",
  },
  { at: 12, name: "Harvest", effect: "Apples restore two hearts." },
  {
    at: 15,
    name: "Shockwave",
    effect: "Ward also stuns nearby enemies and interrupts their attacks.",
  },
  { at: 18, name: "Flurry", effect: "Strike 20% faster." },
  {
    at: 21,
    name: "Second wind",
    effect: "Survive a lethal hit once per stage attempt.",
  },
  {
    at: 24,
    name: "Radiance",
    effect: "Ward recharges in four seconds instead of six.",
  },
  {
    at: 27,
    name: "Champion",
    effect: "Begin each replay with six double strikes.",
  },
  { at: 33, name: "Fortitude", effect: "Start new stages with another heart." },
  {
    at: 39,
    name: "Echo",
    effect: "Every challenge charges one extra double strike.",
  },
  {
    at: 42,
    name: "Quick cast",
    effect: "Hero abilities recharge in six seconds.",
  },
  { at: 48, name: "Afterimage", effect: "Dashing clears incoming shots." },
  {
    at: 54,
    name: "Pathfinder",
    effect: "Start each stage with a full second of protection.",
  },
  {
    at: 60,
    name: "Starfall",
    effect: "Start each stage with a second stack of six double strikes.",
  },
  { at: 66, name: "Shelter", effect: "Ward lasts twice as long." },
  {
    at: 72,
    name: "Eclipse",
    effect: "Successful strikes restore a heart when you are at one.",
  },
] as const;
export class Field {
  role: number;
  skillWait = 0;
  skillGlow = 0;
  longshot = 0;
  cast() {
    if (this.skillWait > 0 || this.mode !== "roam") return;
    this.skillWait = this.seals >= 42 ? 6 : 9;
    this.skillGlow = 0.55;
    this.burst(this.hero, "#fff5b9");
    if (this.role === 0) this.shield = Math.max(this.shield, 3);
    if (this.role === 1) {
      this.hp = Math.min(this.max, this.hp + 2);
      this.orbs = [];
    }
    if (this.role === 2) this.longshot = 4;
    if (this.role === 3) this.orbs = [];
    if (this.role === 4) {
      this.power += 4;
      this.dashWait = 0;
    }
    if (this.role === 5) {
      this.hazards = [];
      this.hazardWait = 3;
    }
    for (const m of this.actors) {
      if (m.dead) continue;
      if (this.role === 6 && distance(this.hero, m) <= 250) {
        m.hp = 1;
        m.flash = 0.25;
        m.stun = 1.5;
        m.wind = 0;
        this.burst(m, "#ffb96c");
      }
      if (this.role === 3 || this.role === 5) {
        m.stun = this.role === 3 ? 3 : 2;
        m.wind = 0;
      }
    }
  }
  camera = { x: 300, y: 525 };
  motion = { x: 0, y: 0 };
  stride = 0;
  ward = 0;
  wardWait = 0;
  reviveUsed = false;
  hazards: (Point & { time: number })[] = [];
  hazardWait = 3;
  wave = 0;
  seals: number;
  get reach() {
    return (
      ((this.seals >= 1 ? 128 : 112) + (this.role === 6 ? 24 : 0)) *
      (this.longshot > 0 ? 3 : 1)
    );
  }
  get windup() {
    return 0.64 - this.stage * 0.022;
  }
  block() {
    if (this.seals >= 9 && this.ward > 0) this.power = Math.max(this.power, 2);
  }
  hero = { x: 300, y: 525 };
  max: number;
  hp: number;
  clock = 0;
  angle = 0;
  walking = false;
  face = 1;
  flip = false;
  shield = 0;
  swing = 0;
  cool = 0;
  dash = 0;
  dashWait = 0;
  power = 0;
  velocity = { x: 1, y: 0 };
  started = false;
  queued = new Set<string>();
  keys = new Set<string>();
  stick = { x: 0, y: 0 };
  mode: "roam" | "puzzle" | "fallen" | "clear" = "roam";
  current = -1;
  stage: number;
  actors: ReturnType<typeof spawn>[];
  orbs: { x: number; y: number; dx: number; dy: number; life: number }[] = [];
  sparks: {
    x: number;
    y: number;
    dx: number;
    dy: number;
    color: string;
    life: number;
  }[] = [];
  fruit = [
    { x: 690, y: 660 },
    { x: 1100, y: 515 },
  ];
  terrain: ReturnType<typeof features>;
  biome: string;
  patrol: boolean;
  heroic: boolean;
  constructor(
    stage: number,
    cleared: boolean[],
    role: number,
    seals = 0,
    biome = "forest",
    patrol = false,
    heroic = false,
  ) {
    this.heroic = heroic;
    this.biome = biome;
    this.patrol = patrol;
    this.terrain = features(biome, stage, patrol);
    this.role = role;
    this.seals = seals;
    this.stage = stage;
    this.max = (role === 0 ? 6 : 5) + Number(seals >= 33) - Number(heroic) * 2;
    if (seals >= 54) this.shield = 1;
    this.hp = this.max;
    this.dashDuration = role === 2 ? 0.72 : 1.25;
    if (role === 1) this.fruit.push({ x: 875, y: 410 });
    const layout = [
      [
        [539, 505],
        [995, 328],
        [1200, 728],
      ],
      [
        [490, 422],
        [790, 730],
        [1220, 375],
      ],
      [
        [505, 610],
        [895, 295],
        [1180, 630],
      ],
      [
        [560, 345],
        [675, 765],
        [1240, 580],
      ],
      [
        [550, 730],
        [1070, 610],
        [805, 255],
      ],
      [
        [620, 510],
        [1010, 780],
        [1240, 315],
      ],
      [
        [630, 300],
        [685, 700],
        [1210, 485],
      ],
      [
        [535, 640],
        [930, 330],
        [1160, 690],
      ],
      [
        [600, 690],
        [610, 295],
        [1120, 510],
      ],
      [
        [510, 325],
        [840, 735],
        [1240, 435],
      ],
      [
        [590, 730],
        [870, 250],
        [1190, 645],
      ],
      [
        [540, 510],
        [990, 755],
        [1230, 510],
      ],
    ][stage % 12];
    this.actors = layout.map(([x, y], i) => spawn(x, y, i, stage, cleared[i]));
    // The first three indices are permanent question guards. Escorts share their
    // captain's checkpoint and cannot open a puzzle or create a new requirement.
    const group = formation(stage, biome, patrol, heroic);
    for (const [i, p] of group.entries()) {
      const captain = [1, 2, 0][i % 3];
      const escort = spawn(p.x, p.y, 3 + i, stage, cleared[captain]);
      escort.captain = captain;
      escort.frame = p.frame;
      escort.kind = p.type;
      escort.ranged = p.type !== 0;
      escort.max = escort.hp = 1 + Math.floor(stage / 4) + Number(patrol);
      escort.cool = 0.6;
      for (
        let n = 0;
        n < 12 && this.actors.some((a) => distance(a, escort) < 120);
        n++
      ) {
        escort.y = 215 + ((escort.y + 139) % 615);
        escort.x = 470 + ((escort.x + 53) % 820);
      }
      escort.base = { x: escort.x, y: escort.y };
      this.actors.push(escort);
    }
  }
  dashDuration: number;
  resetInput() {
    this.motion = { x: 0, y: 0 };
    this.keys.clear();
    this.queued.clear();
    this.stick = { x: 0, y: 0 };
  }
  burst(p: Point, color: string) {
    for (let i = 0; i < 14; i++) {
      const a = (i * Math.PI) / 7;
      const s = 45 + Math.random() * 130;
      this.sparks.push({
        ...p,
        dx: Math.cos(a) * s,
        dy: Math.sin(a) * s,
        color,
        life: 0.36,
      });
    }
  }
  hitsTaken = 0;
  hurt() {
    if (this.ward > 0) {
      this.block();
      return;
    }
    if (this.shield > 0 || this.dash > 0) return;
    this.hp--;
    this.hitsTaken++;
    this.shield = this.heroic ? 0.68 : Math.max(0.88, 1.2 - this.stage * 0.03);
    this.burst(this.hero, "#ff604d");
    if (!this.hp && (this.seals >= 21 || this.role === 5) && !this.reviveUsed) {
      this.reviveUsed = true;
      this.hp = 2;
      this.shield = 2;
      this.burst(this.hero, "#81f3b2");
    }
    if (!this.hp) {
      this.mode = "fallen";
      this.resetInput();
    }
  }
  resolve(success: boolean, code = false) {
    const actor = this.actors[this.current];
    if (!actor || this.mode !== "puzzle") return;
    actor.dead = success;
    actor.hp = success ? 0 : actor.max;
    if (success) {
      for (const m of this.actors)
        if (m.captain === actor.index && !m.dead) {
          m.dead = true;
          this.burst(m, "#a5cffa");
        }
      this.hp = Math.min(this.max, this.hp + (this.heroic ? 0 : code ? 2 : 1));
      this.power += (code ? 3 : 0) + Number(this.seals >= 39);
      this.burst(actor, "#f7d572");
    } else {
      this.started = false;
      actor.x = actor.base.x;
      actor.y = actor.base.y;
      this.hero = { x: 300, y: 525 };
      this.camera = { ...this.hero };
      this.dash = 0;
    }
    this.shield = 1.5;
    this.orbs = [];
    this.hazards = [];
    this.hazardWait = 3;
    this.mode = this.actors.every((a) => a.dead) ? "clear" : "roam";
    this.current = -1;
  }
  tick(dt: number) {
    if (this.mode !== "roam") return;
    if (
      !this.started &&
      !this.keys.size &&
      !this.queued.size &&
      !this.stick.x &&
      !this.stick.y
    )
      return;
    this.started = true;
    const h = this.hero;
    this.clock += dt;
    this.cool -= dt;
    this.swing -= dt;
    this.shield -= dt;
    this.dash -= dt;
    this.dashWait -= dt;
    this.skillWait -= dt;
    this.skillGlow -= dt;
    this.longshot -= dt;
    if (this.queued.has("KeyQ")) this.cast();
    this.ward -= dt;
    this.wardWait -= dt;
    if (this.seals >= 3 && this.queued.has("KeyE") && this.wardWait <= 0) {
      this.ward = this.seals >= 66 ? 2 : 1;
      this.wardWait = this.seals >= 24 ? 4 : 6;
      if (this.orbs.length) this.block();
      this.orbs = [];
      this.burst(h, "#74ecff");
      if (this.seals >= 15)
        for (const m of this.actors)
          if (!m.dead && distance(m, h) < 210) {
            m.wind = 0;
            m.stun = 1.2;
            this.burst(m, "#68c9ff");
          }
    }
    if (this.stage >= 2 && (this.hazardWait -= dt) <= 0) {
      this.hazards.push({ ...h, time: 1 });
      if (this.stage >= 9) {
        const horizontal = this.wave++ % 2 === 0;
        for (const offset of [-156, 156]) {
          this.hazards.push({
            x: h.x + (horizontal ? offset : 0),
            y: h.y + (horizontal ? 0 : offset),
            time: 1,
          });
        }
      }
      this.hazardWait =
        this.stage >= 9
          ? 3.2 - (this.stage - 9) * 0.4
          : 5.2 - this.stage * 0.36;
    }
    this.hazards = this.hazards.filter((p) => {
      p.time -= dt;
      if (p.time > 0) return true;
      this.burst(p, "#ff915a");
      if (distance(h, p) < 86) this.hurt();
      return false;
    });
    if (!this.hp) return;
    const down = (a: string, b: string) =>
      Number(
        this.keys.has(a) ||
          this.keys.has(b) ||
          this.queued.has(a) ||
          this.queued.has(b),
      );
    const x =
      down("KeyD", "ArrowRight") - down("KeyA", "ArrowLeft") + this.stick.x;
    const y =
      down("KeyS", "ArrowDown") - down("KeyW", "ArrowUp") + this.stick.y;
    const magnitude = Math.hypot(x, y);
    this.walking = magnitude > 0.12;
    if (this.walking && this.dash <= 0) {
      this.velocity = { x: x / magnitude, y: y / magnitude };
      this.angle = Math.atan2(y, x);
      this.face = Math.abs(x) > Math.abs(y) ? 1 : y > 0 ? 0 : 2;
      this.flip = this.face === 1 && x < 0;
    }
    if (down("ShiftLeft", "ShiftRight") && this.dashWait <= 0) {
      this.dash = 0.15;
      if (this.seals >= 48) this.orbs = [];
      this.dashWait = this.dashDuration * (this.seals >= 6 ? 0.75 : 1);
      this.burst(h, "#adf1ff");
    }
    // Match stick pressure, ease into turns, and brake a little faster than we accelerate.
    let slow = false,
      slide = false;
    for (const patch of this.terrain) {
      if (patch.spent) continue;
      const inside = distance(h, patch) < patch.r;
      if (patch.kind === "steam") {
        patch.time -= dt;
        if (patch.time <= 0) {
          this.burst(patch, "#ff8f47");
          patch.time = 4.5 - this.stage * 0.13;
          if (inside) this.hurt();
          if (!this.hp) return;
        }
      } else if (inside) {
        if (patch.kind === "briar") slow = true;
        else if (patch.kind === "frost") slide = true;
        else {
          if (patch.kind === "spring") {
            if (this.hp === this.max) continue;
            this.hp = Math.min(this.max, this.hp + 2);
          } else if (patch.kind === "spark") this.power += 3;
          else {
            this.shield = Math.max(this.shield, 2);
            this.orbs = [];
          }
          patch.spent = true;
          this.burst(patch, "#acf8db");
        }
      }
    }
    const speed = this.walking
      ? (slow ? 145 : 235) * Math.min(1, magnitude)
      : 0;
    const blend = 1 - Math.exp(-dt * (slide ? 3 : this.walking ? 14 : 23));
    const before = { ...h };
    for (const axis of ["x", "y"] as const) {
      this.motion[axis] +=
        (this.velocity[axis] * speed - this.motion[axis]) * blend;
      const v = this.dash > 0 ? this.velocity[axis] * 730 : this.motion[axis];
      const horizontal = axis === "x";
      h[axis] = clamp(
        h[axis] + v * dt,
        horizontal ? 102 : 157,
        horizontal ? 1434 : 904,
      );
      this.camera[axis] +=
        (h[axis] + this.motion[axis] * 0.16 - this.camera[axis]) *
        (1 - Math.exp(-dt * 9));
    }
    this.stride += distance(before, h) / 19;
    if (this.dash > 0)
      this.sparks.push({
        ...before,
        y: before.y - 18,
        dx: 0,
        dy: 0,
        color: "#92e0ff",
        life: 0.18,
      });
    if (this.hp < this.max)
      this.fruit = this.fruit.filter((p) => {
        if (distance(p, h) > 40 || this.hp === this.max) return true;
        this.hp = Math.min(this.max, this.hp + (this.seals >= 12 ? 2 : 1));
        this.burst(h, "#4fffbb");
        return false;
      });
    const alive = this.actors
      .filter((a) => !a.dead)
      .sort((a, b) => distance(a, h) - distance(b, h));
    const a = alive[0];
    if (a && down("Space", "KeyJ") && this.cool <= 0) {
      this.cool =
        (this.seals >= 18 ? 0.3 : 0.37) * (this.role === 4 ? 0.74 : 1);
      this.swing = 0.22;
      if (distance(h, a) <= this.reach + (a.boss ? 25 : 0)) {
        this.angle = Math.atan2(a.y - h.y, a.x - h.x);
        this.face = 1;
        this.flip = a.x < h.x;
        a.hp = Math.max(0, a.hp - (this.power > 0 ? 2 : 1));
        if (this.seals >= 72 && this.hp === 1) this.hp++;
        if (this.power) this.power--;
        a.flash = 0.16;
        this.burst(a, "#ffdc7b");
        if (!a.hp) {
          if (a.captain >= 0) {
            a.dead = true;
            this.skillWait = Math.max(0, this.skillWait - 1.5);
            this.burst(a, "#9ce6ff");
          } else {
            this.mode = "puzzle";
            this.current = a.index;
            this.resetInput();
            return;
          }
        }
      }
    }
    this.queued.clear();
    const detection = 340 + this.stage * 10 + (this.heroic ? 95 : 0);
    for (const m of alive) {
      if (m.dead) continue;
      const d = distance(h, m);
      m.flash -= dt;
      m.cool -= dt;
      if ((m.stun -= dt) > 0) continue;
      if (m.wind > 0) {
        m.wind -= dt;
        if (m.wind <= 0) {
          if (m.kind === 0) {
            // A committed pounce goes to the marked point, even if the player dodges.
            m.x = m.aim.x;
            m.y = m.aim.y;
            this.burst(m, "#ffc277");
            if (distance(h, m) < 58) this.hurt();
          } else if (m.kind === 1) {
            this.hazards.push({ ...m.aim, time: 1 });
          } else if (m.ranged) {
            if (m.boss && m.volley++ % 2 === 0) {
              const attack = ambushes[this.biome][Math.floor(this.stage / 3)];
              for (const [dx, dy] of attack.marks)
                this.hazards.push({
                  x: m.aim.x + dx,
                  y: m.aim.y + dy,
                  time: 1,
                });
            } else {
              const angle = Math.atan2(m.aim.y - m.y, m.aim.x - m.x);
              for (const delta of m.boss && m.hp <= m.max / 2
                ? this.stage === 11
                  ? [-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2]
                  : [-0.6, -0.3, 0, 0.3, 0.6]
                : m.boss
                  ? [-0.34, 0, 0.34]
                  : m.kind === 2 && this.stage >= 7
                    ? [-0.16, 0.16]
                    : [0])
                this.orbs.push({
                  x: m.x,
                  y: m.y,
                  dx:
                    (220 + this.stage * 10) *
                    (this.role === 3 ? 0.72 : 1) *
                    Math.cos(angle + delta),
                  dy:
                    (220 + this.stage * 10) *
                    (this.role === 3 ? 0.72 : 1) *
                    Math.sin(angle + delta),
                  life: 2.4,
                });
            }
          } else if (d < 95) this.hurt();
          m.cool =
            (m.captain >= 0 ? 2.5 - this.stage * 0.085 : m.boss ? 1.05 : 1.45) *
            (this.heroic ? 0.75 : 1);
        }
      } else if (
        d < (m.kind === 0 ? 175 : m.ranged ? detection - 75 : 78) &&
        m.cool <= 0
      ) {
        m.aim = { ...h };
        m.wind = this.windup;
      } else if (d < detection && d > 55) {
        const speed = dt * (m.boss ? 103 : 75 + this.stage * 5);
        m.x += ((h.x - m.x) / d) * speed;
        m.y += ((h.y - m.y) / d) * speed;
      } else if (d >= detection) {
        const t = this.clock + m.index * 4;
        m.x += (m.base.x + Math.sin(t) * 45 - m.x) * dt;
        m.y += (m.base.y + Math.cos(t * 0.7) * 48 - m.y) * dt;
      }
    }
    this.orbs = this.orbs.filter((o) => {
      o.x += o.dx * dt;
      o.y += o.dy * dt;
      o.life -= dt;
      if (distance(o, h) < 31) {
        this.hurt();
        return false;
      }
      return o.life > 0;
    });
    this.sparks = this.sparks.filter((s) => {
      s.x += s.dx * dt;
      s.y += s.dy * dt;
      s.life -= dt;
      return s.life > 0;
    });
  }
}
function spawn(
  x: number,
  y: number,
  index: number,
  stage: number,
  dead: boolean,
) {
  const boss = isBoss(stage, index);
  const max = boss
    ? 7 + stage
    : 2 + index + Math.floor(stage / 2) + (index === 0 && stage > 0 ? 1 : 0);
  return {
    x,
    y,
    index,
    volley: 0,
    captain: -1,
    kind: -1,
    frame: -1,
    aim: { x, y },
    base: { x, y },
    hp: max,
    max,
    dead,
    stun: 0,
    flash: 0,
    wind: 0,
    cool: 0,
    boss,
    ranged: index === 2 || (stage >= 4 && index === 1),
  };
}
