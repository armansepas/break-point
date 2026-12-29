// Baku Psychoscript. Run from apps/game in a fresh session.
// Model space is Blender Z up, forward +Y. Bake to a compact Y-up palette mesh.
const iron = "44494b",
  brass = "bc8953",
  linen = "d8c7a7",
  light = "ffe5a7",
  red = "db5038",
  blue = "49706a";
const library = {};
let mesh;
function model(name) {
  mesh = library[name] = { points: [], faces: [] };
}
function part(color, x, y, z, w, d, h, n = 8, taper = 1, angle = 0) {
  if (n === -1)
    bpy.ops.mesh.primitive_uv_sphere_add({ segments: 16, ring_count: 10 });
  else if (!n) bpy.ops.mesh.primitive_cube_add({ size: 2 });
  else
    bpy.ops.mesh.primitive_cone_add({
      vertices: n < 7 ? n : n * 2,
      radius1: 1,
      radius2: taper,
      depth: 2,
    });
  const obj = C.object;
  obj.location = [x, y, z];
  obj.scale = [w / 2, d / 2, h / 2];
  obj.rotation_euler = [0, angle, 0];
  let mat = D.materials.get(color);
  if (!mat) {
    mat = D.materials.new(color);
    mat.diffuse_color = [
      ...color.match(/../g).map((s) => (parseInt(s, 16) / 255) ** 2.2),
      1,
    ];
  }
  obj.data.materials.append(mat);
  const base = mesh.points.length / 3;
  for (const v of obj.data.vertices) {
    const [u, b, c] = v.co,
      a = (u * w) / 2,
      k = (c * h) / 2;
    mesh.points.push(
      ...[
        x + a * Math.cos(angle) + k * Math.sin(angle),
        z + k * Math.cos(angle) - a * Math.sin(angle),
        -y - (b * d) / 2,
      ].map((t) => +t.toFixed(3)),
    );
  }
  for (const p of obj.data.polygons) {
    const ids = [...p.vertices].map((i) => base + i);
    for (let i = 2; i < ids.length; i++)
      mesh.faces.push([color, ids[0], ids[i - 1], ids[i]]);
  }
}
// Oilskin coat, diving hood, leather field pack and layered shoulder guards.
const leather = "795238",
  boots = "342d28",
  seam = "a87a50";
