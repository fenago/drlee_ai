// Small building blocks for drawing solid things out of points of light.
export type V = [number, number, number];
/** A part: how much of the cloud it gets, how bright it is, and how to pick a point on it. */
export interface Part {
  w: number;
  b: number;
  at: (r: () => number) => V;
}
const TAU = Math.PI * 2;
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** A box with bright edges and faint sides. */
export function box(x: number, y: number, z: number, w: number, h: number, d: number, b = 1, fill = 0.45): Part[] {
  const s: V = [w / 2, h / 2, d / 2];
  const len = 4 * (w + h + d);
  const area = 2 * (w * h + w * d + h * d);
  return [
    {
      w: len * 0.16,
      b,
      at: (r) => {
        const k = r() * (w + h + d);
        const a = k < w ? 0 : k < w + h ? 1 : 2;
        const p: V = [r() < 0.5 ? -s[0] : s[0], r() < 0.5 ? -s[1] : s[1], r() < 0.5 ? -s[2] : s[2]];
        p[a] = (r() * 2 - 1) * s[a];
        return add([x, y, z], p);
      },
    },
    {
      w: area * fill,
      b: b * 0.5,
      at: (r) => {
        const k = (r() * area) / 2;
        const a = k < w * h ? 2 : k < w * h + w * d ? 1 : 0;
        const p: V = [(r() * 2 - 1) * s[0], (r() * 2 - 1) * s[1], (r() * 2 - 1) * s[2]];
        p[a] = r() < 0.5 ? -s[a] : s[a];
        return add([x, y, z], p);
      },
    },
  ];
}

export function ball(x: number, y: number, z: number, r0: number, b = 1, squash: V = [1, 1, 1]): Part[] {
  return [
    {
      w: 4 * Math.PI * r0 * r0 * 0.55 + r0 * 0.12,
      b,
      at: (r) => {
        const u = r() * 2 - 1;
        const a = r() * TAU;
        const q = Math.sqrt(1 - u * u);
        return [x + r0 * q * Math.cos(a) * squash[0], y + r0 * u * squash[1], z + r0 * q * Math.sin(a) * squash[2]];
      },
    },
  ];
}

/** Anything that follows a path: wires, rings, arrows, handles. */
export function path(f: (t: number) => V, length: number, r0 = 0.02, b = 1): Part[] {
  return [
    {
      w: length * (0.16 + r0 * 3),
      b,
      at: (r) => {
        const p = f(r());
        const u = r() * 2 - 1;
        const a = r() * TAU;
        const q = Math.sqrt(1 - u * u);
        return [p[0] + r0 * q * Math.cos(a), p[1] + r0 * u, p[2] + r0 * q * Math.sin(a)];
      },
    },
  ];
}
export const line = (a: V, c: V, r0 = 0.015, b = 1) =>
  path((t) => [mix(a[0], c[0], t), mix(a[1], c[1], t), mix(a[2], c[2], t)], Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]), r0, b);

/** Turn a point that was drawn flat, lying in the x/y plane, so it faces another way. */
const face = (x: number, y: number, z: number, axis: "x" | "y" | "z", u: number, v: number, n: number): V =>
  axis === "z" ? [x + u, y + v, z + n] : axis === "y" ? [x + u, y + n, z + v] : [x + n, y + v, z + u];

export const ring = (x: number, y: number, z: number, R: number, r0 = 0.02, axis: "x" | "y" | "z" = "z", b = 1, from = 0, to = TAU) =>
  path((t) => face(x, y, z, axis, R * Math.cos(mix(from, to, t)), R * Math.sin(mix(from, to, t)), 0), R * (to - from), r0, b);

/** A can, a disc, a cone or a dome's side, depending on the two radii. */
export function can(x: number, y: number, z: number, r1: number, r2: number, h: number, axis: "x" | "y" | "z" = "y", b = 1): Part[] {
  const big = Math.max(r1, r2);
  return [
    ...ring(...face(x, y, z, axis, 0, 0, -h / 2), r1, 0.008, axis, b),
    ...ring(...face(x, y, z, axis, 0, 0, h / 2), r2, 0.008, axis, b),
    { w: TAU * ((r1 + r2) / 2) * h * 0.5, b: b * 0.6, at: (r) => { const t = r(); const a = r() * TAU; const q = mix(r1, r2, t); return face(x, y, z, axis, q * Math.cos(a), q * Math.sin(a), (t - 0.5) * h); } },
    { w: Math.PI * big * big * 0.55, b: b * 0.45, at: (r) => { const top = r() < 0.5; const a = r() * TAU; const q = Math.sqrt(r()) * (top ? r2 : r1); return face(x, y, z, axis, q * Math.cos(a), q * Math.sin(a), top ? h / 2 : -h / 2); } },
  ];
}

