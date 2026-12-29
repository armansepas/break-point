// Baku Psychoscript. Run from apps/game in a fresh session.
// Model space is Blender Z up, forward +Y. Bake to a compact Y-up palette mesh.
const iron = "243744",
  brass = "e89b4a",
  linen = "ffedbb",
  light = "74ffec",
  red = "db5038",
  blue = "287d87";
const library = {};
let mesh;
function model(name) {
  mesh = library[name] = { points: [], faces: [] };
}
function part(color, x, y, z, w, d, h, n = 8, taper = 1, angle = 0) {
  if (!n) bpy.ops.mesh.primitive_cube_add({ size: 2 });
  else
    bpy.ops.mesh.primitive_cone_add({
      vertices: n,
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
model("courier");
part(red, 0, 0, 1.02, 1, 0.74, 1, 8, 0.62);
part(iron, 0, 0, 1.67, 0.65, 0.64, 0.55, 10, 0.88);
part(brass, 0, 0, 1.9, 0.77, 0.78, 0.26, 10, 0.62);
part(light, 0, 0.305, 1.68, 0.45, 0.08, 0.11, 0);
part(linen, 0, 0, 1.41, 0.83, 0.84, 0.19);
part(iron, 0, -0.39, 1.08, 0.67, 0.36, 0.75, 0);
part(brass, 0, -0.42, 1.25, 0.72, 0.36, 0.17, 0);
for (const s of [-1, 1]) {
  part(iron, s * 0.19, 0, 0.32, 0.28, 0.36, 0.65);
  part(brass, s * 0.43, 0, 1.08, 0.25, 0.32, 0.61, 7, 1, s * 0.2);
  part(iron, s * 0.5, 0, 0.74, 0.23, 0.26, 0.22);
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
for (const [z, w, h, c] of [
  [0.5, 5, 1, iron],
  [1.3, 4, 0.65, brass],
  [3, 3, 3, blue],
  [4.7, 4, 0.52, iron],
  [6.2, 2.6, 2.5, light],
  [7.6, 4, 0.42, brass],
])
  part(c, 0, 0, z, w, w, h);
part(red, 0, 0, 9, 5, 5, 2.5, 8, 0.12);
for (const s of [-1, 1]) part(iron, s * 1.58, 0, 5.9, 0.34, 0.38, 3.6);
part(brass, 0, 0, 10.8, 0.21, 0.21, 2);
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
for (const [index, metal] of [brass, "a2d374", "b28aff", "f25e55"].entries()) {
  model(["nautilus", "briar", "vesper", "meridian"][index]);
  part(iron, 0, 0, 1.15, 2.2, 1.55, 1.9, 7, 0.66);
  part(metal, 0, 0, 1.8, 2.35, 1.8, 0.35, 8, 0.88);
  part(iron, 0, 0, 2.35, 1.7, 1.3, 1.2, 8, 0.65);
  part(metal, 0, 0, 2.93, 1.81, 1.65, 0.36, 7, 0.58);
  part(red, 0, 0.72, 2.42, 1.16, 0.2, 0.18, 0);
  part(light, 0, 0.86, 1.36, 0.59, 0.34, 0.63, 6, 0.48);
  for (const s of [-1, 1]) {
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
fs.write("public/drift/foundry.json", JSON.stringify(library));
