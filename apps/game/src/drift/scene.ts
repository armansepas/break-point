import * as T from "three";
import { coast, fir } from "./materials";
import { hunts, seal, parts, type Weapon } from "./hunts";
import { atlas, crew } from "./atlas";
import {
  cache,
  shrine,
  patrolSites,
  clamp,
  distance,
  files,
  height,
  landing,
  nearest,
  rails,
  track,
  speed as travelSpeed,
  type Freight,
  type Island,
  type Point,
} from "./navigation";
export type Profile = {
  weapons?: Record<string, Weapon>;
  name: string;
  coat: string;
  votes: Record<string, string>;
  manifest?: Freight;
  delivered: string[];
  x: number;
  z: number;
};
export type State = {
  duel?: {
    model: string;
    guard: number;
    impact: number;
    shots: number;
    dead: boolean;
  };
  profile: Profile;
  earned: string[];
  paused: boolean;
  threat: number | null;
  goal: Point;
  ride?: { a: Island; b: Island; t: number };
  keys: Set<string>;
  yaw: number;
  pitch: number;
};
type Asset = { points: number[]; faces: [string, number, number, number][] };
function bake(data: Asset, coat?: string) {
  const geometry = new T.BufferGeometry(),
    positions: number[] = [],
    colors: number[] = [];
  for (const [hex, ...indices] of data.faces) {
    const color = new T.Color("#" + (hex === "db5038" && coat ? coat : hex));
    for (const i of indices) {
      positions.push(...data.points.slice(i * 3, i * 3 + 3));
      colors.push(...color.toArray());
    }
  }
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const uv = [];
  const normal = geometry.attributes.normal;
  for (let i = 0; i < positions.length; i += 3) {
    const axis = i / 3;
    const x = Math.abs(normal.getX(axis)),
      y = Math.abs(normal.getY(axis)),
      z = Math.abs(normal.getZ(axis));
    uv.push(
      positions[i + (x > z ? 2 : 0)] * 0.68,
      positions[i + (y > Math.max(x, z) ? 2 : 1)] * 0.68,
    );
  }
  geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  return geometry;
}
export function explore(
  canvas: HTMLCanvasElement,
  state: State,
  assets: Record<string, Asset>,
  notify: () => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(61, 1, 0.1, 1200);
  let frozen = false;
  const resize = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (w && h) {
      frozen = false;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
  });
  resize.observe(canvas);
  scene.fog = new T.FogExp2(0xc7cfd0, 0.006);
  scene.background = new T.Color(0xc7cfd0);
  scene.add(new T.HemisphereLight(0xd8e8f4, 0x998575, 1.18));
  const sun = new T.DirectionalLight(0xffedcf, 2.12);
  sun.position.set(-90, 100, 45);
  scene.add(sun, sun.target);
  // Cache the static island shadow map. Dynamic actors use contact shadows.
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.type = T.PCFShadowMap;
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, {
    left: -105,
    right: 105,
    top: 105,
    bottom: -105,
    near: 0.5,
    far: 300,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.13;
  sun.shadow.bias = -0.0004;
  let lit: Island | undefined;
  const palette = coast(scene);
  const water = new T.Mesh(new T.PlaneGeometry(3400, 3400), palette.sea);
  water.rotation.x = -Math.PI / 2;
  scene.add(water);
  const masonry = new T.BoxGeometry(),
    beam = new T.BoxGeometry(),
    slate = new T.BoxGeometry(),
    pine = fir();
  const boughs = new T.MeshStandardMaterial({
    side: T.DoubleSide,
    vertexColors: true,
    roughness: 1,
  });
  const result = new Map<T.BufferGeometry, T.Material>([
    [masonry, palette.wall],
    [beam, palette.wood],
    [slate, palette.roof],
    [pine, boughs],
  ]);
  const block = new T.BoxGeometry(),
    rock = new T.IcosahedronGeometry(1, 1),
    spire = new T.ConeGeometry(1, 1, 7),
    pole = new T.CylinderGeometry(1, 1, 1, 20);
  result.set(rock, palette.stone);
  const base = new T.MeshStandardMaterial({ roughness: 0.8 });
  const painted = palette.metal;
  const models = Object.fromEntries(
    Object.entries(assets).map(([k, v]) => [k, bake(v)]),
  );
  const batches = new Map<
    T.BufferGeometry,
    { matrix: T.Matrix4; color: T.Color }[]
  >();
  const temp = new T.Object3D();
  function add(
    g: T.BufferGeometry,
    c: string,
    x: number,
    y: number,
    z: number,
    sx: number,
    sy = sx,
    sz = sx,
    ry = 0,
    rz = 0,
  ) {
    temp.position.set(x, y, z);
    temp.scale.set(sx, sy, sz);
    temp.rotation.set(0, ry, rz);
    temp.updateMatrix();
    if (!batches.has(g)) batches.set(g, []);
    batches
      .get(g)!
      .push({ matrix: temp.matrix.clone(), color: new T.Color("#" + c) });
  }
  let seed = 867;
  const rand = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const districts: T.Group[] = [],
    signals: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>[] = [],
    loot: T.Mesh[] = [],
    flood: T.Mesh[] = [],
    flags: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>[] = [];
  const guardians: T.Mesh[] = [],
    patrols: T.Mesh[][] = [];
  const localHunts = atlas.map((a) => hunts.find((h) => h.island === a.id)!);
  const obstacles: Point[] = [];
  for (const [i, a] of atlas.entries()) {
    const group = new T.Group();
    districts.push(group);
    scene.add(group);
    const terrain = new T.PlaneGeometry(264, 264, 66, 66);
    terrain.rotateX(-Math.PI / 2);
    terrain.translate(a.x, 0, a.z);
    const pos = terrain.attributes.position,
      colors = [];
    for (let j = 0; j < pos.count; j++) {
      const x = pos.getX(j) + rand() * 1.5,
        z = pos.getZ(j) + rand() * 1.5,
        y = height(a, x, z);
      pos.setXYZ(j, x, y, z);
      const shade = new T.Color(
        "#" +
          (y < 3
            ? "ebca8d"
            : y > 17
              ? "707784"
              : Math.abs(x - a.x) < 3 || Math.abs(z - a.z) < 3
                ? "cfaa74"
                : a.ground),
      );
      colors.push(
        ...shade
          .lerp(new T.Color(0xeef0e2), 0.45)
          .multiplyScalar(1.8 + rand() * 0.24)
          .toArray(),
      );
    }
    terrain.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    terrain.computeVertexNormals();
    const land = new T.Mesh(terrain, palette.turf);
    land.receiveShadow = true;
    group.add(land);
    add(models.beacon, "ffffff", a.x, 6, a.z, 1);
    add(pole, "62594c", a.x, 6.08, a.z, 5, 0.2, 5);
    const signal = new T.Mesh(
      pole,
      new T.MeshBasicMaterial({
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      }),
    );
    signal.scale.set(0.105, 72, 0.105);
    signal.position.set(a.x, 46, a.z);
    signals.push(signal);
    group.add(signal);
    const flag = new T.Mesh(block, new T.MeshBasicMaterial());
    flag.scale.set(4, 1.6, 0.09);
    flag.position.set(a.x + 2, 17.5, a.z);
    flags.push(flag);
    group.add(flag);
    // The landing stays in place when the pumps empty the basin.
    for (let k = 0; k < 27; k++) {
      add(
        beam,
        k % 3 === 0 ? "b69e82" : "c2aa8d",
        a.x,
        6.225,
        a.z + 2.55 + k * 0.43,
        k >= 13 ? 9.2 : 3.5,
        0.18,
        0.412,
      );
    }
    for (const side of [-1, 1])
      for (let k = 0; k < 6; k++) {
        const x = a.x + side * (k < 3 ? 1.69 : 4.53),
          z = a.z + 2.9 + k * 1.93;
        add(pole, "5a4534", x, 6.39, z, 0.134, 1.23, 0.134);
        add(pole, "958168", x, 6.96, z, 0.15, 0.104, 0.15);
      }
    const pond = new T.Mesh(pole, palette.sea);
    pond.position.set(a.x, 6.16, a.z);
    pond.scale.set(12, 0.08, 12);
    flood.push(pond);
    group.add(pond);
    const site = shrine(a);
    const sentinel = new T.Mesh(models[localHunts[i].id], painted);
    sentinel.position.set(site.x, 6.95, site.z);
    sentinel.rotation.y = Math.PI - 0.55;
    sentinel.scale.setScalar(1.05);
    group.add(sentinel);
    guardians.push(sentinel);
    add(pole, "696158", site.x, 6.24, site.z, 4.6, 0.49, 4.6);
    patrols.push(
      patrolSites(a).map((point) => {
        const scout = new T.Mesh(models.moth, painted);
        scout.position.set(point.x, 8, point.z);
        scout.scale.setScalar(1.45);
        group.add(scout);
        return scout;
      }),
    );
    const c = cache(a);
    const chest = new T.Mesh(
      new T.OctahedronGeometry(1.6),
      new T.MeshBasicMaterial({ color: 0xffda62 }),
    );
    chest.position.set(c.x, height(a, c.x, c.z) + 2.4, c.z);
    loot.push(chest);
    group.add(chest);
    for (const f of files.filter((f) => f.region === a.id)) {
      const y = height(a, f.x, f.z);
      const h = 3 + Math.min(f.imports.length * 1.2, 12);
      add(masonry, "c6bfad", f.x, y + h / 2 - 1, f.z, 2.8, h + 2, 2.8);
      add(block, "e2ba78", f.x, y + h - 0.46, f.z, 3, 0.48, 3);
      add(spire, "4b4e4b", f.x, y + h + 1.5, f.z, 2.5, 3, 2.5);
    }
    // The regional skyline is visible from the water before the station comes into view.
    const crown = [
      "aqueduct",
      "spire",
      "tree",
      "arch",
      "arch",
      "stack",
      "spire",
      "tree",
      "aqueduct",
      "spire",
      "stack",
      "arch",
      "aqueduct",
      "stack",
      "tree",
      "spire",
    ][i];
    for (let j = 0; j < 7; j++) {
      const theta = j * 0.22 + 0.52 + i * 2.4;
      const x = a.x + Math.sin(theta) * 67,
        z = a.z + Math.cos(theta) * 67,
        y = height(a, x, z);
      const h = 22 + Math.sin(j * 1.3 + i) * 9;
      if (crown === "aqueduct") {
        add(block, "a37856", x, y + 8, z, 4, 34 - y, 4, theta);
        add(block, "443c3a", x, 25, z, 16, 2.4, 5, theta);
        add(block, "df9645", x, 26.3, z, 16, 0.38, 5.3, theta);
      } else if (crown === "stack") {
        add(pole, "463e42", x, y + h * 0.5, z, 3, h, 3);
        for (let ring = 0; ring < 3; ring++)
          add(pole, "c17544", x, y + h - ring * 4, z, 3.4, 1.1, 3.4);
        for (let f = 0; f < 4; f++)
          add(
            rock,
            "cab7a9",
            x + f * 3,
            y + h + 4 + f * 3,
            z,
            2 + f,
            3 + f,
            2 + f,
          );
      } else if (crown === "tree") {
        add(pole, "654034", x, y + h * 0.45, z, 2, h, 2);
        for (let f = 0; f < 6; f++)
          add(
            rock,
            i === 7 ? "d68240" : i === 14 ? "93dacc" : "387458",
            x + Math.cos(f) * 5,
            y + h + Math.sin(f * 3) * 4,
            z + Math.sin(f) * 5,
            8,
            5,
            8,
          );
      } else if (crown === "arch") {
        for (const side of [-1, 1])
          add(
            block,
            "796760",
            x + side * 5 * Math.cos(theta),
            y + h * 0.5,
            z - side * 5 * Math.sin(theta),
            2.5,
            h,
            3.5,
            theta,
          );
        add(block, "dfad65", x, y + h, z, 15, 2, 4, theta);
        add(rock, "65e8e0", x, y + h - 4, z, 1.8, 3, 1.8);
      } else {
        add(
          spire,
          i === 9 ? "50568c" : "4a5359",
          x,
          y + h * 0.55,
          z,
          7,
          h * 1.4,
          7,
        );
        add(pole, "ddb156", x, y + h, z, 3, 1, 3);
        add(spire, "70d9d6", x, y + h * 1.25, z, 2.4, 12, 2.4);
      }
    }
    for (let j = 0; j < 12; j++) {
      const angle = (j * Math.PI) / 6 + 0.22 + i * 0.31,
        r = 17 + rand() * 8,
        x = a.x + Math.cos(angle) * r,
        z = a.z + Math.sin(angle) * r,
        y = height(a, x, z);
      if (Math.abs(x - a.x) < 5 || Math.abs(z - a.z) < 5) continue;
      obstacles.push({ x, z });
      if (j === 6 || j === 10) {
        add(models.mill, "ffffff", x, y, z, 1.1);
        continue;
      }
      const floors = rand() > 0.53 ? 2 : 1;
      const h = 3.1 * floors;
      // Local X runs across the gable. Rotate each doorway toward the station.
      const yaw = Math.atan2(a.x - x, a.z - z);
      function place(
        g: T.BufferGeometry,
        color: string,
        u: number,
        v: number,
        w: number,
        width: number,
        high: number,
        depth: number,
        tilt = 0,
      ) {
        add(
          g,
          color,
          x + Math.cos(yaw) * u + Math.sin(yaw) * w,
          y + v,
          z - Math.sin(yaw) * u + Math.cos(yaw) * w,
          width,
          high,
          depth,
          yaw,
          tilt,
        );
      }
      place(masonry, "e5d8bc", 0, h / 2 - 0.7, 0, 5, h + 1.4, 6);
      place(masonry, "9f9c96", 1.4, h + 1.25, -1.6, 0.74, 2.9, 0.78);
      place(beam, "9e836b", 0, h + 0.15, 0, 0.35, 0.38, 6.65);
      for (let k = 0; k < 10; k++)
        place(
          beam,
          "beafa2",
          0,
          h + 0.09 + 0.182 * k,
          0,
          5 - 0.49 * k,
          0.19,
          5.99,
        );
      for (const side of [-1, 1]) {
        place(
          slate,
          "cecbbe",
          side * 1.39,
          h + 0.85,
          0,
          3.62,
          0.18,
          6.74,
          -side * 0.644,
        );
        place(beam, "84654a", side * 2.43, h * 0.5, 3.02, 0.19, h, 0.18);
        place(
          beam,
          "b59477",
          side * 1.39,
          h + 0.78,
          3.34,
          3.62,
          0.19,
          0.15,
          -side * 0.644,
        );
        for (let f = 0; f < floors; f++) {
          const v = 1.65 + 3.1 * f;
          place(beam, "aa9780", side * 1.54, v, 3.04, 1.11, 1.63, 0.15);
          place(
            block,
            j % 3 === 1 ? "dda758" : "384347",
            side * 1.54,
            v,
            3.13,
            0.88,
            1.37,
            0.05,
          );
          place(beam, "b2a485", side * 1.54, v, 3.18, 0.08, 1.42, 0.05);
          place(beam, "b2a485", side * 1.54, v, 3.18, 0.93, 0.08, 0.05);
          place(beam, "a79783", side * 1.54, v - 0.81, 3.14, 1.29, 0.11, 0.32);
          for (const end of [-1, 1])
            place(
              block,
              "303638",
              side * 2.52,
              v,
              end * 1.69,
              0.08,
              1.38,
              0.85,
            );
        }
      }
      place(beam, "b19370", 0, 1.2, 3.06, 1.22, 2.4, 0.2);
      place(beam, "897967", 0, 2.43, 3.22, 1.56, 0.2, 0.62);
      place(masonry, "ded1b7", 0, 0.09, 3.43, 1.68, 0.18, 0.9);
    }
    for (let j = 0; j < 282; j++) {
      const t = rand() * Math.PI * 2,
        r = 12 + rand() * 96,
        x = a.x + Math.cos(t) * r,
        z = a.z + Math.sin(t) * r,
        y = height(a, x, z);
      if (
        y < 0.3 ||
        Math.min(Math.abs(x - a.x), Math.abs(z - a.z)) < 4 ||
        distance(c, { x, z }) < 4
      )
        continue;
      const s = 0.45 + rand() * 1.55;
      if (j % 6 === 0 || i === 4 || i === 5) {
        add(
          rock,
          j % 2 ? "686f77" : "96897b",
          x,
          y,
          z,
          s * 1.65,
          s,
          s * 1.4,
          t,
        );
      } else if (r > 28 && j % 3 !== 0) {
        add(pole, "64453a", x, y + 1.5 * s, z, 0.28 * s, 4 * s, 0.28 * s);
        add(
          pine,
          j % 3 ? "456143" : "596341",
          x,
          y,
          z,
          2.46 * s,
          8.63 * s,
          2.46 * s,
          t,
        );
      } else
        add(
          rock,
          j % 4 ? "708c48" : "e9b651",
          x,
          y + 0.3,
          z,
          s * 0.7,
          s * 0.6,
          s * 0.7,
        );
    }
    for (const [g, items] of batches) {
      const mesh = new T.InstancedMesh(
        g,
        result.get(g) ?? (g.hasAttribute("color") ? painted : base),
        items.length,
      );
      items.forEach((item, k) => {
        mesh.setMatrixAt(k, item.matrix);
        mesh.setColorAt(k, item.color);
      });
      mesh.receiveShadow = true;
      mesh.castShadow = true;
      group.add(mesh);
    }
    batches.clear();
  }
  const railMat = new T.LineBasicMaterial({
    color: 0x80583e,
    transparent: true,
    opacity: 0.58,
  });
  for (const { a, b } of rails) {
    if (rails.some((r) => r.a === b && r.b === a) && a.id > b.id) continue;
    const pts = Array.from({ length: 49 }, (_, i) => {
      const p = track(a, b, i / 48);
      return new T.Vector3(p.x, p.y, p.z);
    });
    scene.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), railMat));
  }
  const actor = (geo: T.BufferGeometry) => {
    const m = new T.Mesh(geo, painted);
    scene.add(m);
    return m;
  };
  let coat = state.profile.coat;
  const hero = actor(bake(assets.courier, coat)),
    moth = actor(models.moth),
    boat = actor(models.skiff),
    train = actor(models.engine);
  const friends = [
    actor(bake(assets.courier, "2a9796")),
    actor(bake(assets.courier, "72529c")),
  ];
  const drones = Array.from({ length: 5 }, () =>
    actor(bake(assets.moth, "ac3045")),
  );
  // The combat deck floats above the current station. The courier never moves in the save.
  const deck = new T.Group();
  scene.add(deck);
  const platform = new T.Mesh(pole, palette.wall);
  platform.scale.set(10, 0.55, 10);
  platform.position.y = -0.3;
  deck.add(platform);
  const accent = new T.MeshBasicMaterial({ color: 0xffbe56 });
  for (const radius of [3.1, 7, 9.7]) {
    const ring = new T.Mesh(new T.TorusGeometry(radius, 0.06, 6, 60), accent);
    ring.rotation.x = Math.PI / 2;
    deck.add(ring);
  }
  const foes = Object.fromEntries(
    [...hunts.map((h) => h.id), "moth"].map((id) => {
      const mesh = new T.Mesh(models[id], painted);
      deck.add(mesh);
      return [id, mesh];
    }),
  );
  const guard = new T.Mesh(
    new T.IcosahedronGeometry(3.3, 1),
    new T.MeshBasicMaterial({
      wireframe: true,
      transparent: true,
      opacity: 0.3,
    }),
  );
  guard.position.set(0, 2.2, 0);
  deck.add(guard);
  const bolts = Array.from({ length: 5 }, () => {
    const shot = new T.Mesh(rock, new T.MeshBasicMaterial({ color: 0xffeb94 }));
    shot.scale.set(0.21, 0.21, 0.85);
    deck.add(shot);
    return shot;
  });
  const shade = new T.Mesh(
    pole,
    new T.MeshBasicMaterial({
      color: 0x342728,
      transparent: true,
      opacity: 0.26,
    }),
  );
  shade.scale.set(0.78, 0.025, 0.64);
  scene.add(shade);
  const marker = new T.Mesh(
    new T.OctahedronGeometry(0.6),
    new T.MeshBasicMaterial({ color: 0xffe986 }),
  );
  scene.add(marker);
  let raf = 0,
    last = performance.now(),
    clock = 0,
    draw = 0;
  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.06, (now - last) / 1000);
    last = now;
    // Keep the last frame while reading. Refresh occasionally as textures arrive.
    const reading = state.paused && !state.duel;
    if (reading && frozen && coat === state.profile.coat && now - draw < 4000)
      return;
    frozen = reading;
    if (!state.paused) clock += dt;
    const p = state.profile,
      keys = state.keys;
    if (coat !== p.coat) {
      coat = p.coat;
      hero.geometry.dispose();
      hero.geometry = bake(assets.courier, coat);
    }
    const axis = (a: string, b: string) =>
      Number(keys.has(a)) - Number(keys.has(b));
    if (!state.paused) state.yaw += axis("arrowright", "arrowleft") * dt * 2;
    const yaw = state.yaw,
      forward = axis("w", "s") + axis("arrowup", "arrowdown"),
      right = axis("d", "a");
    const moving = !state.paused && !state.ride && (forward || right);
    let a = nearest(p),
      y = height(a, p.x, p.z);
    if (moving) {
      const dir = yaw + Math.atan2(right, forward);
      const speed =
        travelSpeed(y < 0, keys.has("shift"), p.delivered.length) * dt;
      const next = {
        x: clamp(p.x + Math.sin(dir) * speed, -830, 830),
        z: clamp(p.z - Math.cos(dir) * speed, -510, 830),
      };
      const region = nearest(next);
      if (
        (distance(next, region) > 2.5 ||
          distance(next, region) > distance(p, region)) &&
        !obstacles.some(
          (o) => distance(o, next) < 3 && distance(o, p) > distance(o, next),
        )
      ) {
        Object.assign(p, next);
        a = region;
        y = height(a, p.x, p.z);
      }
      hero.rotation.y = -dir;
    }
    const atSea = y < 0 && !state.ride;
    boat.visible = atSea;
    train.visible = !!state.ride;
    hero.visible = !state.ride;
    if (state.ride) {
      const r = state.ride;
      if (!state.paused)
        r.t = Math.min(1, r.t + (dt * 55) / distance(r.a, r.b));
      const loc = track(r.a, r.b, r.t);
      p.x = loc.x;
      p.z = loc.z;
      y = loc.y;
      train.position.set(p.x, y, p.z);
      train.rotation.y = -Math.atan2(r.b.x - r.a.x, r.a.z - r.b.z);
      if (r.t === 1) {
        Object.assign(p, landing(r.b));
        state.ride = undefined;
        y = 6;
        state.yaw = 0;
      }
    }
    if (atSea) {
      boat.position.set(p.x, 0.1 + Math.sin(clock * 2) * 0.09, p.z);
      boat.rotation.y = hero.rotation.y;
      y = boat.position.y + 0.84;
    } else if (!state.ride) y = Math.max(0.05, y);
    const landingHeight = (x: number, z: number) =>
      z - a.z >= 2.32 &&
      z - a.z < 14 &&
      Math.abs(x - a.x) < (z - a.z > 7.9 ? 4.6 : 1.75)
        ? 6.32
        : 0;
    if (!atSea && !state.ride) y = Math.max(y, landingHeight(p.x, p.z));
    hero.position.set(
      p.x,
      y + (moving && !atSea ? Math.abs(Math.sin(clock * 12)) * 0.17 : 0),
      p.z,
    );
    shade.position.set(p.x, y + 0.09, p.z);
    shade.visible = !atSea && !state.ride;
    moth.position.set(
      p.x + Math.cos(yaw) * 1.35,
      y + 2.23 + Math.sin(clock * 3) * 0.18,
      p.z + Math.sin(yaw) * 1.35,
    );
    moth.rotation.y = -yaw;
    moth.scale.setScalar(0.62);
    const team = crew(p.votes);
    friends.forEach((friend, j) => {
      friend.visible = !atSea && !state.ride && (j ? team.rook : team.iona);
      const angle = yaw + (j ? 1.17 : -1.17),
        x = p.x - Math.sin(angle) * 3.8,
        z = p.z + Math.cos(angle) * 3.8;
      friend.position.set(
        x,
        Math.max(0.1, height(a, x, z), landingHeight(x, z)),
        z,
      );
      friend.rotation.y = -yaw;
    });
    drones.forEach((d, j) => {
      d.visible = state.threat !== null;
      const angle = yaw + (j - 2) * 0.25 + Math.sin(clock + j) * 0.15,
        r = 3 + (state.threat ?? 0) * 0.24;
      d.position.set(
        p.x + Math.sin(angle) * r,
        y + 2.7 + Math.sin(clock * 2 + j),
        p.z - Math.cos(angle) * r,
      );
      d.rotation.y = Math.PI - angle;
    });
    districts.forEach((group, i) => {
      const island = atlas[i];
      group.visible = distance(p, island) < 430;
      if (!group.visible) return;
      const hunt = localHunts[i];
      guardians[i].visible = !state.earned.includes(seal(hunt, "relic"));
      guardians[i].rotation.y = Math.PI - 0.55 + 0.17 * Math.sin(clock);
      patrols[i].forEach((m, j) => {
        m.visible = !state.earned.includes(seal(hunt, parts[j]));
        m.position.y = 8 + Math.sin(clock * 2 + j) * 0.36;
        m.rotation.y =
          Math.atan2(p.x - m.position.x, p.z - m.position.z) + Math.PI;
      });
      const count = island.jobs.filter((job) =>
        state.earned.includes(job.mark),
      ).length;
      signals[i].material.color.set(count === 3 ? 0x41ffaf : 0xffb744);
      loot[i].visible = !state.earned.includes("drift/" + island.id + "/cache");
      loot[i].rotation.y = clock;
      flood[i].visible = count === 0;
      flags[i].visible = !!p.votes[island.id];
      flags[i].material.color.set(
        p.votes[island.id] === "iona" ? 0x38d7cc : 0xa367fb,
      );
    });
    marker.visible = distance(p, state.goal) > 13;
    marker.position.set(
      state.goal.x,
      height(nearest(state.goal), state.goal.x, state.goal.z) +
        (files.includes(state.goal as (typeof files)[number]) ? 18 : 3.6) +
        Math.sin(clock * 3) * 0.24,
      state.goal.z,
    );
    marker.rotation.y = clock;
    const r = state.ride ? 16 : atSea ? 13 : 7.6;
    const backX = -Math.sin(yaw) * r,
      backZ = Math.cos(yaw) * r;
    const cameraY = Math.max(
      y + state.pitch * r,
      height(
        nearest({ x: p.x + backX, z: p.z + backZ }),
        p.x + backX,
        p.z + backZ,
      ) + 1.3,
    );
    camera.position.set(p.x + backX, cameraY, p.z + backZ);
    camera.lookAt(p.x - backX * 0.48, y + 1.55, p.z - backZ * 0.48);
    deck.visible = !!state.duel;
    if (state.duel) {
      const d = state.duel;
      const time = now / 1000,
        elapsed = d.impact ? (now - d.impact) / 1000 : 10;
      deck.position.set(p.x, 130, p.z);
      for (const id in foes) foes[id].visible = id === d.model;
      const foe = foes[d.model],
        flying = d.model === "moth";
      foe.scale.setScalar(flying ? 2 : 1.18);
      const recoil = Math.max(0, 1 - Math.abs(elapsed - 0.32) * 6);
      foe.position.set(
        d.guard === 3 ? Math.sin(time * 2) * 1.5 : 0,
        (flying ? 2.3 : 0.67) + Math.sin(time * 2) * 0.16,
        -recoil * 0.7,
      );
      foe.rotation.set(
        d.dead ? -0.85 : recoil * 0.28,
        Math.PI + Math.sin(time) * 0.14,
        0,
      );
      const tint = [0x89ffce, 0xff5346, 0xffb640, 0x8ad0ff, 0xdb7bff, 0xff4621][
        d.guard
      ];
      accent.color.setHex(tint);
      guard.material.color.setHex(tint);
      guard.visible = !d.dead && d.guard !== 0;
      guard.rotation.y = time * 0.45;
      guard.scale.setScalar(1 + Math.sin(time * 4) * 0.045);
      const narrow = canvas.clientWidth <= 760;
      const origin = narrow ? -2 : 1.1;
      bolts.forEach((bolt, i) => {
        const u = (elapsed - i * 0.06) / 0.35;
        bolt.visible = i < d.shots && u >= 0 && u <= 1;
        bolt.position.set(
          origin * (1 - u) + (i - (d.shots - 1) / 2) * Math.sin(u * Math.PI),
          1.4 + u * 0.8,
          5.5 * (1 - u),
        );
      });
      hero.position.set(p.x + origin, 130, p.z + 5.5);
      hero.rotation.y = origin * 0.16;
      moth.position.set(p.x + origin + 1, 132, p.z + 5.5);
      friends.forEach((f) => (f.visible = false));
      shade.visible = false;
      marker.visible = false;
      const offset = narrow ? 0 : camera.aspect * 2.8;
      camera.position.set(p.x + offset, 134.5, p.z + (narrow ? 16 : 12));
      camera.lookAt(p.x + offset, 130 + (narrow ? -3.1 : 1.6), p.z);
    }
    palette.phase.value = clock;
    if (lit !== a) {
      lit = a;
      sun.position.set(a.x - 90, 100, a.z + 45);
      sun.target.position.set(a.x, 0, a.z);
      renderer.shadowMap.needsUpdate = true;
    }
    renderer.render(scene, camera);
    if (now - draw > 90) {
      draw = now;
      notify();
    }
  }
  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    resize.disconnect();
    scene.traverse((o) => {
      if (o instanceof T.Mesh || o instanceof T.Line) {
        o.geometry.dispose();
        o.material.dispose();
        if (o instanceof T.InstancedMesh) o.dispose();
      }
    });
    palette.dispose();
    sun.shadow.dispose();
    renderer.dispose();
  };
}
