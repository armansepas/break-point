import * as T from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";

export function coast(scene: T.Scene) {
  const path = "/drift/materials/";
  const loader = new T.TextureLoader();
  const loaded: T.Texture[] = [];
  function surface(name: string, repeat: number, normal = false) {
    const map = loader.load(path + name + ".jpg");
    if (!normal) map.colorSpace = T.SRGBColorSpace;
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.anisotropy = 4;
    map.repeat.setScalar(repeat);
    loaded.push(map);
    return map;
  }
  let closed = false;
  const sky = new HDRLoader().load(path + "sky.hdr", (texture) => {
    if (closed) {
      texture.dispose();
      return;
    }
    texture.mapping = T.EquirectangularReflectionMapping;
    scene.background = scene.environment = texture;
    scene.backgroundIntensity = 0.64;
    scene.environmentIntensity = 0.6;
  });
  const iron = surface("green_metal_rust", 1);
  const timber = surface("weathered_brown_planks", 1);
  const turf = new T.MeshStandardMaterial({
    vertexColors: true,
    map: surface("forest_ground_04", 49),
    normalMap: surface("forest_ground_04-normal", 49, true),
    normalScale: new T.Vector2(0.48, 0.48),
  });
  const metal = new T.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.48,
    roughness: 0.55,
    bumpMap: iron,
    bumpScale: 0.12,
    map: iron,
  });
  metal.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      `
      vec3 patina=texture2D(map,vMapUv).rgb;
      diffuseColor.rgb*=mix(vec3(0.48),vec3(1.26),smoothstep(0.015,0.46,dot(patina,vec3(.25,.6,.15))));
    `,
    );
  };
  const wood = new T.MeshStandardMaterial({ map: timber, roughness: 0.88 });
  const wall = new T.MeshStandardMaterial({
    map: surface("old_stone_wall", 2),
    normalMap: surface("old_stone_wall-normal", 2, true),
  });
  const roof = new T.MeshStandardMaterial({
    map: surface("grey_roof_tiles", 2),
  });
  const stone = new T.MeshStandardMaterial({
    map: surface("old_stone_wall", 1),
  });
  const sea = new T.MeshStandardMaterial({
    roughness: 0.21,
    metalness: 0.27,
    color: 0x365a5d,
  });
  const phase = { value: 0 };
  sea.onBeforeCompile = (shader) => {
    shader.uniforms.tide = phase;
    shader.vertexShader =
      "varying vec3 tidePoint;\n" +
      shader.vertexShader.replace(
        "#include <worldpos_vertex>",
        `#include <worldpos_vertex>
 tidePoint=(modelMatrix*vec4(transformed,1.)).xyz;`,
      );
    shader.fragmentShader =
      "varying vec3 tidePoint;uniform float tide;\n" +
      shader.fragmentShader.replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
 vec2 p=tidePoint.xz;
 p+=.29*vec2(sin(p.x*1.2+p.y*.67+tide*.45),cos(p.y*.8-p.x*.74+tide*.17));
 float w=sin(3.2*p.x+1.45*p.y+tide)+.45*cos(7.8*p.y+tide*1.8+sin(p.x*5.));
 float v=cos(2.7*p.y-1.65*p.x+tide*1.1)+sin(11.*p.x+sin(p.y*3.)-tide*1.7)*.38;
 normal=normalize(mat3(viewMatrix)*vec3(.067*w,1.,.05*v));`,
      );
  };
  return {
    turf,
    metal,
    wood,
    wall,
    roof,
    stone,
    sea,
    phase,
    dispose() {
      closed = true;
      sky.dispose();
      loaded.forEach((t) => t.dispose());
    },
  };
}

// Uneven whorls of branches taper toward the crown. A grove shares this mesh.
export function fir() {
  const positions: number[] = [],
    colors: number[] = [];
  for (let j = 0; j < 92; j++) {
    const t = j / 92,
      a = j * 2.4,
      height = 0.14 + t * 0.84,
      spread = (1 - t) * (0.62 + 0.36 * Math.cos(j * 13));
    const point = (angle: number, r: number, y: number) => [
      Math.cos(angle) * r,
      y,
      Math.sin(angle) * r,
    ];

    const shade = 0.68 + 0.23 * Math.sin(51 * j);
    for (const side of [-1, 1]) {
      for (let n = 0; n < 4; n++) {
        const f = (n + 1) / 5;
        const edge = point(
          a + side * (0.27 + 0.1 * Math.sin(j + n)),
          spread * (f + 0.121),
          height - (0.045 + 0.045 * f) * (1 - t),
        );
        const v = point(
          a,
          spread * (f - 0.175),
          height + (0.1 - 0.16 * f) * (1 - t),
        );
        const w = point(
          a,
          spread * (f + 0.18),
          height + (0.056 - 0.16 * f) * (1 - t),
        );
        positions.push(...w, ...v, ...edge);
        colors.push(shade, shade, shade, 0.38, 0.41, 0.39, 0.7, 0.72, 0.69);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}
