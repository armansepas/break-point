export type Point = { x: number; y: number };
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y);
export const clamp = (x: number, a: number, b: number) =>
  Math.max(a, Math.min(x, b));
export const bounds = { w: 1536, h: 1024 };
export const isBoss = (stage: number, index: number) =>
  index === 2 && (stage === 2 || stage === 5);
export class Field {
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
  constructor(stage: number, cleared: boolean[], role: number) {
    this.stage = stage;
    this.max = role === 0 ? 6 : 5;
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
    ][stage % 3];
    this.actors = layout.map(([x, y], i) => spawn(x, y, i, stage, cleared[i]));
  }
  dashDuration: number;
  resetInput() {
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
  hurt() {
    if (this.shield > 0 || this.dash > 0) return;
    this.hp--;
    this.shield = 1.2;
    this.burst(this.hero, "#ff604d");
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
      this.hp = Math.min(this.max, this.hp + (code ? 2 : 1));
      this.power += code ? 3 : 0;
      this.burst(actor, "#f7d572");
    } else {
      this.started = false;
      actor.x = actor.base.x;
      actor.y = actor.base.y;
      this.hero = { x: 300, y: 525 };
    }
    this.shield = 1.5;
    this.orbs = [];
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
      this.dashWait = this.dashDuration;
      this.burst(h, "#adf1ff");
    }
    const speed = this.dash > 0 ? 730 : this.walking ? 220 : 0;
    h.x = clamp(h.x + dt * this.velocity.x * speed, 102, 1434);
    h.y = clamp(h.y + dt * this.velocity.y * speed, 157, 904);
    if (this.hp < this.max)
      this.fruit = this.fruit.filter((p) => {
        if (distance(p, h) > 40 || this.hp === this.max) return true;
        this.hp++;
        this.burst(h, "#4fffbb");
        return false;
      });
    const alive = this.actors
      .filter((a) => !a.dead)
      .sort((a, b) => distance(a, h) - distance(b, h));
    const a = alive[0];
    if (a && down("Space", "KeyJ") && this.cool <= 0) {
      this.cool = 0.37;
      this.swing = 0.22;
      if (distance(h, a) <= 112 + (a.boss ? 25 : 0)) {
        this.angle = Math.atan2(a.y - h.y, a.x - h.x);
        this.face = 1;
        this.flip = a.x < h.x;
        a.hp = Math.max(0, a.hp - (this.power > 0 ? 2 : 1));
        if (this.power) this.power--;
        a.flash = 0.16;
        this.burst(a, "#ffdc7b");
        if (!a.hp) {
          this.mode = "puzzle";
          this.current = a.index;
          this.resetInput();
          return;
        }
      }
    }
    this.queued.clear();
    for (const m of alive) {
      const d = distance(h, m);
      m.flash -= dt;
      m.cool -= dt;
      if (m.wind > 0) {
        m.wind -= dt;
        if (m.wind <= 0) {
          if (m.ranged) {
            const angle = Math.atan2(h.y - m.y, h.x - m.x);
            for (const delta of m.boss ? [-0.34, 0, 0.34] : [0])
              this.orbs.push({
                x: m.x,
                y: m.y,
                dx: 220 * Math.cos(angle + delta),
                dy: 220 * Math.sin(angle + delta),
                life: 2.4,
              });
          } else if (d < 95) this.hurt();
          m.cool = m.boss ? 1.05 : 1.45;
        }
      } else if (d < (m.ranged ? 265 : 78) && m.cool <= 0) {
        m.wind = 0.62;
      } else if (d < 340 && d > 55) {
        const speed = dt * (m.boss ? 103 : 75 + this.stage * 5);
        m.x += ((h.x - m.x) / d) * speed;
        m.y += ((h.y - m.y) / d) * speed;
      } else if (d >= 340) {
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
  const max = boss ? 7 : 2 + index + Math.floor(stage / 3);
  return {
    x,
    y,
    index,
    base: { x, y },
    hp: max,
    max,
    dead,
    flash: 0,
    wind: 0,
    cool: 0,
    boss,
    ranged: index === 2,
  };
}