model("courier");
part(red, 0, 0, 0.9, 0.61, 0.41, 0.54, 10, 0.74);
part(red, 0, 0, 1.26, 0.48, 0.355, 0.42, 10, 1.19);
part(leather, 0, 0, 1.04, 0.53, 0.41, 0.075, 10);
part(boots, 0, 0, 1.54, 0.35, 0.32, 0.19, 10);
part(leather, 0, -0.01, 1.723, 0.345, 0.39, 0.412, -1);
part(red, 0, -0.078, 1.71, 0.37, 0.328, 0.44, -1);
part(iron, 0, 0.135, 1.7, 0.283, 0.15, 0.27, -1);
part(boots, 0, 0, 1.505, 0.496, 0.453, 0.105, 10, 1.04);
part(linen, 0, 0, 1.548, 0.45, 0.427, 0.062, 10, 1.04);
part(leather, 0, -0.231, 1.233, 0.422, 0.215, 0.485, 8, 0.95);
part(boots, 0, -0.248, 1.38, 0.434, 0.235, 0.106, 8);
part(seam, 0, -0.25, 1.432, 0.43, 0.24, 0.036, 8);
part(leather, 0, -0.348, 1.185, 0.307, 0.087, 0.214, 0);
part(boots, 0, -0.363, 1.254, 0.316, 0.07, 0.051, 0);
part(brass, 0, -0.404, 1.218, 0.049, 0.018, 0.052, 0);
for (const s of [-1, 1]) {
  part(boots, s * 0.121, 0, 0.64, 0.204, 0.237, 0.54, 9, 0.95, s * 0.041);
  part(leather, s * 0.136, 0, 0.293, 0.156, 0.195, 0.463, 9, 1.27);
  part(boots, s * 0.137, 0.046, 0.105, 0.177, 0.322, 0.194, -1);
  part(boots, s * 0.135, 0.037, 0.044, 0.19, 0.317, 0.072, 8);
  part(seam, s * 0.136, 0, 0.466, 0.196, 0.233, 0.049, 9);
  part(red, s * 0.302, 0.003, 1.252, 0.174, 0.215, 0.43, 9, 1.17, -s * 0.11);
  part(leather, s * 0.29, 0, 1.42, 0.236, 0.294, 0.189, -1);
  part(boots, s * 0.332, 0.046, 0.963, 0.161, 0.188, 0.3, 9, 1.1);
  part(leather, s * 0.333, 0.044, 1.057, 0.19, 0.21, 0.071, 8);
  part(boots, s * 0.337, 0.072, 0.806, 0.135, 0.183, 0.209, -1);
  part(seam, s * 0.17, -0.34, 1.23, 0.042, 0.039, 0.46, 0);
  part(brass, s * 0.17, -0.364, 1.323, 0.06, 0.02, 0.052, 0);
  part(brass, s * 0.074, 0.202, 1.739, 0.094, 0.03, 0.095, -1);
  part(iron, s * 0.074, 0.218, 1.739, 0.072, 0.024, 0.073, -1);
  part(leather, s * 0.226, -0.04, 0.981, 0.137, 0.245, 0.22, 0);
}
model("moth");
part(iron, 0, 0, 0, 0.9, 0.98, 0.55, 8, 0.63);
part(light, 0, 0.45, 0, 0.42, 0.15, 0.24);
for (const s of [-1, 1]) {
  part(brass, s * 0.56, 0, 0.16, 0.34, 0.91, 0.9, 5, 0.52, s * 0.87);
  part(light, s * 0.92, 0, 0.43, 0.24, 0.6, 0.12);
  part(blue, s * 0.48, 0, -0.19, 0.22, 0.55, 0.63, 5, 0.75, -s * 0.77);
}
model("beacon");
// Tapered cast iron watchtower with bolted ribs, gallery, lantern and copper finial.
for (const [z, w, h, c, t] of [
  [0.32, 5.2, 0.64, iron, 0.9],
  [0.74, 4.7, 0.18, brass, 1],
  [2.86, 4.43, 4.2, blue, 0.69],
  [5.06, 3.52, 0.25, iron, 1.29],
  [5.28, 4.76, 0.18, brass, 1],
  [5.63, 3.08, 0.56, iron, 1],
  [6.57, 2.85, 1.42, light, 1],
  [7.34, 3.63, 0.19, iron, 1],
  [7.97, 4.15, 1.14, blue, 0.24],
  [8.67, 0.814, 0.38, brass, 0.34],
  [9.48, 0.186, 1.4, iron, 0.2],
])
  part(c, 0, 0, z, w, w, h, 16, t);
for (let i = 0; i < 16; i++) {
  const a = (i * Math.PI) / 8,
    x = Math.cos(a),
    y = Math.sin(a);
  part(iron, 1.449 * x, 1.449 * y, 6.58, 0.107, 0.107, 1.47, 4);
  part(iron, 2.27 * x, 2.27 * y, 5.856, 0.063, 0.063, 1.06, 4);
  for (const h of [5.85, 6.35]) {
    const begin = mesh.points.length;
    part(iron, 0, 2.27 * Math.cos(Math.PI / 16), h, 0.916, 0.063, 0.068, 0);
    const theta = a - Math.PI / 2 + Math.PI / 16;
    for (let k = begin; k < mesh.points.length; k += 3) {
      const u = mesh.points[k],
        v = -mesh.points[k + 2];
      mesh.points[k] = +(u * Math.cos(theta) - v * Math.sin(theta)).toFixed(3);
      mesh.points[k + 2] = -(u * Math.sin(theta) + v * Math.cos(theta)).toFixed(
        3,
      );
    }
  }
}
for (let j = 0; j < 4; j++) {
  const w = 4.45 - j * 0.344;
  part(iron, 0, 0, 1.03 + j * 1.05, w, w, 0.108, 16);
  part(brass, 0, 0, 1.1 + j * 1.05, w, w, 0.035, 16);
}
part(boots, 0, -2.04, 1.72, 1.38, 0.35, 2.68, 0);
part(leather, 0, -2.234, 1.7, 1.19, 0.055, 2.4, 0);
for (let j = -3; j <= 3; j++)
  part(boots, j * 0.16, -2.27, 1.7, 0.014, 0.02, 2.39, 0);
