import { drawHero } from "./heroArt";
import { bounds, clamp, distance, type Field } from "./field";
export function draw(
  canvas: HTMLCanvasElement,
  field: Field,
  land: HTMLImageElement,
  sprites: HTMLImageElement,
  beasts: HTMLImageElement,
) {
  const ctx = canvas.getContext("2d")!;
  const width = canvas.clientWidth,
    height = canvas.clientHeight;
  if (!width || !height) return;
  const scale =
    width < 620
      ? Math.max(width / 550, height / 780)
      : Math.max(width / 970, height / 730);
  const w = width / scale,
    h = height / scale,
    dpr = Math.min(2, window.devicePixelRatio);
  if (
    canvas.width !== Math.round(width * dpr) ||
    canvas.height !== Math.round(height * dpr)
  ) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
  const hero = field.hero,
    t = field.clock;
  const ox = clamp(field.camera.x - w / 2, 0, bounds.w - w),
    oy = clamp(field.camera.y - h / 2, 0, bounds.h - h);
  ctx.translate(-ox, -oy);
  const col = field.stage % 3,
    row = Math.floor(field.stage / 3);
  ctx.save();
  if (field.patrol) {
    ctx.translate(bounds.w, 0);
    ctx.scale(-1, 1);
  }
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    land,
    col * 512 + 5,
    row * 256 + 4,
    502,
    248,
    0,
    0,
    bounds.w,
    bounds.h,
  );
  ctx.restore();
  function circle(x: number, y: number, r: number, color: string) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fill();
  }
  if (field.patrol) {
    ctx.fillStyle = "#2d175b3d";
    ctx.fillRect(0, 0, bounds.w, bounds.h);
  }
  const snow =
    (field.biome === "forge" && field.stage >= 9) ||
    (field.biome === "forest" && field.stage === 8);
  const fire =
    (field.biome === "forge" && field.stage < 8) ||
    (field.biome === "forest" && field.stage === 6);
  const rain =
    field.biome === "temple" && [1, 5, 8, 9, 10].includes(field.stage);
  for (let i = 0; i < 64; i++) {
    const x = ox + ((i * 191 + 12 * Math.sin(t + i) + w) % w);
    const y = oy + ((i * 89 + t * (rain ? 280 : 22 + (i % 7) * 4)) % h);
    if (rain) {
      ctx.fillStyle = "#b4e6ff77";
      ctx.fillRect(x, y, 1.4, 14);
    } else if (snow) circle(x, y, 1.5 + (i % 3), "#fcffffce");
    else if (fire) circle(x, oy + h - (y - oy), 1 + (i % 3), "#ffb657c9");
    else circle(x, y, 1.4 + Math.sin(i + t), "#fff6b89d");
  }
  for (const patch of field.terrain) {
    if (patch.spent) continue;
    const { kind, x, y, r } = patch;
    const color = {
      spring: "#64ffa7",
      ward: "#66dcff",
      spark: "#ffdd55",
      steam: "#ff8151",
      briar: "#a4c65c",
      frost: "#91faff",
    }[kind];
    circle(x, y, r + 3, "#11263966");
    circle(x, y, r, color + "50");
    if (kind === "steam" && patch.time < 1)
      circle(x, y, r * (1 - patch.time), "#ff5626b0");
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    for (let n = 0; n < 12; n++) {
      const a = (n * Math.PI) / 6 + t * 0.36;
      circle(x + Math.cos(a) * (r - 8), y + Math.sin(a) * (r - 8), 2.6, color);
    }
    const gy = y + Math.sin(t * 3) * 3;
    circle(x, gy, 21, "#142039dd");
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText(
      {
        spring: "+",
        ward: "◇",
        spark: "ϟ",
        steam: "♨",
        briar: "✸",
        frost: "❄",
      }[kind],
      x,
      gy + 9,
    );
  }
  function bar(x: number, y: number, width: number, fill: number) {
    ctx.fillStyle = "#1a111bdd";
    ctx.fillRect(x - width / 2 - 2, y - 2, width + 4, 9);
    ctx.fillStyle = "#fb7060";
    ctx.fillRect(x - width / 2, y, width * fill, 5);
  }
  function actor(
    x: number,
    y: number,
    frame: number,
    size: number,
    flip: boolean,
    bob: number,
    hit: boolean,
    frame2 = -1,
  ) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(flip ? -1 : 1, 1);
    ctx.fillStyle = "#12162566";
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.34, size * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
    const sx = [0, 256, 512, 0, 256, 498][frame],
      sy = frame < 3 ? 0 : 264;
    ctx.imageSmoothingEnabled = false;
    if (hit) ctx.filter = "brightness(1.8)";
    if (frame2 >= 0) {
      const row = Math.floor(frame2 / 4),
        col = frame2 % 4;
      const cuts = [
        [0, 320, 618, 932, 1254],
        [0, 315, 601, 923, 1254],
        [0, 310, 619, 932, 1254],
        [0, 295, 600, 921, 1254],
      ][row];
      const rows = [0, 302, 606, 899, 1254];
      ctx.drawImage(
        beasts,
        cuts[col],
        rows[row],
        cuts[col + 1] - cuts[col],
        rows[row + 1] - rows[row],
        -size / 2,
        -size + 6 + bob,
        size,
        size,
      );
    } else
      ctx.drawImage(
        sprites,
        sx,
        sy,
        frame === 4 ? 240 : frame === 5 ? 270 : 256,
        frame < 3 ? 256 : 248,
        -size / 2,
        -size + 6 + bob,
        size,
        size,
      );
    ctx.restore();
  }
  for (const p of field.hazards) {
    circle(p.x, p.y, 86, "#fb574755");
    circle(p.x, p.y, 86 * (1 - p.time), "#fc764999");
    ctx.beginPath();
    ctx.arc(p.x, p.y, 86, 0, Math.PI * 2);
    ctx.strokeStyle = "#ffcc77";
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  for (const p of field.fruit) {
    const y = p.y + 4 * Math.sin(t * 3);
    circle(p.x, p.y + 8, 11, "#17162645");
    circle(p.x, y, 13, "#ffef9d75");
    circle(p.x, y, 9, "#b61732");
    circle(p.x - 3, y - 3, 3, "#ffaaa1");
    circle(p.x + 4, y - 9, 5, "#83d954");
  }
  for (const m of field.actors) {
    if (m.dead) continue;
    const size = m.captain >= 0 ? 71 : m.boss ? 154 : m.index === 2 ? 110 : 88;
    const region = ["forest", "temple", "forge"].indexOf(field.biome);
    const frame =
      m.captain >= 0
        ? m.frame
        : m.boss
          ? [
              [5, -1, 12, 15],
              [10, 15, 11, 13],
              [1, -1, 14, 6],
            ][region][Math.floor(field.stage / 3)]
          : field.stage === 0
            ? -1
            : m.index === 2
              ? 8 + ((field.stage + region) % 4)
              : (field.stage * 3 + region * 4 + m.index * 5) % 8;
    if (m.wind > 0) {
      if (m.kind >= 0 || m.ranged) {
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.aim.x, m.aim.y);
        ctx.strokeStyle = "#ffe7a1";
        ctx.lineWidth = 3;
        ctx.stroke();
        circle(m.aim.x, m.aim.y, m.kind === 0 ? 58 : 28, "#ff553077");
      }
      const radius = m.ranged || m.kind === 0 ? 50 : 95;
      circle(m.x, m.y, radius, "#e72e283f");
      ctx.strokeStyle = "#ffb55d";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(
        m.x,
        m.y,
        radius,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * (1 - m.wind / field.windup),
      );
      ctx.stroke();
    }
    actor(
      m.x,
      m.y,
      3 + m.index,
      size,
      m.x < hero.x,
      Math.sin(t * 5 + m.index) * 4,
      m.flash > 0,
      frame,
    );
    if (m.stun > 0) circle(m.x, m.y - size, 7, "#82efff");
    bar(m.x, m.y - size - 13, size * 0.74, m.hp / m.max);
    const color = ["#ffd66e", "#80f2ff", "#ffa6e3"][
      m.captain < 0 ? m.index : m.captain
    ];
    circle(
      m.x - size * 0.37 - 8,
      m.y - size - 11,
      m.captain < 0 ? 9 : 6,
      "#131729",
    );
    circle(
      m.x - size * 0.37 - 8,
      m.y - size - 11,
      m.captain < 0 ? 6 : 3.5,
      color,
    );
    if (m.captain < 0) {
      ctx.fillStyle = "#101929de";
      ctx.fillRect(m.x - 32, m.y - size - 41, 64, 20);
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.font = "bold 13px sans-serif";
      ctx.fillText(
        m.boss ? "BOSS" : "SEAL " + (m.index + 1),
        m.x,
        m.y - size - 26,
      );
    }
  }
  if (field.ward > 0) {
    circle(hero.x, hero.y - 37, 62, "#28bfc660");
    ctx.beginPath();
    ctx.arc(hero.x, hero.y - 37, 62, 0, Math.PI * 2);
    ctx.strokeStyle = "#9ffff1";
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  if (field.shield > 0 || field.dash > 0) {
    circle(hero.x, hero.y - 37, 49, "#caf8ff55");
  }
  if (field.role < 3)
    actor(
      hero.x,
      hero.y,
      field.face,
      88,
      field.flip,
      field.walking
        ? -Math.abs(Math.sin(field.stride)) * 5
        : Math.sin(t * 3) * 2,
      false,
    );
  drawHero(ctx, field);
  if (field.swing > 0) {
    ctx.lineCap = "round";
    ctx.beginPath();
    const tip = field.angle + 1.35 - (2.7 * field.swing) / 0.22;
    ctx.arc(hero.x, hero.y - 33, field.reach - 28, tip - 1.1, tip + 0.35);
    ctx.strokeStyle = field.power ? "#68eaff" : "#ffe198";
    ctx.lineWidth = 11;
    ctx.stroke();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  for (const o of field.orbs) {
    circle(o.x, o.y - 28, 18, "#ff471988");
    circle(o.x, o.y - 28, 10, "#ffb43b");
    circle(o.x, o.y - 28, 5, "#fff");
  }
  for (const s of field.sparks) circle(s.x, s.y - 30, s.life * 11, s.color);
  // A compass marker follows the nearest off-screen target.
  const target = field.actors
    .filter((m) => !m.dead)
    .sort((a, b) => distance(a, hero) - distance(b, hero))[0];
  if (
    target &&
    (target.x < ox + 22 ||
      target.x > ox + w - 22 ||
      target.y < oy + 80 ||
      target.y > oy + h - 22)
  ) {
    const x = clamp(target.x, ox + 32, ox + w - 32),
      y = clamp(target.y - 40, oy + 110, oy + h - 100);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(target.y - hero.y, target.x - hero.x));
    circle(0, 0, 19, "#111521aa");
    ctx.fillStyle = "#ffdc8b";
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-7, 9);
    ctx.lineTo(-7, -9);
    ctx.fill();
    ctx.restore();
  }
  // Live minimap, anchored to the viewport.
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const mw = width < 620 ? 88 : 130,
    mh = (mw * 2) / 3;
  ctx.translate(width - mw - 15, 14);
  ctx.fillStyle = "#081121ba";
  ctx.beginPath();
  ctx.roundRect(0, 0, mw, mh, 7);
  ctx.fill();
  for (const m of field.actors)
    if (!m.dead)
      circle(
        (m.x / 1536) * mw,
        (m.y / 1024) * mh,
        m.captain < 0 ? 4 : 2,
        m.captain < 0 ? "#ff8068" : "#bdb3ff",
      );
  circle((hero.x / 1536) * mw, (hero.y / 1024) * mh, 4, "#fff4aa");
}
