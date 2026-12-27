export const groundRules = {
  spring: "Green springs heal once. Save them until you take damage.",
  spark:
    "Gold sparks give three double strikes. Grab one before a heavy fight.",
  frost: "Blue ice slows your braking. Dash to change direction.",
  briar: "Thorns slow movement. Dash across the patch.",
  steam:
    "Vents glow orange before erupting. Move off the grate before its ring fills.",
  ward: "Blue shrines erase projectiles and give two seconds of protection.",
};
export type Ground = keyof typeof groundRules;
const paths: Record<string, Ground[][]> = {
  forest: [
    ["spring"],
    ["briar", "spark"],
    ["steam", "spring"],
    ["ward", "steam"],
    ["briar", "ward"],
    ["steam", "spark"],
    ["steam", "briar"],
    ["spark", "steam"],
    ["frost", "ward"],
    ["briar", "spark", "spring"],
    ["steam", "ward", "steam"],
    ["steam", "frost", "spark"],
  ],
  temple: [
    ["ward"],
    ["frost", "spring"],
    ["steam", "spark"],
    ["briar", "spring"],
    ["spark", "ward"],
    ["frost", "steam"],
    ["spark", "steam"],
    ["steam", "briar"],
    ["frost", "ward"],
    ["frost", "spring", "steam"],
    ["briar", "steam", "ward"],
    ["frost", "steam", "steam"],
  ],
  forge: [
    ["spark"],
    ["steam", "ward"],
    ["briar", "steam"],
    ["spark", "spring"],
    ["steam", "spark"],
    ["steam", "steam"],
    ["ward", "briar"],
    ["steam", "spring"],
    ["steam", "ward"],
    ["frost", "spark", "steam"],
    ["frost", "ward", "frost"],
    ["frost", "steam", "spark"],
  ],
};
export function features(biome: string, stage: number, patrol: boolean) {
  const offset = ["forest", "temple", "forge"].indexOf(biome);
  const spots = [
    [495, 678],
    [845, 411],
    [1070, 695],
    [627, 315],
    [930, 790],
    [1235, 480],
    [795, 575],
    [490, 405],
    [1085, 255],
    [660, 745],
    [1260, 670],
    [900, 306],
  ];
  return paths[biome][stage].map((kind, i) => {
    const [x, y] =
      spots[(stage + offset * 3 + i * 5 + (patrol ? 4 : 0)) % spots.length];
    return {
      x,
      y,
      kind,
      time: 3.6 + i * 1.25,
      spent: false,
      r: kind === "steam" || kind === "frost" || kind === "briar" ? 83 : 42,
    };
  });
}
export const squadNames = ["Pouncer", "Hexer", "Sharpshooter"];
export function formation(
  stage: number,
  biome: string,
  patrol: boolean,
  heroic = false,
) {
  const offset = ["forest", "temple", "forge"].indexOf(biome);
  const points = [
    [720, 245],
    [920, 795],
    [1240, 520],
    [585, 755],
    [1065, 280],
    [840, 535],
    [420, 260],
    [1290, 730],
    [1200, 230],
    [500, 530],
    [685, 410],
    [1040, 640],
  ];
  return Array.from(
    {
      length:
        2 + Math.floor((stage + 1) / 2) + Number(patrol) + Number(heroic) * 2,
    },
    (_, i) => {
      const [x, y] =
        points[(i * 5 + stage + offset * 4 + (patrol ? 3 : 0)) % points.length];
      const type =
        i === 0
          ? 0
          : (i + stage + offset) % Math.min(3, 1 + Math.floor((stage + 1) / 2));
      return { x, y, type, frame: type * 4 + ((offset + stage + i) % 4) };
    },
  );
}

// Each boss alternates its normal fan with a marked attack. Offsets are
// relative to the location locked at windup, so a dodge always stays valid.
export const ambushes: Record<string, { tip: string; marks: number[][] }[]> = {
  forest: [
    {
      tip: "Twin roots flank your last position. Stay between them.",
      marks: [
        [-136, 0],
        [136, 0],
      ],
    },
    {
      tip: "The beacon burns a diagonal path. Run across it.",
      marks: [
        [-115, -115],
        [0, 0],
        [115, 115],
      ],
    },
    {
      tip: "Antlers branch out in a V. Dodge down through the opening.",
      marks: [
        [-210, -180],
        [-105, -90],
        [0, 0],
        [105, -90],
        [210, -180],
      ],
    },
    {
      tip: "An eclipse surrounds a safe centre. Stay still or dash out early.",
      marks: Array.from({ length: 8 }, (_, i) => [
        175 * Math.cos((i * Math.PI) / 4),
        175 * Math.sin((i * Math.PI) / 4),
      ]),
    },
  ],
  temple: [
    {
      tip: "Toll gates close above and below you. Escape sideways.",
      marks: [
        [0, -135],
        [0, 135],
      ],
    },
    {
      tip: "A tidal wall strikes your column. Run left or right.",
      marks: [
        [0, -160],
        [0, 0],
        [0, 160],
      ],
    },
    {
      tip: "Waves sweep the row on either side. Stay in the middle or move vertically.",
      marks: [
        [-275, 0],
        [-135, 0],
        [135, 0],
        [275, 0],
      ],
    },
    {
      tip: "The leviathan attacks in a cross. Dash diagonally.",
      marks: [
        [0, 0],
        [145, 0],
        [-145, 0],
        [0, 145],
        [0, -145],
      ],
    },
  ],
  forge: [
    {
      tip: "The cart hits your last position and the track to its right. Dodge left.",
      marks: [
        [0, 0],
        [150, 0],
      ],
    },
    {
      tip: "Four furnaces ignite around a safe centre. Avoid diagonal movement.",
      marks: [
        [-112, -112],
        [112, -112],
        [112, 112],
        [-112, 112],
      ],
    },
    {
      tip: "Crystal fractures spread diagonally. Move straight across the gap.",
      marks: [
        [0, 0],
        [-115, -115],
        [115, -115],
        [115, 115],
        [-115, 115],
      ],
    },
    {
      tip: "The crown seals your flanks and the ground behind you. Run up through the opening.",
      marks: [
        [0, 0],
        [-150, 0],
        [150, 0],
        [-150, 150],
        [150, 150],
        [0, 150],
      ],
    },
  ],
};

// Full-size textures follow chapter IDs. The small atlas is only for the picker.
export function landscape(biome: string, chapterId: string) {
  return `/wild/arenas/${biome}-${chapterId}.webp`;
}
