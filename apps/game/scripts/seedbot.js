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
model("pip");
part(iron, 0, 0, 0.29, 0.8, 0.64, 0.28, 0);
for (const s of [-1, 1]) {
  for (const y of [-0.24, 0.24]) {
    part(iron, s * 0.39, y, 0.19, 0.38, 0.38, 0.21, 12, 1, 1.571);
    part(brass, s * 0.496, y, 0.19, 0.23, 0.23, 0.03, 12, 1, 1.571);
  }
  part(brass, s * 0.47, 0, 0.5, 0.15, 0.51, 0.16, 0);
}
part("ffb025", 0, 0, 0.51, 0.81, 0.68, 0.34, 0);
part(linen, 0, 0, 0.82, 0.95, 0.7, 0.51, 0);
part(iron, 0, -0.36, 0.82, 0.8, 0.07, 0.35, 0);
for (const x of [-0.19, 0.19])
  part(light, x, -0.402, 0.83, 0.104, 0.03, 0.18, 0);
part(iron, 0.29, 0, 1.21, 0.04, 0.04, 0.31);
part(red, 0.29, 0, 1.39, 0.14, 0.14, 0.14);
part("ffb025", 0, 0, 1.09, 0.65, 0.49, 0.08, 0);
model("carrot");
part("f5832d", 0, 0, 0.19, 0.16, 0.16, 0.4, 7, 2.45);
for (const s of [-1, 0, 1])
  part(
    s ? "65af43" : "aced57",
    s * 0.09,
    0,
    0.51,
    0.12,
    0.15,
    0.34,
    5,
    0.6,
    s * 0.48,
  );
model("pine");
part("88523d", 0, 0, 0.34, 0.22, 0.22, 0.68);
for (let i = 0; i < 3; i++)
  part(
    ["166055", "228369", "4ba66e"][i],
    0,
    0,
    0.75 + i * 0.39,
    1.17 - i * 0.18,
    1.17 - i * 0.18,
    1,
    7,
    0.03,
  );
model("relay");
part(iron, 0, 0, 0.15, 0.68, 0.68, 0.3, 6);
part(light, 0, 0, 0.43, 0.49, 0.49, 0.31, 6);
part(brass, 0, 0, 0.68, 0.69, 0.69, 0.19, 6, 0.7);
fs.write("public/seedbot/kit.json", JSON.stringify(library));
