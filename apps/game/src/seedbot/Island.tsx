"use client";
import { useEffect, useRef, useState } from "react";
import * as T from "three";
import type { Core, Zone, Frame } from "./campaign";

type Kit = Record<
  string,
  { points: number[]; faces: [string, number, number, number][] }
>;
type Board = { n: number; zone: Zone; sites: number[]; core: Core; kit: Kit };
type State = { frame: Frame; path: number[]; turn: number };
const palette = {
  harvest: ["#986344", "#aa7450", "#81bc54", "#219ca9"],
  mosaic: ["#406984", "#507e94", "#76d6ce", "#385697"],
  forge: ["#784939", "#8c5941", "#e8a052", "#983e34"],
  relay: ["#515079", "#63628c", "#92afda", "#443e86"],
};
function build(el: HTMLDivElement, { n, zone, sites, core, kit }: Board) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  el.append(renderer.domElement);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 80);
  const sun = new T.DirectionalLight(0xfff0cf, 2.15);
  sun.position.set(-5, 10, 4);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.018;
  scene.add(sun, new T.HemisphereLight(0xfffaff, 0xb7d2ff, 1.85));
  const materials = new Map<string, T.MeshStandardMaterial>();
  function paint(color: string) {
    if (!materials.has(color))
      materials.set(
        color,
        new T.MeshStandardMaterial({ color, flatShading: true }),
      );
    return materials.get(color)!;
  }
  const cube = new T.BoxGeometry();
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
  ) {
    const m = new T.Mesh(cube, paint(color));
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
    return m;
  }
  const models = new Map<string, T.BufferGeometry>();
  const ink = new T.MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
  });
  function model(key: string, x: number, y: number, z: number, size: number) {
    if (!models.has(key)) {
      const { points, faces } = kit[key],
        pos: number[] = [],
        rgb: number[] = [];
      for (const [color, ...ids] of faces)
        for (const i of ids) {
          pos.push(...points.slice(i * 3, i * 3 + 3));
          rgb.push(...new T.Color("#" + color).toArray());
        }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
      g.computeVertexNormals();
      models.set(key, g);
    }
    const m = new T.Mesh(models.get(key), ink);
    m.position.set(x, y, z);
    m.scale.setScalar(size);
    m.castShadow = true;
    scene.add(m);
    return m;
  }
  const [a, b, grass, water] = palette[zone],
    mid = (n - 1) / 2;
  box(0, -1.64, 0, 80, 0.1, 80, water).receiveShadow = false;
  for (let i = 0; i < 100; i++) {
    const ripple = box(
      11 * Math.sin(i * 17),
      -1.58,
      10 * Math.cos(i * 67),
      0.12 + (i % 4) * 0.11,
      0.01,
      0.035,
      "#b5eeeb",
    );
    ripple.castShadow = false;
  }
  const decals: T.Sprite[] = [],
    props: T.Mesh[] = [],
    pads: T.Mesh[] = [],
    columns: T.Mesh[] = [];
  for (let r = -1; r <= n; r++)
    for (let c = -1; c <= n; c++) {
      const i = r * n + c,
        x = c - mid,
        z = r - mid,
        edge = c < 0 || r < 0 || c >= n || r >= n;
      const level = core.terrace(c, r, n, zone.length);
      const y = edge ? (level - 6) * 0.18 - 0.12 : 0;
      box(
        x,
        y - 1.07,
        z,
        0.994,
        1.82,
        0.994,
        (i + 10) % 2 ? "#594456" : "#715256",
      );
      const pad = box(
        x,
        y - 0.1,
        z,
        0.978,
        0.2,
        0.978,
        edge ? grass : (r + c) % 2 ? a : b,
      );
      if (edge) {
        if ((c === -1 || r === -1) && (i + 10) % 3 !== 0)
          model("pine", x, y, z, 0.6 + Math.abs(i % 4) * 0.095);
        else
          for (let k = 0; k < 3; k++)
            box(
              x + Math.cos(k * 8 + i) * 0.25,
              y + 0.045,
              z + Math.sin(k * 7 + i) * 0.26,
              0.12,
              0.09,
              0.12,
              k === 1 ? "#ffd461" : "#42935e",
            );
        continue;
      }
      pads[i] = pad;
      if (sites.includes(i)) {
        if (zone === "mosaic") pad.material = paint("#519db5");
        else
          props[i] = model(
            zone === "harvest" ? "carrot" : "relay",
            x + 0.08,
            0,
            z - 0.04,
            zone === "harvest" ? 1.13 : 0.8,
          );
      }
      if (zone === "forge")
        columns[i] = box(x, 0, z, 0.48, 0.1, 0.48, "#ffb43d");
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 96;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#1a2032bb";
      ctx.beginPath();
      ctx.arc(48, 48, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "white";
      ctx.font = "bold 56px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(String(i), 48, 67);
      const tex = new T.CanvasTexture(canvas);
      tex.colorSpace = T.SRGBColorSpace;
      const sprite = new T.Sprite(
        new T.SpriteMaterial({ map: tex, depthWrite: false }),
      );
      sprite.scale.setScalar(0.35);
      sprite.position.set(x - 0.27, 0.15, z + 0.26);
      scene.add(sprite);
      decals.push(sprite);
    }
  const pip = model("pip", -mid, 0, mid, 0.82);
  let raf = 0,
    angle = 0.48,
    target = 0.48,
    px = -mid,
    pz = mid;
  function draw() {
    const dx = px - pip.position.x,
      dz = pz - pip.position.z;
    pip.position.x += dx * 0.32;
    pip.position.z += dz * 0.32;
    if (Math.abs(dx) + Math.abs(dz) > 0.02) pip.rotation.y = Math.atan2(dx, dz);
    pip.position.y = Math.min(0.13, Math.hypot(dx, dz) * 0.3);
    angle += (target - angle) * 0.24;
    camera.position.set(10 * Math.sin(angle), 10, 10 * Math.cos(angle));
    camera.lookAt(0, -0.18, 0);
    renderer.render(scene, camera);
    if (Math.abs(dx) + Math.abs(dz) + Math.abs(angle - target) > 0.001)
      raf = requestAnimationFrame(draw);
  }
  function redraw() {
    cancelAnimationFrame(raf);
    draw();
  }
  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = el;
    if (!w || !h) return;
    renderer.setSize(w, h);
    const height = Math.max((n + 2) * 1.16, ((n + 2) * 1.44 * h) / w, 5);
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.right = (height * w) / h / 2;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    redraw();
  });
  resize.observe(el);
  return {
    update({ frame, path, turn }: State) {
      target = 0.48 + (turn * Math.PI) / 2;
      px = (frame.cell % n) - mid;
      pz = Math.floor(frame.cell / n) - mid;
      const visited = path.slice(0, frame.count);
      pads.forEach((p, i) => {
        const hit = zone === "forge" ? i < frame.count : visited.includes(i);
        p.material = paint(
          hit
            ? zone === "mosaic"
              ? "#ffdc54"
              : "#6ebc76"
            : zone === "mosaic" && sites.includes(i)
              ? "#519db5"
              : (i + Math.floor(i / n)) % 2
                ? a
                : b,
        );
        if (props[i]) props[i].visible = !hit;
        if (columns[i]) {
          const col = columns[i];
          col.visible = hit;
          col.scale.y = 0.08 + Math.min(1.6, (path[i] || 0) * 0.16);
          col.position.y = col.scale.y / 2;
        }
      });
      redraw();
    },
    dispose() {
      resize.disconnect();
      cancelAnimationFrame(raf);
      cube.dispose();
      models.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      ink.dispose();
      decals.forEach((s) => {
        s.material.map?.dispose();
        s.material.dispose();
      });
      sun.shadow.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
export function Island(props: Board & State) {
  const host = useRef<HTMLDivElement>(null),
    engine = useRef<ReturnType<typeof build> | null>(null);
  const [flat, setFlat] = useState(false);
  const { n, zone, core, sites, kit, frame, path, turn } = props;
  useEffect(() => {
    try {
      engine.current = build(host.current!, { n, zone, core, sites, kit });
    } catch {
      setFlat(true);
    }
    return () => {
      engine.current?.dispose();
      engine.current = null;
    };
  }, [n, zone, core, sites, kit]);
  useEffect(
    () => engine.current?.update({ frame, path, turn }),
    [frame, path, turn, n, zone, sites, core, kit],
  );
  return (
    <div
      className="island"
      ref={host}
      role="img"
      aria-label={`Pip at tile ${frame.cell}, ${frame.count} actions complete`}
    >
      {flat && (
        <div
          className="flat"
          style={{ gridTemplateColumns: "repeat(" + n + ",1fr)" }}
        >
          {Array.from({ length: n * n }, (_, i) => (
            <span key={i}>
              {i}{" "}
              {frame.cell === i
                ? "🤖"
                : zone === "forge"
                  ? i < frame.count
                    ? path[i]
                    : ""
                  : path.slice(0, frame.count).includes(i)
                    ? "✓"
                    : sites.includes(i)
                      ? zone === "harvest"
                        ? "🥕"
                        : "◆"
                      : ""}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
export type { Kit };
