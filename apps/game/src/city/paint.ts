import { clamp, distance } from "../wild/field";
import { type City, tile, width, height, center, index, hash } from "./engine";
import { districts } from "./districts";
type C = CanvasRenderingContext2D;
function rect(c: C, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}
function oval(c: C, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  c.fill();
}
function label(
  c: C,
  s: string,
  x: number,
  y: number,
  color = "#ffe2a1",
  size = 13,
) {
  c.font = "bold " + size + "px monospace";
  c.textAlign = "center";
  const w = c.measureText(s).width;
  rect(c, x - w / 2 - 9, y - 15, w + 18, 22, "#10182bec");
  c.fillStyle = color;
  c.fillText(s, x, y);
}
function block(i: number, j: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = tile;
  const c = canvas.getContext("2d", { alpha: false })!;
  const id = index(i * tile, j * tile),
    d = districts[id],
    h = d.hue,
    seed = hash(i, j);
  const tone = (l: number, s = 36) => "hsl(" + h + " " + s + "% " + l + "%)";
  const main = i % 8 === 4 && j % 8 === 3;
  const signature = [0, 1, 2, 3, 1, 0, 2, 3, 3, 4, 1, 0][id];
  const type = main || seed % 3 === 1 ? signature : seed % 5;
  const ink = "#12182c",
    gold = "#ffe18a",
    light = tone(75, 70);
  let n = seed;
  const rnd = (k: number) => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n % k;
  };
  const r = (x: number, y: number, w: number, v: number, a: string) =>
    rect(c, x, y, w, v, a);
  // Stone streets, inset brass conduits and planted verges meet at the tile edges.
  r(0, 0, tile, tile, tone(22, 22));
  for (let y = 0; y < 384; y += 16)
    for (let x = 0; x < 384; x += 32)
      r(x + (y % 32 ? 14 : 0), y, 30, 14, tone(24 + rnd(5), 19));
  for (const edge of [36, 346]) {
    r(edge, 38, 3, 308, tone(51, 48));
    r(38, edge, 308, 3, tone(51, 48));
    for (let k = 62; k < 320; k += 48) {
      r(edge - 2, k, 7, 4, light);
      r(k, edge - 2, 4, 7, light);
    }
  }
  r(48, 48, 288, 288, ink);
  r(48, 46, 288, 284, tone(35));
  r(54, 52, 276, 272, tone(27));
  for (let k = 0; k < 220; k++) {
    const x = 58 + rnd(266),
      y = 56 + rnd(265);
    r(x, y, 3 + rnd(4), 3, tone(29 + rnd(13), 42));
  }
  function tree(x: number, y: number) {
    oval(c, x + 6, y, 23, 9, "#09142866");
    r(x - 4, y - 24, 9, 25, "#603e38");
    r(x - 3, y - 20, 3, 16, "#cd8b50");
    for (let a = 0; a < 3; a++) {
      const w = 23 - a * 5,
        yy = y - 14 - a * 12;
      r(x - w, yy - 13, w * 2, 17, ink);
      r(x - w + 3, yy - 16, w * 2 - 6, 15, tone(30 + a * 6, 48));
      r(x - w + 5, yy - 17, w, 6, tone(51 + a * 6, 53));
      r(x - w + 6, yy - 7, 6, 5, light);
    }
  }
  const shadow = "#0a122b77";
  r(101, 118, 205, 172, shadow);
  if (type === 4) {
    r(94, 102, 196, 180, ink);
    r(98, 106, 188, 172, "#347592");
    r(105, 113, 174, 158, "#235671");
    for (let k = 0; k < 46; k++)
      r(
        113 + rnd(132),
        118 + rnd(144),
        6 + rnd(22),
        3,
        k % 3 ? "#3984a0" : "#81d8cf",
      );
    for (let k = 0; k < 4; k++) {
      const a = 122 + rnd(130),
        b = 136 + rnd(119);
      oval(c, a, b, 12, 5, tone(62));
      r(a, b - 5, 5, 5, gold);
    }
    if (main) label(c, d.place, 192, 172);
  } else {
    const facade = type === 0 ? "#d39c69" : tone(48);
    r(94, 110, 196, 170, ink);
    r(101, 115, 182, 157, facade);
    r(101, 253, 182, 14, tone(25));
    for (const x of [110, 230]) {
      r(x, 207, 43, 34, ink);
      r(x + 4, 210, 35, 26, gold);
      r(x + 6, 222, 33, 14, "#e9a458");
      r(x + 19, 210, 5, 26, ink);
      r(x - 5, 241, 53, 6, tone(70));
    }
    r(166, 201, 52, 76, ink);
    r(172, 212, 40, 61, tone(22));
    r(191, 214, 3, 58, ink);
    r(181, 241, 6, 5, gold);
    for (let k = 0; k < 3; k++)
      r(158 - k * 4, 274 + k * 5, 68 + 8 * k, 4, tone(64 - k * 9, 24));
    if (type === 0) {
      for (let k = 0; k < 13; k++) {
        r(81, 82 + k * 9, 222, 11, ink);
        r(86, 82 + k * 9, 212, 8, k % 2 ? "#a64746" : "#c25c46");
        for (let a = 0; a < 210; a += 27)
          r(88 + a, 83 + k * 9, 16, 3, "#eb8758");
      }
      for (let k = 0; k < 13; k++) {
        r(88 + k * 16, 173, 16, 31, k % 2 ? "#f69246" : "#fff0c0");
        r(90 + k * 16, 204, 12, 5, k % 2 ? "#d1563f" : "#e8ba84");
      }
    } else if (type === 1) {
      for (let k = 0; k < 3; k++) {
        const x = 90 + k * 69,
          y = 84 + (k === 1 ? -24 : 0);
        r(x, y, 66, 200 - y, ink);
        r(x + 5, y + 6, 56, 188 - y, tone(28));
        for (let a = y + 12; a < 180; a += 15) {
          r(x + 10, a, 45, 10, ink);
          r(x + 14, a + 2, 24, 4, tone(59));
          r(x + 46, a + 2, 5, 5, a % 2 ? gold : light);
        }
        r(x + 5, y, 55, 6, light);
      }
    } else if (type === 2) {
      for (let k = 0; k < 3; k++) {
        const x = 98 + k * 64;
        r(x + 6, 52, 32, 99, ink);
        r(x + 11, 57, 22, 90, "#a45946");
        r(x + 11, 71, 22, 9, gold);
        for (let a = 0; a < 3; a++)
          r(x - a * 6 + 20, 40 - a * 10, 10 + a * 4, 7, "#d7dfed88");
      }
      for (let a = 0; a < 7; a++) {
        r(87, 104 + a * 13, 210, 14, ink);
        r(91, 105 + a * 13, 202, 9, tone(46));
        r(93, 105 + a * 13, 196, 3, light);
      }
    } else {
      for (let k = 0; k < 4; k++) {
        const y = 166 - k * 29;
        r(96, y - 5, 192, 29, ink);
        r(103, y, 178, 20, tone(43 + k * 4));
        oval(c, 192, y + 19, 92, 14, ink);
        oval(c, 192, y + 15, 88, 12, tone(46));
        r(122, y + 9, 8, 7, gold);
        r(136, y + 10, 8, 7, light);
      }
      oval(c, 192, 77, 96, 24, ink);
      oval(c, 192, 77, 90, 20, tone(63));
      oval(c, 192, 77, 66, 13, tone(29));
    }
    label(
      c,
      main
        ? d.place.toUpperCase()
        : ["BENTO", "SYS " + (seed % 99), "STEAM", "DATA"][type],
      192,
      163,
      main ? gold : light,
      main ? 15 : 12,
    );
  }
  for (const x of [74, 310]) {
    tree(x, 110);
    tree(x, 302);
  }
  for (const x of [57, 326]) {
    r(x - 3, 41, 6, 31, ink);
    r(x - 8, 34, 16, 14, ink);
    r(x - 5, 35, 10, 9, gold);
    oval(c, x, 39, 19, 19, "#ffc25725");
  }
  if (i % 8 === 4 || j % 8 === 4) {
    for (let k = 0; k < 384; k += 48) {
      if (i % 8 === 4) r(2, k, 5, 18, "#efca7777");
      if (j % 8 === 4) r(k, 2, 18, 5, "#efca7777");
    }
  }
  return canvas;
}
function courier(c: C, f: City) {
  const { x, y } = f.hero;
  const moving = Math.hypot(f.velocity.x, f.velocity.y) > 20;
  const step = moving ? Math.sin(f.stride) * 6 : 0;
  oval(c, x, y, 21, 7, "#06132888");
  c.save();
  c.translate(Math.round(x), Math.round(y - Math.abs(step) * 0.48));
  c.scale(Math.cos(f.face) < 0 ? -1 : 1, 1);
  if (f.hit > 0 && Math.floor(f.clock * 12) % 2) c.globalAlpha = 0.65;
  const r = (x: number, y: number, w: number, h: number, color: string) =>
    rect(c, x, y, w, h, color);
  const ink = "#101328",
    a = "#f7b744",
    b = "#a64a31",
    skin = "#f7b783";
  r(-13, -19 + step, 10, 17, ink);
  r(4, -19 - step, 10, 17, ink);
  r(-10, -8 + step, 9, 5, b);
  r(7, -8 - step, 9, 5, b);
  r(-16, -42, 30, 29, ink);
  r(-12, -41, 23, 23, "#2b7992");
  r(-9, -37, 12, 17, "#4fbfc0");
  r(-19, -36 - step, 9, 16, ink);
  r(-17, -26 - step, 6, 6, skin);
  r(11, -35 + step, 9, 16, ink);
  r(13, -24 + step, 6, 5, skin);
  r(-16, -60, 33, 25, ink);
  r(-12, -53, 26, 15, skin);
  if (Math.sin(f.face) < -0.7) r(-12, -54, 26, 16, "#51344a");
  else {
    r(1, -51, 4, 7, ink);
    r(11, -51, 3, 7, ink);
  }
  r(-20, -60, 41, 8, ink);
  r(-13, -68, 26, 12, ink);
  r(-10, -65, 20, 9, a);
  r(-17, -59, 35, 5, a);
  r(-9, -59, 16, 3, "#fff4b1");
  r(-15, -39, 31, 7, b);
  r(-14, -39, 26, 4, "#ff7751");
  r(-26, -37 + step / 2, 13, 6, "#ff7751");
  c.restore();
}
export function painter(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d", { alpha: false })!;
  const cache = new Map<number, HTMLCanvasElement>();
  let pixels = 0,
    scale = 1,
    w = 1,
    h = 1;
  function resize() {
    const W = canvas.clientWidth,
      H = canvas.clientHeight;
    if (!W || !H) return;
    const dpr = Math.min(devicePixelRatio, 1.75);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    scale = Math.max(W / 1160, H / 840, Math.min(1, W / 500));
    w = W / scale;
    h = H / scale;
    pixels = scale * dpr;
  }
  resize();
  function draw(f: City) {
    const t = f.clock,
      hero = f.hero;
    const left = Math.round(clamp(f.camera.x - w / 2, 0, width - w)),
      top = Math.round(clamp(f.camera.y - h / 2, 0, height - h));
    c.setTransform(pixels, 0, 0, pixels, -left * pixels, -top * pixels);
    c.imageSmoothingEnabled = false;
    for (let i = Math.floor(left / tile); i * tile < left + w; i++)
      for (let j = Math.floor(top / tile); j * tile < top + h; j++) {
        const key = i * 100 + j;
        let part = cache.get(key);
        if (!part) {
          if (cache.size >= 28) {
            const first = cache.keys().next().value!;
            cache.get(first)!.width = 0;
            cache.delete(first);
          }
          part = block(i, j);
        } else cache.delete(key);
        cache.set(key, part);
        c.drawImage(part, i * tile, j * tile);
      }
    // Motorbikes carry parcels along continuous roads through the streamed blocks.
    for (let j = Math.floor(top / tile); j * tile < top + h; j++) {
      const sign = j % 2 ? -1 : 1;
      const x =
        (((t * 123 * sign + hash(j, 19)) % (tile * 4)) + tile * 4) % (tile * 4);
      const px = Math.floor((left - x + tile * 4) / (tile * 4)) * tile * 4 + x;
      c.save();
      c.translate(Math.round(px), j * tile + 26);
      c.scale(sign, 1);
      oval(c, 0, 1, 25, 6, "#04152766");
      for (const a of [-14, 14]) {
        oval(c, a, -6, 8, 8, "#121932");
        oval(c, a, -6, 4, 4, "#accac9");
      }
      rect(c, -18, -17, 34, 10, "#f28049");
      rect(c, -22, -30, 15, 14, "#ffcf78");
      rect(c, -5, -26, 13, 12, "#1a3650");
      rect(c, 0, -36, 13, 12, "#f6d465");
      rect(c, 6, -33, 8, 5, "#31314c");
      rect(c, 14, -16, 7, 5, "#fff6b2");
      c.restore();
    }
    const hub = center(f.zone);
    const glow = 3 * Math.sin(3 * t);
    oval(c, hub.x, hub.y, 49 + glow, 24 + glow, "#ffe49340");
    label(c, districts[f.zone].place, hub.x, hub.y + 55);
    for (let i = 0; i < 55; i++) {
      const x = left + ((i * 751 + t * 11 + left * 0.1) % w),
        y = top + ((i * 319 + t * 4 + top * 0.1) % h);
      rect(c, x, y, 3, 3, "#fffdb577");
    }
    for (const m of f.actors) {
      if (
        m.idx !== f.zone ||
        f.marks.has(m.mark) ||
        Math.abs(m.x - hero.x) > w ||
        Math.abs(m.y - hero.y) > h
      )
        continue;
      const x = m.x,
        y = m.y,
        s = 1 + m.slot * 0.23;
      if (m.wind > 0) {
        if (!m.slot) oval(c, x, y, 97, 97, "#ff323955");
        else {
          c.strokeStyle = "#ffc687";
          c.lineWidth = 4;
          c.beginPath();
          c.moveTo(x, y - 20);
          c.lineTo(m.aim.x, m.aim.y - 20);
          c.stroke();
        }
      }
      oval(c, x, y, 25 * s, 9 * s, "#09162a99");
      c.save();
      c.translate(x, y - 6 + Math.sin(5 * t + m.slot) * 4);
      c.scale(s, s);
      const tint =
        m.hit > 0
          ? "#fff"
          : m.wind > 0
            ? "#ffb75c"
            : m.road >= 0
              ? "#69d5bc"
              : ["#ed685c", "#b48aff", "#fb537b"][m.slot];
      const ink = "#22152f";
      for (const sign of [-1, 1]) {
        rect(c, sign * 18 - 4, -44, 9, 20, ink);
        rect(c, sign * 19 - 2, -45, 5, 13, "#ffdc97");
        if (m.slot)
          rect(c, sign * 26 - 8, -23 + Math.sin(9 * t) * 6, 15, 9, tint);
      }
      rect(c, -24, -31, 48, 28, ink);
      rect(c, -17, -39, 34, 38, ink);
      rect(c, -20, -28, 40, 20, tint);
      rect(c, -14, -35, 28, 27, tint);
      rect(c, -16, -24, 32, 13, ink);
      for (const a of [-10, 6]) rect(c, a, -22, 5, 7, "#fff0b9");
      if (m.slot === 2)
        for (let z = -1; z <= 1; z++) rect(c, z * 9 - 3, -48, 6, 11, "#ffce52");
      c.restore();
      rect(c, x - 30, y - 53 * s, 60, 6, "#29182c");
      rect(
        c,
        x - 30,
        y - 53 * s,
        (60 * Math.max(0, m.hp)) / m.max,
        6,
        "#ff896e",
      );
      label(c, m.name, x, y - 62 * s);
    }
    courier(c, f);
    if (f.swing > 0) {
      const angle = f.aim + 1.1 - (2.2 * f.swing) / 0.21;
      c.beginPath();
      c.arc(hero.x, hero.y - 27, f.reach * 0.76, angle - 1, angle + 0.6);
      c.strokeStyle = f.charge ? "#99fff5" : "#ffe59a";
      c.lineWidth = 8;
      c.stroke();
    }
    for (const p of f.shots) {
      oval(c, p.x, p.y - 19, 13, 13, "#fe544b");
      oval(c, p.x, p.y - 19, 7, 7, "#fff5b7");
    }
    for (const p of f.sparks) rect(c, p.x, p.y, 6, 6, "#fff0ae");
    const goal = f.target();
    if (goal && distance(hero, goal) > 155) {
      const angle = Math.atan2(goal.y - hero.y, goal.x - hero.x);
      c.save();
      c.translate(
        hero.x + Math.cos(angle) * 94,
        hero.y - 25 + Math.sin(angle) * 94,
      );
      c.rotate(angle);
      c.fillStyle = "#ffe69a";
      c.strokeStyle = "#312747";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(16, 0);
      c.lineTo(-10, -12);
      c.lineTo(-4, 0);
      c.lineTo(-10, 12);
      c.closePath();
      c.stroke();
      c.fill();
      c.restore();
    }
  }
  return { draw, resize, cache };
}
