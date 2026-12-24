/** Line geometry for a two-shell, water-cooled chiller. x runs along the shells, y is up, z faces the viewer. */
export type Vec = [number, number, number];
export type ChillerPart = "compressor" | "condenser" | "evaporator" | "controls";
type Line = { part: ChillerPart; a: Vec; b: Vec; normal?: Vec; weight: number };
type Pipe = { points: Vec[]; radius: number; tint: "mint" | "sky" };

const EVAP = { y: -0.72, z: 0.66, r: 0.62 };
const COND = { y: -0.66, z: -0.7, r: 0.56 };
const COMP = { y: 0.78, z: 0 };

/** Smooth curve through the points (Catmull-Rom). */
function curve(points: Vec[], steps = 10): Vec[] {
  const out: Vec[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [points[i - 1] ?? points[i], points[i], points[i + 1], points[i + 2] ?? points[i + 1]];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      out.push([0, 1, 2].map((k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t)) as Vec);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

export function buildChiller() {
  const lines: Line[] = [];

  const ring = (part: ChillerPart, x: number, y: number, z: number, r: number, weight: number, normal?: Vec, sides = 36) => {
    for (let i = 0; i < sides; i++) {
      const [t, u] = [(i / sides) * Math.PI * 2, ((i + 1) / sides) * Math.PI * 2];
      const mid = (t + u) / 2;
      lines.push({ part, a: [x, y + Math.sin(t) * r, z + Math.cos(t) * r], b: [x, y + Math.sin(u) * r, z + Math.cos(u) * r], normal: normal ?? [0, Math.sin(mid), Math.cos(mid)], weight });
    }
  };
  const cylinder = (part: ChillerPart, x0: number, x1: number, y: number, z: number, r: number, rings: number[], ribs: number) => {
    for (const x of [x0, x1]) ring(part, x, y, z, r, 1);
    for (const x of rings) ring(part, x, y, z, r, 0.6);
    for (let i = 0; i < ribs; i++) {
      const t = (i / ribs) * Math.PI * 2;
      const normal: Vec = [0, Math.sin(t), Math.cos(t)];
      lines.push({ part, a: [x0, y + normal[1] * r, z + normal[2] * r], b: [x1, y + normal[1] * r, z + normal[2] * r], normal, weight: 0.55 });
    }
  };
  const box = (part: ChillerPart, [x0, y0, z0]: Vec, [x1, y1, z1]: Vec, weight = 1) => {
    const c: Vec[] = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
    for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) {
      lines.push({ part, a: c[i], b: c[j], weight: i >= 4 || j >= 4 ? weight : weight * 0.4 });
    }
  };

  // Shells, with flanges, a tube sheet at the visible end and feet.
  for (const [part, s] of [["evaporator", EVAP], ["condenser", COND]] as const) {
    cylinder(part, -2, 2, s.y, s.z, s.r, [-1.5, -1, -0.5, 0, 0.5, 1, 1.5], 18);
    for (const x of [-2.06, 2.06]) ring(part, x, s.y, s.z, s.r + 0.09, 1);
    ring(part, 2.06, s.y, s.z, s.r + 0.09, 1, [1, 0, 0]);
    const pitch = 0.17;
    for (let row = -4; row <= 4; row++) {
      for (let col = -4; col <= 4; col++) {
        const dz = (col + (row % 2 ? 0.5 : 0)) * pitch;
        const dy = row * pitch * 0.866;
        if (Math.hypot(dy, dz) < s.r - 0.08) ring(part, 2.06, s.y + dy, s.z + dz, 0.055, 0.8, [1, 0, 0], 8);
      }
    }
    for (const x of [-1.4, 1.4]) box(part, [x - 0.12, -1.52, s.z - 0.42], [x + 0.12, s.y - s.r + 0.1, s.z + 0.42], 0.7);
  }

  // Compressor: volute, motor housing and end bell.
  cylinder("compressor", -0.95, -0.45, COMP.y, COMP.z, 0.6, [-0.7], 20);
  ring("compressor", -0.95, COMP.y, COMP.z, 0.3, 1, [-1, 0, 0]);
  ring("compressor", -0.45, COMP.y, COMP.z, 0.6, 1, [1, 0, 0]);
  cylinder("compressor", -0.45, 0.75, COMP.y, COMP.z, 0.42, [-0.2, 0.05, 0.3, 0.55], 20);
  for (const r of [0.42, 0.28, 0.12]) ring("compressor", r === 0.12 ? 0.86 : 0.75, COMP.y, COMP.z, r, 1, [1, 0, 0]);

  // Control panel with a screen.
  box("controls", [1.2, 0.05, 0.72], [1.95, 1.05, 0.98]);
  for (const [a, b] of [[[1.3, 0.5], [1.85, 0.5]], [[1.85, 0.5], [1.85, 0.95]], [[1.85, 0.95], [1.3, 0.95]], [[1.3, 0.95], [1.3, 0.5]], [[1.3, 0.34], [1.6, 0.34]], [[1.3, 0.22], [1.6, 0.22]]]) {
    lines.push({ part: "controls", a: [a[0], a[1], 0.98], b: [b[0], b[1], 0.98], weight: 1.5 });
  }
  for (const x of [1.35, 1.8]) lines.push({ part: "controls", a: [x, 0.05, 0.85], b: [x, -0.14, 0.75], weight: 1 });

  const suction = curve([[-1.45, EVAP.y + EVAP.r, EVAP.z], [-1.5, 0.35, 0.5], [-1.4, 0.74, 0.1], [-0.95, COMP.y, COMP.z]]);
  const discharge = curve([[-0.7, COMP.y + 0.1, -0.58], [-0.7, 0.5, -0.78], [-0.7, COND.y + COND.r, COND.z]]);
  const liquid = curve([[1.7, COND.y - COND.r, COND.z], [1.7, -1.42, -0.3], [1.7, -1.46, 0.3], [1.7, EVAP.y - EVAP.r, EVAP.z]]);
  const pipes: Pipe[] = [
    { points: suction, radius: 0.17, tint: "sky" },
    { points: discharge, radius: 0.13, tint: "mint" },
    { points: liquid, radius: 0.06, tint: "mint" },
  ];

  // One closed loop, in the order the refrigerant travels.
  const hot: Vec[] = [...curve([[-0.95, COMP.y, COMP.z], [-0.7, COMP.y + 0.35, 0], [-0.7, COMP.y + 0.1, -0.58]]), ...discharge, [-0.7, COND.y, COND.z], [1.7, COND.y, COND.z], ...liquid];
  const cold: Vec[] = [liquid[liquid.length - 1], [1.7, EVAP.y, EVAP.z], [-1.45, EVAP.y, EVAP.z], ...suction];
  const route = [...hot, ...cold];
  const lengths = [0];
  for (let i = 1; i < route.length; i++) lengths.push(lengths[i - 1] + Math.hypot(...route[i].map((v, k) => v - route[i - 1][k])));
  const total = lengths[lengths.length - 1];

  const flowAt = (t: number): { point: Vec; tint: "mint" | "sky" } => {
    const target = t * total;
    let i = 1;
    while (i < route.length - 1 && lengths[i] < target) i++;
    const share = (target - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1);
    return { point: route[i].map((v, k) => route[i - 1][k] + (v - route[i - 1][k]) * share) as Vec, tint: i < hot.length ? "mint" : "sky" };
  };

  const anchors: Record<ChillerPart, Vec> = {
    compressor: [-0.7, COMP.y + 0.6, COMP.z],
    controls: [1.6, 1.05, 0.98],
    evaporator: [-1.1, EVAP.y - 0.2, EVAP.z + EVAP.r - 0.03],
    condenser: [2.06, COND.y - 0.15, COND.z - 0.1],
  };
  return { lines, pipes, flowAt, anchors };
}