/** A flat outline pushed out into a solid: corner points in order. */
export function slab(pts: [number, number][], z: number, d: number, b = 1, fill = 0.5): Part[] {
  const out: Part[] = [];
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length];
    out.push(...line([p[0], p[1], z - d / 2], [q[0], q[1], z - d / 2], 0.006, b), ...line([p[0], p[1], z + d / 2], [q[0], q[1], z + d / 2], 0.006, b));
    const L = Math.hypot(p[0] - q[0], p[1] - q[1]);
    out.push({ w: L * d * 0.5, b: b * 0.6, at: (r) => { const t = r(); return [mix(p[0], q[0], t), mix(p[1], q[1], t), z + (r() - 0.5) * d]; } });
    x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
  });
  const inside = (x: number, y: number) => {
    let on = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++)
      if (pts[i][1] > y !== pts[j][1] > y && x < ((pts[j][0] - pts[i][0]) * (y - pts[i][1])) / (pts[j][1] - pts[i][1]) + pts[i][0]) on = !on;
    return on;
  };
  let area = 0;
  pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += (p[0] * q[1] - q[0] * p[1]) / 2; });
  out.push({
    w: Math.abs(area) * fill,
    b: b * 0.5,
    at: (r) => {
      for (let i = 0; i < 60; i++) {
        const x = mix(x0, x1, r());
        const y = mix(y0, y1, r());
        if (inside(x, y)) return [x, y, z + (r() < 0.5 ? -d / 2 : d / 2)];
      }
      return [pts[0][0], pts[0][1], z];
    },
  });
  return out;
}

export const move = (p: Part[], x: number, y: number, z = 0, s = 1, turn = 0, b = 1): Part[] =>
  p.map((q) => ({ w: q.w * Math.max(s, s * s), b: q.b * b, at: (r) => { const v = q.at(r); const c = Math.cos(turn); const n = Math.sin(turn); return [x + s * (c * v[0] - n * v[1]), y + s * (n * v[0] + c * v[1]), z + s * v[2]]; } }));
/** Spin a part around the upright axis. */
export const swing = (p: Part[], a: number): Part[] => p.map((q) => ({ ...q, at: (r) => { const v = q.at(r); return [Math.cos(a) * v[0] + Math.sin(a) * v[2], v[1], -Math.sin(a) * v[0] + Math.cos(a) * v[2]]; } }));
/** Tip a part toward the viewer, so you can see the top of it. */
export const tip = (p: Part[], a: number): Part[] => p.map((q) => ({ ...q, at: (r) => { const v = q.at(r); return [v[0], Math.cos(a) * v[1] - Math.sin(a) * v[2], Math.sin(a) * v[1] + Math.cos(a) * v[2]]; } }));
export const person = (x: number, y: number, z: number, s: number, b = 1): Part[] =>
  move([...ball(0, 0.34, 0, 0.17, 1), ...can(0, -0.1, 0, 0.27, 0.14, 0.42, "y", 0.9)], x, y, z, s, 0, b);
export const robot = (x: number, y: number, z: number, s: number, b = 1): Part[] =>
  move([...box(0, 0.32, 0, 0.62, 0.46, 0.46, 1), ...ball(-0.14, 0.34, 0.25, 0.07, 1.6), ...ball(0.14, 0.34, 0.25, 0.07, 1.6), ...line([0, 0.55, 0], [0, 0.74, 0], 0.012), ...ball(0, 0.79, 0, 0.055, 1.5),
    ...box(0, -0.22, 0, 0.5, 0.48, 0.34, 0.9), ...line([-0.25, -0.08, 0], [-0.46, -0.36, 0.1], 0.04), ...line([0.25, -0.08, 0], [0.46, -0.36, 0.1], 0.04), ...line([-0.14, -0.46, 0], [-0.14, -0.72, 0], 0.05), ...line([0.14, -0.46, 0], [0.14, -0.72, 0], 0.05)], x, y, z, s, 0, b);

/** Same points every time, so a page looks the same on every visit. */
export function dice(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
