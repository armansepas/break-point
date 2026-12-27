import type { Field } from "./field";
import { roles } from "../lib/heroes";
export function drawHero(c: CanvasRenderingContext2D, f: Field) {
  const { x, y } = f.hero,
    t = f.clock,
    role = f.role;
  const color = roles[role].color;
  const walk = f.walking ? Math.sin(f.stride) : 0;
  c.save();
  c.translate(Math.round(x), Math.round(y));
  if (f.skillGlow > 0 || f.longshot > 0) {
    const glow = Math.max(0, f.skillGlow) / 0.55;
    c.strokeStyle = color;
    c.lineWidth = 3;
    c.globalAlpha = 0.35 + glow * 0.5;
    c.beginPath();
    c.ellipse(
      0,
      -2,
      38 + (1 - glow) * 44,
      16 + (1 - glow) * 30,
      0,
      0,
      Math.PI * 2,
    );
    c.stroke();
    c.globalAlpha = 1;
  }
  c.scale(f.flip ? -1 : 1, 1);
  if (role <= 2) {
    // Retain the original traveler and give each profession its own equipment.
    c.strokeStyle = color;
    c.lineWidth = 4;
    c.beginPath();
    if (role === 0) {
      c.moveTo(-22, -45);
      c.lineTo(-8, -40);
      c.lineTo(-10, -25);
      c.lineTo(-22, -16);
      c.lineTo(-34, -25);
      c.lineTo(-36, -40);
      c.closePath();
      c.fillStyle = "#243646";
      c.fill();
    }
    if (role === 1) {
      c.arc(-22, -24 + walk * 3, 8, 0, Math.PI * 2);
      c.fillStyle = "#32866f";
      c.fill();
      c.moveTo(-22, -32);
      c.lineTo(-22, -39);
    }
    if (role === 2) {
      c.arc(19, -32, 23, -1.4, 1.4);
      c.closePath();
    }
    c.stroke();
    c.restore();
    return;
  }
  const dark = "#121629",
    shade = ["#205a95", "#9b3449", "#65478d", "#985830"][role - 3];
  const r = (x: number, y: number, w: number, h: number, fill: string) => {
    c.fillStyle = fill;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  c.fillStyle = "#07142866";
  c.beginPath();
  c.ellipse(0, 0, 26, 9, 0, 0, 2 * Math.PI);
  c.fill();
  c.translate(
    0,
    -Math.abs(walk) * 4 + (role === 5 ? -7 + Math.sin(t * 3) * 3 : 0),
  );
  for (const d of [-1, 1]) {
    r(d * 9 - 6, -19 + walk * 6 * d, 12, 19, dark);
    r(d * 9 - 3, -10 + walk * 6 * d, 9, 5, shade);
  }
  r(-18, -46, 36, 34, dark);
  r(-14, -42, 28, 26, shade);
  r(-20, -40, 40, 9, color);
  r(-14, -24, 28, 5, dark);
  r(-3, -25, 7, 7, "#ffe197");
  r(-18, -66, 36, 28, dark);
  r(-15, -64, 30, 22, shade);
  if (f.face !== 2) {
    r(-12, -58, 27, 14, dark);
    for (const k of [-7, 5]) r(k + (f.face === 1 ? 4 : 0), -54, 5, 6, color);
  }
  r(-11, -69, 22, 6, color);
  const arm = Math.sin(t * 3) * 2;
  if (role === 3) {
    for (let i = 0; i < 5; i++)
      r(-19 + i * 4, -69 - i * 4, 38 - i * 6, 5, shade);
    r(-23, -67, 46, 6, color);
    r(22, -54 + arm, 5, 54, "#d9dac8");
    for (let i = -3; i <= 3; i++)
      r(
        16 + Math.abs(i) * 2,
        -61 + i * 3 + arm,
        16 - 4 * Math.abs(i),
        3,
        color,
      );
  } else if (role === 4) {
    r(-23, -65, 47, 6, color);
    r(-31, -62 + walk * 4, 14, 5, shade);
    for (const d of [-1, 1]) {
      c.save();
      c.translate(20 * d, -29);
      c.rotate(d * (f.swing > 0 ? 1.5 : 0.62));
      r(-3, -29, 6, 28, "#fff3de");
      r(-9, -4, 18, 5, color);
      c.restore();
    }
  } else if (role === 5) {
    c.strokeStyle = color;
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(0, -77, 21, 6, 0, 0, Math.PI * 2);
    c.stroke();
    for (let i = 0; i < 3; i++) {
      const a = t * 2 + i * 2.094;
      r(31 * Math.cos(a) - 4, -34 + 14 * Math.sin(a), 8, 8, color);
    }
  } else {
    r(-21, -63, 42, 6, "#e4a057");
    r(-5, -74, 10, 13, color);
    r(22, -53, 6, 50, "#d8924f");
    r(8, -57 + arm, 35, 18, dark);
    r(11, -54 + arm, 29, 12, "#728399");
    r(22, -56 + arm, 6, 16, color);
  }
  c.restore();
}