for (const j of [0.86, 2.47]) part(iron, 0, -2.292, j, 1.21, 0.063, 0.12, 0);
part(brass, 0.39, -2.357, 1.54, 0.129, 0.108, 0.129, -1);
model("skiff");
part(iron, 0, 0, 0.35, 1.6, 4.7, 0.88, 8, 1.55);
part(brass, 0, 0, 0.84, 2.55, 7.4, 0.13);
part(iron, 0, 1, 2.9, 0.13, 0.13, 4.2);
part(linen, 0, 1, 3.23, 3.7, 0.21, 3.2, 4, 0.13);
part(red, 0, 1, 5.1, 1.7, 0.15, 0.36, 0);
model("engine");
part(iron, 0, 0, 0.6, 3, 6, 1, 0);
part(blue, 0, 0.8, 1.54, 2.6, 3.9, 1.6, 0);
part(brass, 0, 1.86, 2.81, 0.61, 0.61, 1.2, 8, 1.65);
part(red, 0, -1.7, 2, 2.8, 2.4, 2.3, 0);
part(linen, 0, -1.7, 2.53, 2.85, 2.45, 0.75, 0);
part(iron, 0, -1.7, 3.27, 3.23, 2.86, 0.3, 0);
part(light, 0, 2.8, 1.6, 0.68, 0.23, 0.65);
for (const s of [-1, 1])
  for (const y of [-2, 0, 2])
    part(iron, s * 1.49, y, 0.5, 1.24, 1.24, 0.22, 10, 1, 1.571);
