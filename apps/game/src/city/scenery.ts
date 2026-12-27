import { signals } from "./transit";
import { area, center, hash, index, stop, tile, type City } from "./engine";
import { lands } from "./atlas";
type C = CanvasRenderingContext2D;
function ellipse(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  angle = 0,
) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
  c.fill();
}
function shape(c: C, color: string, ...a: number[]) {
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]);
  c.closePath();
  c.fill();
}
function line(c: C, color: string, w: number, ...a: number[]) {
  c.strokeStyle = color;
  c.lineWidth = w;
  c.beginPath();
  for (let i = 0; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]);
  c.stroke();
}
const ink = "#19293b",
  gold = "#ffdd86";
function tree(c: C, x: number, y: number, s: number, id: number, n: number) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const leaf = lands[id][7],
    bloom = lands[id][8];
  ellipse(c, 10, 1, 32, 11, "#14213b42", -0.16);
  line(c, "#443537", 7, 0, 0, -1, -38);
  if (id === 3 || id === 10 || id === 8) {
    for (let k = -1; k <= 1; k++) {
      c.save();
      c.translate(13 * k, 0);
      c.rotate(k * 0.28);
      const h = k === 0 ? 73 : 42;
      shape(c, leaf, -12, 0, -13, -h + 18, 0, -h, 12, -h + 16, 10, -4);
      shape(c, bloom, -12, -h + 18, 0, -h, -2, -6);
      shape(c, "#ffffff66", 0, -h, 12, -h + 16, 1, -h + 25, -12, -h + 18);
      c.restore();
    }
  } else if (id === 6 || id === 1 || id === 2) {
    for (let j = 0; j < 4; j++) {
      const y = -12 - j * 16,
        r = 32 - 5 * j;
      shape(c, leaf, -r, y, 0, y - 37, r, y, 0, y + 6);
      shape(
        c,
        id === 6 ? "#ecfafa" : "#ffffff28",
        -r,
        y,
        0,
        y - 37,
        6,
        y - 20,
        -3,
        y - 10,
        -9,
        y - 12,
      );
    }
  } else {
    for (let j = 0; j < 8; j++) {
      const a = j * 2.4,
        xx = Math.sin(a) * 20,
        yy = -38 + Math.cos(a) * 12 - j * 3;
      ellipse(c, xx, yy, 22, 19, leaf);
      ellipse(
        c,
        xx - 3,
        yy - 6,
        20,
        14,
        j % 3 === 0 ? "#fff6b934" : "#9de69935",
      );
      if ((j + n) % 3 === 0) ellipse(c, xx - 7, yy - 8, 5, 4, bloom);
    }
  }
  c.restore();
}
function creek(x: number, id: number) {
  const distance = [490, 820, 610, 920, 396, 760, 540, 390, 650, 535, 810, 475][
    id
  ];
  return distance + Math.sin(x / 308 + id) * 112 + Math.cos(x / 113) * 25;
}
export function block(i: number, j: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = tile;
  const c = canvas.getContext("2d", { alpha: false })!,
    left = i * tile,
    top = j * tile;
  const id = index(left, top),
    p = center(id),
    land = lands[id];
  c.translate(-left, -top);
  const gradient = c.createLinearGradient(p.x - 4096, 0, p.x + 4096, 0);
  gradient.addColorStop(0, land[4]);
  gradient.addColorStop(0.5, land[5]);
  gradient.addColorStop(1, land[6]);
  c.fillStyle = gradient;
  c.fillRect(left, top, tile, tile);
  // Neighbour cells contribute past the canvas edge, keeping groves and banks continuous.
  for (let u = i - 1; u <= i + 1; u++)
    for (let v = j - 1; v <= j + 1; v++) {
      let seed = hash(u, v);
      const rnd = () =>
        (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
      for (let k = 0; k < 17; k++) {
        const x = (u + rnd()) * tile,
          y = (v + rnd()) * tile;
        if (
          x < left - 170 ||
          x > left + tile + 170 ||
          y < top - 100 ||
          y > top + tile + 100
        )
          continue;
        ellipse(
          c,
          x,
          y,
          50 + rnd() * 115,
          12 + rnd() * 66,
          k % 2 ? "#fff9ad0e" : "#1027400c",
          -0.24,
        );
      }
    }
  let seed = hash(i, j);
  const rnd = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  for (let k = 0; k < 420; k++) {
    const x = left + rnd() * tile,
      y = top + rnd() * tile;
    line(
      c,
      k % 3 ? "#19293b22" : "#ffffcf42",
      1.6,
      x - 3,
      y - 3,
      x,
      y,
      x + 2,
      y - 5,
    );
    if (k % 12 === 0) ellipse(c, x, y - 4, 2, 2, k % 24 ? land[8] : "#fff2ca");
  }
  const bend = (x: number) =>
    60 *
    Math.sin(((x - p.x) * Math.PI) / 1024) *
    Math.sin(((x - p.x) * Math.PI) / 4096);
  const path = (y: (x: number) => number, color: string, size: number) => {
    c.beginPath();
    c.lineWidth = size;
    c.strokeStyle = color;
    for (let x = left - 128; x <= left + tile + 128; x += 8) c.lineTo(x, y(x));
    c.stroke();
  };
  // A meandering river and stepping stones, crossed at each north/south track.
  for (let v = -3; v <= 3; v++) {
    const y = (x: number) => p.y + v * 1920 + creek(x, id);
    if (Math.abs(y(left + 192) - top - 192) > 460) continue;
    for (const [color, size] of [
      ["#29394642", 146],
      ["#e1c38b", 133],
      ["#b2eee1", 117],
      [id === 10 ? "#ea7044" : id === 6 ? "#d4eff8" : "#419ca5", 109],
      [id === 10 ? "#ac3e38" : id === 6 ? "#95d2ed" : "#24618a", 78],
    ] as const)
      path(y, color, size);
    for (let x = left; x < left + tile; x += 12) {
      const n = hash(x, v);
      line(
        c,
        "#acf8ef88",
        2,
        x,
        y(x) + (n % 89) - 44,
        x + 8,
        y(x) + (n % 89) - 45,
      );
    }
  }
  for (let k = -3; k <= 3; k++) {
    const y = (x: number) => p.y + 1920 * k + bend(x);
    if (Math.abs(y(left + 192) - top - 192) > 340) continue;
    for (const [tone, w] of [
      ["#f2d39732", 122],
      ["#ffedb840", 104],
      ["#e1c28f", 86],
      ["#ffe7ac66", 73],
    ] as const)
      path(y, tone, k === 0 ? w : w * 0.5);
    for (let x = left; x < left + tile; x += 12) {
      const z = y(x) + ((hash(x, k) % 59) - 29) * (k === 0 ? 1 : 0.5);
      ellipse(c, x, z, 4, 1.6, "#86654d35");
    }
  }
  for (let k = -3; k <= 3; k++) {
    const x = p.x + k * 2048;
    if (x < left - 60 || x > left + tile + 60) continue;
    const w = k === 0 ? 76 : 42;
    line(c, "#efcf99bb", w, x, top, x, top + tile);
    for (let n = -3; n <= 3; n++) {
      const bridge = p.y + n * 1920 + creek(x, id);
      if (Math.abs(bridge - top - 192) > 340) continue;
      line(c, ink, 83, x, bridge - 91, x, bridge + 91);
      for (let z = -88; z < 90; z += 11)
        line(
          c,
          z % 3 ? "#b8764a" : "#d99e62",
          10,
          x - 39,
          bridge + z,
          x + 39,
          bridge + z,
        );
      for (const side of [-36, 36])
        line(c, "#714638", 5, x + side, bridge - 96, x + side, bridge + 96);
    }
  }
  for (let v = j - 1; v <= j + 1; v++)
    for (let u = i - 1; u <= i + 1; u++) {
      seed = hash(u, v);
      const cx = (u + rnd()) * tile,
        cy = (v + rnd()) * tile;
      for (let n = 0; n < 8; n++) {
        const x = cx + rnd() * 170 - 85,
          y = cy + n * 17 - 50;
        if (
          x < left - 70 ||
          x > left + tile + 70 ||
          y < top - 30 ||
          y > top + tile + 145
        )
          continue;
        if (Math.abs(x - p.x - Math.round((x - p.x) / 2048) * 2048) < 85)
          continue;
        const dy = y - p.y;
        if (
          Math.abs(dy - bend(x) - Math.round(dy / 1920) * 1920) < 107 ||
          Math.abs(
            dy - creek(x, id) - Math.round((dy - creek(x, id)) / 1920) * 1920,
          ) < 95
        )
          continue;
        const hub = stop(id, area(x, y));
        if (Math.hypot(x - hub.x, y - hub.y) < 365) continue;
        tree(c, x, y, 0.62 + (hash(n, u + v) % 68) / 100, id, n);
      }
    }
  return canvas;
}
export function monument(c: C, id: number, section: number, t: number) {
  const p = stop(id, section),
    accent = lands[id][8],
    wall = lands[id][7];
  c.save();
  c.translate(p.x, p.y - 145);
  c.lineJoin = "round";
  c.lineCap = "round";
  ellipse(c, 20, 0, 154, 33, "#11253850");
  const box = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  for (const side of [-1, 1]) {
    tree(c, side * 184, 12, 1.25, id, 1);
    tree(c, side * 140, 36, 0.78, id, 2);
    line(c, ink, 5, side * 117, 7, side * 117, -64);
    ellipse(c, side * 117, -65, 10, 14, gold);
    ellipse(c, side * 117, -65, 21, 24, "#ffe88a33");
  }
  const tower = (x: number, w: number, h: number) => {
    box(x - w / 2, -h, w, h, ink);
    box(x - w / 2 + 4, 4 - h, w - 8, h - 8, wall);
    box(x - w / 2 + 4, 4 - h, w * 0.28, h - 8, "#ffffff20");
    for (let k = 15; k < h; k += 26)
      box(x - w / 2 + 8, -k, w - 16, 5, k % 3 ? accent : gold);
    shape(c, ink, x - w / 2 - 9, 3 - h, x, -h - 38, x + w / 2 + 9, 3 - h);
    shape(c, accent, x - w / 2 - 5, -h, x, -h - 33, x + w / 2 + 4, -h);
  };
  if (id === 3) {
    for (const x of [-82, 82]) tower(x, 42, 97);
    for (let k = 0; k < 4; k++) {
      const y = -k * 34 - 21;
      box(-66, y - 24, 132, 25, wall);
      ellipse(c, 0, y, 66, 17, ink);
      ellipse(c, 0, y - 4, 66, 17, accent);
      ellipse(c, 0, y - 10, 66, 17, wall);
      box(-44, y - 13, 6, 6, gold);
      box(-32, y - 13, 6, 6, gold);
    }
    ellipse(c, 0, -148, 66, 18, accent);
    ellipse(c, 0, -148, 58, 13, wall);
  } else if (id === 4 || id === 7) {
    for (let k = 0; k < 6; k++) {
      const x = (k % 3) * 64 - 94,
        y = -Math.floor(k / 3) * 36 - 35;
      box(x, y, 62, 34, ink);
      box(x + 2, y + 2, 58, 30, [accent, "#d46043", "#288b8a"][k % 3]);
      for (let b = 6; b < 59; b += 8) box(x + b, y + 3, 3, 27, "#16283b45");
    }
    if (id === 4) {
      for (const x of [-69, 0, 69]) {
        line(c, ink, 6, x, -70, x, -137);
        ellipse(c, x, -138, 9, 9, gold);
        for (let k = 0; k < 3; k++) {
          c.beginPath();
          c.strokeStyle = "#97ffecaa";
          c.lineWidth = 2;
          c.arc(x, -138, 10 + ((t * 18 + k * 12) % 36), 3.7, 5.7);
          c.stroke();
        }
      }
    } else {
      line(c, ink, 11, -65, -70, -65, -147, 95, -147);
      line(c, gold, 5, -65, -80, -65, -170, 70, -147);
      line(c, ink, 3, 62, -147, 62, -99);
      box(55, -99, 15, 9, accent);
    }
  } else if ([1, 5, 6, 8, 10].includes(id)) {
    tower(-72, 54, 77);
    tower(72, 54, 77);
    tower(0, 88, 134);
    ellipse(c, 0, -91, 36, 36, ink);
    ellipse(c, 0, -91, 30, 30, accent);
    for (let k = 0; k < 12; k++)
      ellipse(
        c,
        Math.cos((k * Math.PI) / 6) * 25,
        -91 + Math.sin((k * Math.PI) / 6) * 25,
        2,
        2,
        ink,
      );
    line(
      c,
      ink,
      4,
      -12,
      -100,
      0,
      -91,
      18 * Math.cos(t * 0.6),
      -91 + 18 * Math.sin(t * 0.6),
    );
  } else {
    box(-92, -88, 184, 88, "#8c4d38");
    box(-86, -83, 172, 78, "#ffe1ae");
    shape(c, ink, -113, -84, -71, -141, 71, -141, 113, -84);
    for (let k = 0; k < 10; k++) {
      const x = -108 + k * 21.6,
        y = -69;
      shape(
        c,
        k % 2 ? accent : "#fff1c4",
        x,
        y,
        x * 0.65,
        -136,
        (x + 21.6) * 0.65,
        -136,
        x + 21.6,
        y,
      );
      ellipse(c, x + 11, y, 11, 7, k % 2 ? accent : "#fff1c4");
    }
    for (const x of [-58, 58]) {
      box(x - 20, -52, 40, 36, ink);
      box(x - 16, -48, 32, 27, "#516578");
      box(x - 2, -49, 4, 29, gold);
    }
    box(-22, -54, 44, 54, ink);
    box(-16, -50, 32, 50, wall);
    ellipse(c, 9, -26, 3, 3, gold);
    for (let k = 0; k < 5; k++)
      ellipse(
        c,
        52 + Math.sin(k + t) * 7,
        -144 - ((t * 19 + k * 13) % 66),
        6 + k * 2,
        7 + k * 2,
        "#fff6db55",
      );
  }
  c.restore();
}
// Feet, knees, elbows, scarf and pack move independently through the stride.
export function person(c: C, f: City, mentor = false) {
  const p = mentor ? f.mentor : f.hero,
    t = f.clock;
  const walk = !mentor && Math.hypot(f.velocity.x, f.velocity.y) > 18;
  const step = walk ? Math.sin(f.stride) : 0,
    hop = walk ? Math.abs(Math.cos(f.stride)) * 3 : Math.sin(t * 3) * 1.1;
  const face = mentor ? 0 : f.face,
    back = Math.sin(face) < -0.55;
  const coat = mentor ? lands[f.zone][8] : "#eb6440",
    skin = ["#cc8057", "#ffbe8a", "#985539", "#df9d70"][
      mentor ? f.zone % 4 : 1
    ];
  c.save();
  c.translate(p.x, p.y);
  c.scale(Math.cos(face) < 0 ? -1.23 : 1.23, 1.23);
  c.lineCap = "round";
  c.lineJoin = "round";
  ellipse(c, 0, 0, 18, 6, "#0b1b32a1");
  c.translate(0, -hop);
  const limb = (color: string, w: number, ...pts: number[]) => {
    line(c, ink, w + 3, ...pts);
    line(c, color, w, ...pts);
  };
  for (const k of [-1, 1]) {
    const x = k * (4 + step * 8),
      y = -3 - Math.max(0, k * step) * 5;
    limb("#384a64", 6, 3 * k, -22, 4 * k + 4 + step * 5 * k, -12, x, y);
    limb("#794738", 5, x, y, x + 4, y);
  }
  c.rotate(walk ? 0.11 : 0);
  shape(c, ink, -11, -39, 7, -39, 13, -18, -12, -18);
  shape(c, coat, -9, -38, 6, -37, 10, -21, -10, -21);
  line(c, "#763b30", 4, -9, -24, 9, -24);
  line(c, gold, 3, 3, -24, 6, -24);
  if (!mentor) {
    shape(
      c,
      "#b6353d",
      -3,
      -40,
      -22,
      -43 + step * 3,
      -35,
      -37 + Math.sin(t * 8) * 4,
      -21,
      -37,
      -8,
      -33,
    );
    limb("#276777", 10, -12, -36, -12, -26);
    line(c, "#76c9b5", 3, -16, -34, -9, -34);
  }
  for (const k of [-1, 1]) {
    const x = k * (10 - step * 8);
    limb(coat, 6, 7 * k, -36, 12 * k - step * 4 * k, -30, x, -25);
    ellipse(c, x, -24, 4, 4, skin);
  }
  limb(gold, 4, -8, -38, 9, -38);
  ellipse(c, 0, -50, 13, 14, ink);
  ellipse(c, 1, -49, 11, 11, back ? ink : skin);
  ellipse(c, -2, -56, 12, 8, mentor ? "#51404a" : "#522d2b");
  if (mentor) {
    const style = f.zone % 6;
    if (style === 0) {
      ellipse(c, 0, -58, 18, 4, "#75462e");
      ellipse(c, 0, -61, 13, 5, gold);
    } else if (style === 1) {
      ellipse(c, 0, -58, 13, 7, "#db8640");
      line(c, gold, 4, -13, -56, 14, -56);
      line(c, ink, 4, -11, -48, -11, -39, 1, -41);
    } else if (style === 2) {
      for (const x of [-9, 0, 9]) ellipse(c, x, -63, 8, 9, "#fff3da");
      line(c, "#f2dabc", 5, -11, -56, 11, -56);
    } else if (style === 3) {
      ellipse(c, 0, -59, 12, 6, "#d1ced2");
      shape(c, "#cbced5", -10, -46, 1, -40, 10, -45, 3, -34);
      for (const x of [0, 8]) ellipse(c, x, -49, 4, 4, "#446581");
    } else if (style === 4) {
      ellipse(c, -8, -65, 8, 8, "#392635");
      line(c, "#e96d49", 3, -10, -58, 10, -58);
      limb("#38435e", 6, -11, -48, -11, -44);
    } else {
      ellipse(c, 0, -59, 13, 8, "#96354b");
      line(c, "#f69d6c", 4, -11, -55, 11, -55);
      ellipse(c, 0, -68, 4, 4, gold);
    }
  } else {
    ellipse(c, -1, -59, 13, 7, "#164958");
    line(c, "#5dc8b0", 4, -11, -56, 15, -56);
  }
  if (!back) {
    const look = Math.round(Math.abs(Math.cos(face)) * 4);
    for (const k of [-1, 1]) {
      ellipse(c, look + 4 * k, -49, 1.6, 2.3, ink);
      ellipse(c, look + 4 * k, -50, 0.6, 0.7, "white");
    }
    line(c, "#9a5035", 1.2, look - 1, -44, look + 2, -44);
  }
  if (!mentor && f.swing > 0) {
    limb("#cbeaf3", 4, 9, -22, 24, -46);
    line(c, gold, 4, 10, -31, 19, -25);
  }
  c.restore();
}
export function landscape(
  c: C,
  f: City,
  left: number,
  top: number,
  w: number,
  h: number,
) {
  const id = f.zone,
    p = center(id),
    t = f.clock;
  for (let k = 0; k < 3; k++) {
    const a = stop(id, k);
    if (Math.abs(a.x - f.hero.x) > w || Math.abs(a.y - f.hero.y) > h) continue;
    if (k === 1) monument(c, id, k, t);
  }
  // A line of moving tickets shows which way the receipt travels.
  const vertical = id === 3 || id === 7;
  const dir = id >= 4 && id <= 6 ? -1 : 1;
  for (let n = 0; n < 6; n++) {
    const offset = dir * (((t * 120 + n * 320 + 7680) % 1920) - 960);
    const x = vertical ? p.x : f.hero.x - (f.hero.x % 320) + offset;
    const y = vertical
      ? f.hero.y - (f.hero.y % 320) + offset
      : p.y +
        60 *
          Math.sin(((x - p.x) * Math.PI) / 1024) *
          Math.sin(((x - p.x) * Math.PI) / 4096);
    if (Math.abs(f.hero.y - y) > h || Math.abs(f.hero.x - x) > w) continue;
    ellipse(c, x, y + 8, 11, 4, "#19334755");
    const v = y + Math.sin(n + t * 4) * 3;
    shape(c, ink, x - 10, v - 6, x + 10, v - 6, x + 10, v + 7, x - 10, v + 7);
    shape(c, gold, x - 9, v - 5, x + 9, v - 5, x + 9, v + 6, x - 9, v + 6);
    line(c, "#a26939", 1.5, x - 9, v - 5, x, v + 1, x + 9, v - 5);
  }
  for (let n = 0; n < 6; n++) {
    const x = left + ((n * 157 + t * 34 + left * 0.2) % (w + 260)) - 130,
      y = top + ((n * 243 + top * 0.35) % (h + 180)) - 90;
    ellipse(c, x, y, 121, 43, "#1524420c", -0.23);
    ellipse(c, x + 50, y - 40, 79, 34, "#1524420b", -0.23);
  }
  frontier(c, f, left, top, w, h);
  if ([4, 7].includes(id)) {
    // Barges carry batches of records between the signal masts.
    const x = p.x + ((t * 56 + 6144) % 12288) - 6144;
    const y = p.y + creek(x, id);
    if (
      Math.abs(x - f.hero.x) < w &&
      Math.abs(y - f.hero.y) < h &&
      Math.abs(x - p.x - Math.round((x - p.x) / 2048) * 2048) > 93
    ) {
      c.save();
      c.translate(x, y);
      c.rotate(Math.atan2(creek(x + 12, id) - creek(x - 12, id), 24));
      for (let k = 0; k < 4; k++)
        line(
          c,
          "#efffff99",
          2,
          -42,
          -7 + k * 5,
          -68 - Math.sin(t * 5 + k) * 8,
          -12 + k * 8,
        );
      shape(c, ink, -52, -19, 28, -19, 55, 0, 28, 19, -52, 19);
      for (let k = 0; k < 4; k++) {
        c.fillStyle = [gold, "#e07544", "#459387", "#fff2c7"][k];
        c.fillRect(-46 + k * 20, -14, 17, 28);
      }
      c.restore();
    }
  }
  person(c, f, true);
}

function mill(c: C, x: number, y: number, t: number, accent: string) {
  c.save();
  c.translate(x, y);
  ellipse(c, 20, 1, 59, 16, "#16304850");
  shape(c, ink, -49, 0, -31, -114, 31, -114, 49, 0);
  shape(c, "#eed8ae", -43, -5, -26, -105, 26, -105, 43, -5);
  shape(c, "#b49273", 8, -5, 12, -105, 26, -105, 43, -5);
  shape(c, ink, -46, -107, 0, -165, 46, -107);
  shape(c, accent, -38, -111, 0, -157, 38, -111);
  line(c, ink, 16, 0, -6, 0, -30);
  c.translate(0, -102);
  c.rotate(t * 0.52);
  for (let k = 0; k < 4; k++) {
    c.rotate(Math.PI / 2);
    line(c, ink, 6, 0, 0, 0, -106);
    shape(c, "#fff2d9", 3, -28, 20, -32, 25, -105, 3, -105);
    for (let j = 0; j < 5; j++)
      line(c, "#956b4f", 2, 2, -37 - 16 * j, 21, -37 - 16 * j);
  }
  ellipse(c, 0, 0, 13, 13, ink);
  ellipse(c, 0, 0, 8, 8, gold);
  c.restore();
}
function satellite(c: C, x: number, y: number, t: number, id: number) {
  c.save();
  c.translate(x, y);
  const accent = lands[id][8];
  ellipse(c, 24, 0, 72, 14, "#12234255");
  shape(c, ink, -43, 0, -6, -108, 6, -108, 43, 0);
  shape(c, accent, -29, -4, 0, -86, 29, -4);
  c.translate(0, -88);
  c.rotate(-0.46 + Math.sin(t * 0.56) * 0.26);
  c.fillStyle = ink;
  c.beginPath();
  c.arc(0, -8, 66, 0, Math.PI);
  c.fill();
  ellipse(c, 0, -8, 66, 18, "#b4ded8");
  ellipse(c, 0, -8, 60, 13, "#356481");
  line(c, ink, 5, 0, -6, 0, -64);
  ellipse(c, 0, -64, 9, 9, gold);
  for (let j = 0; j < 3; j++) {
    c.strokeStyle = accent;
    c.lineWidth = 3;
    c.beginPath();
    c.arc(0, -64, 13 + ((j * 15 + t * 25) % 45), 3.84, 5.58);
    c.stroke();
  }
  c.restore();
}
function frontier(
  c: C,
  f: City,
  left: number,
  top: number,
  w: number,
  h: number,
) {
  const t = f.clock,
    id = f.zone,
    p = center(id),
    accent = lands[id][8];
  for (const side of [-1, 1]) {
    const x = p.x + side * 4096,
      y = p.y;
    if (Math.abs(x - f.hero.x) < w && Math.abs(y - f.hero.y) < h) {
      if ([0, 2, 9, 11].includes(id)) mill(c, x, y - 152, t, accent);
      else if (id === 3) {
        // Each column is a separate shard of the vault.
        for (let n = -1; n <= 1; n++) {
          const ax = x + n * 115,
            ay = y - 143 + Math.abs(n) * 23;
          for (let k = 0; k < 5 - Math.abs(n) * 2; k++) {
            const by = ay - k * 29;
            ellipse(c, ax, by, 55, 14, ink);
            c.fillStyle = "#253752";
            c.fillRect(ax - 55, by - 24, 110, 24);
            ellipse(c, ax, by - 23, 55, 14, accent);
            ellipse(c, ax, by - 23, 50, 10, "#346887");
            for (let r = 0; r < 4; r++)
              ellipse(
                c,
                ax - 32 + r * 12,
                by - 5,
                3,
                3,
                Math.floor(t * 3 + k) % 4 === r ? gold : accent,
              );
          }
        }
      } else satellite(c, x, y - 151, t, id);
      for (let j = 0; j < 3; j++)
        tree(
          c,
          x + side * (144 + j * 41),
          y - 140 + j * 20,
          1.4 - j * 0.18,
          id,
          j,
        );
    }
  }
  // Data moves past field signs in both directions, including the stretches between hubs.
  const stream = signals[id];
  for (let k = -5; k <= 5; k++) {
    const x = p.x + k * 1024;
    const y = p.y + 138;
    if (
      x < left - 180 ||
      x > left + w + 180 ||
      y < top - 30 ||
      y > top + h + 115
    )
      continue;
    const text = stream[(k + 5) % stream.length];
    c.font = "bold 15px monospace";
    c.textAlign = "center";
    const a = c.measureText(text).width / 2 + 16;
    ellipse(c, x + 5, y, 40, 7, "#22354444");
    line(c, ink, 7, x, y, x, y - 61);
    c.fillStyle = "#102137";
    c.fillRect(x - a, y - 65, 2 * a, 34);
    c.fillStyle = accent;
    c.fillRect(x - a, y - 65, 2 * a, 3);
    c.fillStyle = "#ffefbf";
    c.fillText(text, x, y - 42);
  }
  // Snow on the server ridge, embers above recovery, petals over the fruit trees.
  if ([6, 9, 10, 11].includes(id))
    for (let k = 0; k < 64; k++) {
      const x = left + ((k * 149 + left * 0.28 + Math.sin(t + k) * 26 + w) % w);
      const y =
        top +
        ((k * 47 +
          top * 0.18 +
          h +
          (((id === 10 ? -1 : 1) * t * (18 + (k % 31))) % h)) %
          h);
      ellipse(
        c,
        x,
        y,
        2 + (k % 4),
        2,
        id === 6 ? "#fffefaac" : accent,
        Math.cos(k + t),
      );
    }
  const dy = f.hero.y - p.y;
  const river =
    p.y +
    Math.round((dy - creek(f.hero.x, id)) / 1920) * 1920 +
    creek(f.hero.x, id);
  const road =
    Math.abs(f.hero.x - p.x - Math.round((f.hero.x - p.x) / 2048) * 2048) < 42;
  if (Math.abs(f.hero.y - river) < 60 && !road) {
    for (let k = 0; k < 3; k++) {
      const phase = (t * 1.8 + k / 3) % 1;
      c.strokeStyle = "rgba(209,255,255," + (1 - phase) + ")";
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(
        f.hero.x,
        f.hero.y,
        12 + phase * 28,
        4 + phase * 10,
        0,
        0,
        Math.PI * 2,
      );
      c.stroke();
    }
  }
}
