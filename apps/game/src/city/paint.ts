import { clamp, distance } from "../wild/field";
import { type City, tile, width, height } from "./engine";
import { block, landscape, person } from "./scenery";
import { lands } from "./atlas";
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
    scale = Math.max(W / 1450, H / 1050, Math.min(0.92, W / 560));
    w = W / scale;
    h = H / scale;
    pixels = scale * dpr;
  }
  resize();
  function draw(f: City, hunting = true) {
    const t = f.clock,
      hero = f.hero;
    const left = Math.round(clamp(f.camera.x - w / 2, 0, width - w)),
      top = Math.round(clamp(f.camera.y - h / 2, 0, height - h));
    c.setTransform(pixels, 0, 0, pixels, -left * pixels, -top * pixels);
    c.imageSmoothingEnabled = false;
    for (let i = Math.floor(left / tile); i * tile < left + w; i++)
      for (let j = Math.floor(top / tile); j * tile < top + h; j++) {
        const key = i * 1000 + j;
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
    landscape(c, f, left, top, w, h);
    label(
      c,
      lands[f.zone][0] + " · " + (f.near ? "E" : "Guide"),
      f.mentor.x,
      f.mentor.y - 94,
      "#b8ffdf",
    );
    for (let i = 0; i < 28; i++) {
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
      c.lineCap = "round";
      const stroke = (
        color: string,
        size: number,
        x: number,
        y: number,
        u: number,
        v: number,
      ) => {
        c.strokeStyle = color;
        c.lineWidth = size;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(u, v);
        c.stroke();
      };
      for (const sign of [-1, 1]) {
        const flap = Math.sin(9 * t + m.x) * 8;
        if (m.slot === 1) {
          stroke(ink, 12, sign * 11, -21, sign * 39, -31 + flap);
          stroke(tint, 7, sign * 11, -21, sign * 39, -31 + flap);
          stroke("#ffe097", 4, sign * 16, -16, sign * 32, -16 + flap);
        } else if (m.slot === 2) {
          stroke(ink, 10, sign * 12, -25, sign * 22, -44);
          stroke("#ffda85", 5, sign * 12, -25, sign * 22, -44);
          oval(c, sign * 26, -12 + flap, 9, 12, ink);
          oval(c, sign * 26, -14 + flap, 7, 9, tint);
        } else {
          stroke(ink, 5, sign * 7, -30, sign * 16, -43);
          oval(c, sign * 16, -43, 4, 4, "#ffefa2");
        }
      }
      oval(c, 0, -18, 23, 21, ink);
      oval(c, 0, -19, 20, 18, tint);
      oval(c, -6, -31, 8, 3, "#ffffff63");
      oval(c, 0, -18, 17, 10, ink);
      for (const sign of [-1, 1])
        stroke(
          m.wind > 0 ? "#ff7047" : "#fff0b9",
          4,
          sign * 6,
          -19,
          sign * 10,
          -21,
        );
      if (m.slot === 2) {
        for (let j = -1; j <= 1; j++)
          stroke("#ffd367", 6, 10 * j, -36, 12 * j, -43 + Math.abs(j) * 4);
        oval(c, 0, -37, 3, 4, "#bc406c");
      }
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
    person(c, f);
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
    const goal = hunting && f.target();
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