model("mill");
part(linen, 0, 0, 5, 7, 7, 10, 10, 0.59);
part(iron, 0, 0, 9.5, 6, 6, 0.52);
part(red, 0, 0, 11.8, 6.8, 6.8, 4.4, 10, 0.06);
for (let i = 0; i < 4; i++) {
  const a = (i * Math.PI) / 2 + 0.62;
  part(
    brass,
    Math.sin(a) * 3,
    3.9,
    8 + Math.cos(a) * 3,
    1.38,
    0.27,
    6,
    4,
    0.52,
    a,
  );
}
part(iron, 0, 3.96, 8, 1.45, 1.35, 1.35);
// Brass sentinels share a chassis. Each shrine rebuilds its own silhouette.
for (const [index, metal] of [brass, "879964", "89809d", "b94d34"].entries()) {
  model(["nautilus", "briar", "vesper", "meridian"][index]);
  part(iron, 0, 0, 1.15, 2.2, 1.55, 1.9, 7, 0.66);
  part(metal, 0, 0, 1.8, 2.35, 1.8, 0.35, 8, 0.88);
  part(iron, 0, 0, 2.35, 1.7, 1.3, 1.2, 8, 0.65);
  part(metal, 0, 0, 2.93, 1.81, 1.65, 0.36, 7, 0.58);
  part(red, 0, 0.72, 2.42, 1.16, 0.2, 0.18, 0);
  part(light, 0, 0.86, 1.36, 0.59, 0.34, 0.63, 6, 0.48);
  for (let j = 0; j < 4; j++) {
    part(
      j % 2 ? iron : metal,
      0,
      0,
      0.78 + j * 0.247,
      2.12 - j * 0.115,
      1.54 - j * 0.09,
      0.204,
      12,
      0.96,
    );
    part(
      brass,
      0,
      0,
      0.86 + j * 0.247,
      2.12 - j * 0.115,
      1.54 - j * 0.09,
      0.034,
      12,
    );
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    part(
      brass,
      0.424 * Math.cos(a),
      0.868,
      1.36 + 0.424 * Math.sin(a),
      0.085,
      0.09,
      0.085,
      6,
    );
  }
  for (const s of [-1, 1]) {
    part(iron, s * 0.79, 0, 2.46, 0.33, 0.64, 0.72, -1);
    part(brass, s * 0.6, 0.437, 2.46, 0.14, 0.14, 0.14, -1);
    for (let j = 0; j < 4; j++)
      part(brass, s * 1.44, 0.02, 0.716 + j * 0.194, 0.733, 0.766, 0.054, 9);
    for (let j = 0; j < 3; j++)
      part(
        iron,
        s * (1.284 + j * 0.18),
        0.33,
        0.239,
        0.14,
        0.435,
        0.42,
        7,
        0.91,
      );
    part(iron, s * 1.32, 0, 1.13, 0.68, 0.7, 1.24, 7, 0.9, s * 0.22);
    part(metal, s * 1.42, 0, 1.76, 0.96, 1, 0.78, 6, 0.45, s * 0.33);
    part(metal, s * 1.46, 0.15, 0.5, 0.7, 0.7, 0.74, 6, 1.25);
    part(iron, s * 0.52, 0, 0.08, 0.62, 0.8, 0.8);
    part(metal, s * 0.52, 0.12, -0.31, 0.77, 1, 0.24);
    if (index === 0) {
      part(blue, s * 1.64, 0.56, 1.02, 1.25, 0.62, 1.92, 8, 0.75, s * 0.24);
      part(brass, s * 1.58, 0.87, 1.02, 0.22, 0.24, 1.7, 6, 0.38, s * 0.24);
    }
    if (index === 1)
      for (let j = 0; j < 4; j++) {
        part(
          metal,
          s * (0.68 + j * 0.32),
          0,
          3.29 + j * 0.16,
          0.29,
          0.4,
          1.56 - j * 0.18,
          5,
          0.04,
          s * (0.39 + j * 0.12),
        );
      }
    if (index === 2)
      for (let j = 0; j < 5; j++) {
        part(
          j % 2 ? metal : blue,
          s * (1.4 + j * 0.18),
          -0.54,
          2.66 - j * 0.38,
          0.62,
          0.57,
          3.33 - j * 0.3,
          5,
          0.01,
          s * (0.59 + j * 0.37),
        );
      }
    if (index === 3) {
      part(brass, s * 1.8, 0, 2, 0.14, 0.18, 5.1, 6, 1);
      part(red, s * 1.8, 0, 4.44, 0.59, 0.68, 1.41, 6, 0.01);
    }
  }
  for (let j = 0; j < 12; j++) {
    const a = (j * Math.PI) / 6;
    if (index === 3 || index === 0)
      part(
        index === 3 ? metal : brass,
        Math.sin(a) * 1.94,
        -0.75,
        1.89 + Math.cos(a) * 1.94,
        0.38,
        0.45,
        index === 3 ? 1.64 : 0.86,
        5,
        0.1,
        a,
      );
  }
}
// Regional guardians use local machinery around a shared diving bell.
for (const [id, metal, rig] of [
  ["silk", "bc7859", "shuttle"],
  ["mneme", "748b56", "pine"],
  ["warden", "7e869d", "keys"],
  ["sluice", "527e86", "gates"],
  ["fossil", "cfb98d", "ribs"],
  ["winch", "a85c3a", "crane"],
  ["surge", "6d689c", "coils"],
  ["folio", "8e5947", "wings"],
  ["glyph", "73978c", "brackets"],
  ["indexer", "447279", "books"],
  ["carbon", "514878", "quill"],
  ["halo", "558d9b", "mirrors"],
]) {
  model(id);
  part(iron, 0, 0, 1.42, 2.24, 1.62, 2.15, 12, 0.64);
  part(metal, 0, 0, 2.62, 1.83, 1.64, 1.54, -1);
  for (let i = 0; i < 7; i++)
    part(
      i % 2 ? metal : brass,
      0,
      0,
      0.61 + i * 0.26,
      2.25 - i * 0.1,
      1.7 - i * 0.07,
      0.14,
      12,
    );
  part(iron, 0, 0.72, 2.65, 1.55, 0.36, 0.42, 10);
  part(light, 0, 0.94, 2.66, 0.56, 0.13, 0.31, -1);
  for (const side of [-1, 1]) {
    const beam = (
      x,
      z,
      w,
      h,
      a = 0,
      c = metal,
      y = 0,
      d = 0.45,
      n = 8,
      t = 1,
    ) => part(c, x * side, y, z, w, d, h, n, t, a * side);
    beam(0.55, 0.12, 0.64, 1.01, 0, iron, 0, 0.87);
    beam(0.58, -0.31, 0.85, 0.31, 0, metal, 0.18, 1.17);
    beam(1.24, 1.74, 0.53, 1.36, -0.48, iron);
    beam(1.51, 1.1, 0.72, 0.75, 0, brass, 0, 0.76, -1);
    beam(1.52, 1.79, 0.23, 1.62, 0, brass);
    if (rig === "shuttle")
      for (let j = 0; j < 5; j++)
        beam(
          1.63,
          1.12 + j * 0.42,
          0.32,
          1.85,
          1.25,
          j % 2 ? brass : metal,
          0.06,
          0.48,
          6,
          0.05,
        );
    if (rig === "pine")
      for (let j = 0; j < 5; j++)
        beam(
          1.62,
          1.48 + j * 0.51,
          1.62 - j * 0.18,
          1.51,
          0.18,
          metal,
          0,
          0.92,
          9,
          0.04,
        );
    if (rig === "keys") {
      beam(1.54, 2.01, 0.24, 3.4, 0, brass);
      beam(1.54, 3.61, 1.17, 1.1, 0, metal, 0, 0.5, -1);
      for (let j = 0; j < 3; j++)
        beam(1.93, 0.42 + j * 0.38, 0.8, 0.18, 0, brass, 0, 0.36, 0);
    }
    if (rig === "gates")
      for (let j = 0; j < 4; j++)
        beam(
          1.08 + j * 0.36,
          1.66,
          0.36,
          3.35 - j * 0.28,
          0,
          j % 2 ? iron : metal,
          0.4,
          0.5,
          6,
          0.7,
        );
    if (rig === "ribs")
      for (let j = 0; j < 6; j++)
        beam(
          1.54,
          0.55 + j * 0.51,
          0.48,
          2.12,
          -1.1 + j * 0.41,
          metal,
          0,
          0.46,
          7,
          0.04,
        );
    if (rig === "crane") {
      beam(1.28, 2.86, 0.36, 3.78, 0.88);
      beam(2.66, 2.42, 0.08, 3.31, 0, iron);
      beam(2.66, 0.78, 0.71, 0.86, 0, brass, 0, 0.64, 6, 0.26);
    }
    if (rig === "coils") {
      beam(1.6, 2.17, 0.28, 3.9, 0, iron);
      for (let j = 0; j < 8; j++)
        beam(1.6, 1.33 + j * 0.34, 1.15, 0.16, 0, j % 2 ? brass : metal);
      beam(1.6, 4.06, 0.71, 0.71, 0, light, 0, 0.71, -1);
    }
    if (rig === "wings" || rig === "quill")
      for (let j = 0; j < 7; j++)
        beam(
          1.16 + j * 0.21,
          2.86 - j * 0.29,
          0.49,
          2.62 - j * 0.19,
          (rig === "wings" ? 0.61 : 0.16) + j * 0.14,
          j % 2 ? metal : linen,
          -0.55,
          0.27,
          5,
          0.04,
        );
    if (rig === "brackets") {
      beam(2, 1.92, 0.36, 3.26);
      for (const t of [-1, 1])
        beam(1.57, 1.92 + t * 1.52, 1.21, 0.34, 0, metal, 0, 0.51, 0);
    }
    if (rig === "books")
      for (let j = 0; j < 7; j++) {
        beam(
          1.52,
          1.09 + j * 0.41,
          1.33,
          0.37,
          0,
          j % 2 ? metal : iron,
          0,
          0.86,
          0,
        );
        beam(1.52, 1.09 + j * 0.41, 1.04, 0.21, 0, linen, 0.43, 0.08, 0);
      }
    if (rig === "mirrors")
      for (let j = 0; j < 6; j++) {
        const a = j * 0.51;
        beam(
          2.18 * Math.sin(a),
          1.79 + 2.18 * Math.cos(a),
          0.92,
          0.92,
          a,
          metal,
          -0.5,
          0.44,
          6,
          0.44,
        );
        beam(
          2.18 * Math.sin(a),
          1.79 + 2.18 * Math.cos(a),
          0.51,
          0.54,
          a,
          light,
          -0.22,
          0.12,
          -1,
        );
      }
  }
}
fs.write("public/drift/foundry.json", JSON.stringify(library));
