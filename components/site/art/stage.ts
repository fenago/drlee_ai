export const TAU = Math.PI * 2;
export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const ease = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const hash = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/** Turns the room, adds perspective and writes one point. */
export function camera(out: Float32Array) {
  let i = 0, cy = 1, sy = 0, cp = 1, sp = 0;
  return {
    aim(yaw: number, pitch: number) { i = 0; cy = Math.cos(yaw); sy = Math.sin(yaw); cp = Math.cos(pitch); sp = Math.sin(pitch); },
    put(x: number, y: number, z: number, r: number, g: number, b: number, a: number, size = 1.6) {
      const X = cy * x + sy * z;
      const z1 = -sy * x + cy * z;
      const Y = cp * y - sp * z1;
      const Z = sp * y + cp * z1;
      const f = 3.4 / (3.4 - Z);
      const k = a * (0.35 + 0.65 * clamp((Z + 1) / 2));
      out[i] = X * f; out[i + 1] = Y * f; out[i + 2] = r * k; out[i + 3] = g * k; out[i + 4] = b * k; out[i + 5] = size * f;
      i += 6;
    },
  };
}
export interface Live { count: number; make: (out: Float32Array) => (t: number, grow: number) => void }
