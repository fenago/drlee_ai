// The special ones. Like the brain, each of these acts out the idea instead of starting as fuzz.
import { dice, mix } from "./solid";
import { colors, ramp } from "./shapes";

const TAU = Math.PI * 2;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/** Turns the room, adds perspective and writes one point. */
function camera(out: Float32Array) {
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

// Words in space. Light runs from each word to the ones that give it meaning.
const said = ["The", "summer", "we", "moved", "my", "brother", "learned", "to", "whistle"];
const spot: [number, number, number][] = [[-1.02, 0.5, -0.08], [-0.35, 0.5, 0.06], [0.28, 0.5, -0.08], [0.88, 0.5, 0.05], [-0.88, 0.0, 0.08], [-0.23, 0.0, -0.06], [0.65, 0.0, 0.08], [-0.42, -0.5, 0], [0.18, -0.5, 0.08]];
const cares: [number, number][][] = [[[1, 1]], [[3, 0.9], [2, 0.5]], [[3, 1], [4, 0.6]], [[1, 0.9], [2, 0.8]], [[5, 1]], [[4, 0.8], [6, 0.9], [8, 0.6]], [[5, 1], [8, 0.8]], [[8, 1], [6, 0.5]], [[5, 1], [6, 0.8], [1, 0.4]]];
const llm: Live = {
  count: 27000,
  make(out) {
    const cam = camera(out), tone = ramp(colors("llm", "models")), r = dice(3);
    const PER = 2300, BEAM = 2100;
    const ink = new Float32Array(said.length * PER * 2);
    const c = document.createElement("canvas");
    c.width = 420; c.height = 110;
    const x = c.getContext("2d", { willReadFrequently: true })!;
    said.forEach((word, n) => {
      x.clearRect(0, 0, 420, 110);
      x.font = "700 64px system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fff";
      x.fillText(word, 210, 55);
      const px = x.getImageData(0, 0, 420, 110).data;
      const on: number[] = [];
      for (let i = 0; i < 420 * 110; i++) if (px[i * 4 + 3] > 120) on.push(i);
      for (let i = 0; i < PER; i++) { const k = on[Math.floor(r() * on.length)] ?? 0; ink.set([((k % 420) + r() - 210) / 325, (55 - Math.floor(k / 420) - r()) / 325], (n * PER + i) * 2); }
    });
    // short words have the same number of points in less space, so turn them down
    const even = said.map((w) => 0.55 + 0.45 * Math.min(1, (w.length - 1) / 5));
    const bits = Float32Array.from({ length: (said.length * PER + 3 * BEAM) * 3 }, () => r());
    return (t, grow) => {
      cam.aim(Math.sin(t * 0.3) * 0.3, 0.06);
      const calm = ease(0.04, 0.8, grow), lit = ease(0.3, 0.9, grow);
      const turn = t / 2.1, now = Math.floor(turn) % said.length, part = turn - Math.floor(turn);
      const show = Math.min(1, part * 4) * Math.min(1, (1 - part) * 4);
      const at = spot.map((p, n) => { const a = t * 0.25 + n * 2.1; return [mix(1.0 * Math.sin(a * 0.7 + n * n), p[0], calm), mix(0.72 * Math.cos(a * 0.9 + n * 3), p[1], calm) + 0.015 * Math.sin(t + n), mix(0.9 * Math.sin(a + n * 5), p[2], calm)]; });
      for (let n = 0; n < said.length; n++) {
        const care = n === now ? 1 : cares[now].find((q) => q[0] === n)?.[1] ?? 0;
        const hot = care * show * lit, spin = (1 - calm) * Math.sin(t * 0.3 + n * 1.7) * 1.1, cs = Math.cos(spin), sn = Math.sin(spin);
        const a = (mix(0.42, 0.62, calm) + hot * 0.6) * even[n], w = hot * 0.45;
        for (let i = 0; i < PER; i++) {
          const k = (n * PER + i) * 2, u = ink[k], v = ink[k + 1], X = at[n][0] + cs * u - sn * v, Y = at[n][1] + sn * u + cs * v;
          cam.put(X, Y, at[n][2], mix(tone(X, Y, 0), 1, w), mix(tone(X, Y, 1), 1, w), mix(tone(X, Y, 2), 1, w), a, 1.5);
        }
      }
      for (let b = 0; b < 3; b++) {
        const link = cares[now][b], p = at[now], q = link ? at[link[0]] : p, s = link ? link[1] : 0;
        for (let i = 0; i < BEAM; i++) {
          const k = (said.length * PER + b * BEAM + i) * 3, u = bits[k], bow = Math.sin(u * Math.PI), j = 0.012 + 0.02 * s;
          const run = Math.exp(-(((u - ((t * 0.9) % 1)) * 7) ** 2));
          cam.put(mix(p[0], q[0], u) + (bits[k + 1] - 0.5) * j, mix(p[1], q[1], u) + 0.1 + bow * 0.2 + (bits[k + 2] - 0.5) * j, mix(p[2], q[2], u) + bow * 0.4, 1, 0.86, 0.6 + 0.4 * u, s * show * lit * (0.55 + run), 1.4 + run);
        }
      }
    };
  },
};

// A big dark room of experts. At first every light burns. Later only the few that are needed come on.
const deepseek: Live = {
  count: 175 * 160 + 8 * 420,
  make(out) {
    const cam = camera(out), tone = ramp(colors("deepseek", "models")), r = dice(9);
    const cube = Array.from({ length: 175 * 160 }, () => { const p = [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1]; const a = Math.floor(r() * 3), b = (a + 1) % 3; p[a] = p[a] < 0 ? -1 : 1; if (r() < 0.75) p[b] = p[b] < 0 ? -1 : 1; return p; });
    const bits = Float32Array.from({ length: 8 * 420 * 3 }, () => r());
    return (t, grow) => {
      cam.aim(0.5 + Math.sin(t * 0.17) * 0.75, 0.28);
      const g = ease(0.05, 1, grow), part = mix(1, 0.042, Math.pow(g, 0.45)), turn = t / 1.9, slot = Math.floor(turn), f = ease(0, 0.25, turn - slot);
      const chosen: number[] = [];
      for (let n = 0; n < 175; n++) {
        const cx = ((n % 7) - 3) * 0.3, cy = ((Math.floor(n / 7) % 5) - 2) * 0.28, cz = (Math.floor(n / 35) - 2) * 0.28;
        const on = mix(hash(n, slot - 1) < part ? 1 : 0, hash(n, slot) < part ? 1 : 0, f);
        if (hash(n, slot) < part && chosen.length < 8) chosen.push(n);
        const a = 0.085 + on * mix(0.5 + 0.2 * Math.sin(t * 5 + n * 1.7), 1.1, g), w = on * g * 0.5, s = 0.075 + on * g * 0.025;
        const R = mix(tone(cx, cy, 0), 1, w), G = mix(tone(cx, cy, 1), 1, w), B = mix(tone(cx, cy, 2), 1, w);
        for (let i = 0; i < 160; i++) { const p = cube[n * 160 + i]; cam.put(cx + p[0] * s, cy + p[1] * s, cz + p[2] * s, R, G, B, a, 1.4 + on * g * 0.6); }
      }
      const beam = ease(0.4, 1, grow) * f;
      for (let b = 0; b < 8; b++) {
        const n = chosen[b] ?? -1, q = [((n % 7) - 3) * 0.3, ((Math.floor(n / 7) % 5) - 2) * 0.28, (Math.floor(n / 35) - 2) * 0.28];
        for (let i = 0; i < 420; i++) {
          const k = (b * 420 + i) * 3, u = bits[k], out2 = i % 2 === 1, x0 = out2 ? 1.75 : -1.75, e = u * u * (3 - 2 * u);
          const run = Math.exp(-(((u - ((t * 1.1 + (out2 ? 0.5 : 0)) % 1)) * 6) ** 2));
          cam.put(mix(x0, q[0], u) + (bits[k + 1] - 0.5) * 0.015, mix(0, q[1], e) + (bits[k + 2] - 0.5) * 0.015, mix(0, q[2], e), 0.75, 0.95, 1, n < 0 ? 0 : beam * (0.5 + 1.1 * run), 1.3 + run);
        }
      }
    };
  },
};

// One flat beep that grows into a whole song.
const music: Live = {
  count: 24 * 900 + 72 * 80,
  make(out) {
    const cam = camera(out), tone = ramp(colors("music", "models")), r = dice(21);
    const spin = Float32Array.from({ length: 24 * 900 }, () => r() * TAU), up = Float32Array.from({ length: 72 * 80 * 2 }, () => r());
    const level = new Float32Array(72);
    return (t, grow) => {
      cam.aim(t * 0.12, 0.62);
      const g = ease(0.05, 1, grow), beat = Math.exp(-((t * 1.9) % 1) * 3.2), snare = Math.exp(-((t * 1.9 + 0.5) % 1) * 5);
      for (let i = 0; i < 72; i++) { const m = Math.abs(i - 36) / 36; level[i] = (0.25 + 0.75 * Math.abs(Math.sin(t * (1.1 + m * 2.3) + i * 0.9) * Math.sin(t * 0.7 + i * 0.37))) * mix(0.5 + 0.8 * beat, 0.45 + 0.7 * snare, m); }
      const beep = Math.exp(-((t * 0.9) % 1) * 5);
      for (let k = 0; k < 24; k++) {
        const R = mix(0.62, 0.1 + k * 0.033, g), m = k / 23;
        for (let i = 0; i < 900; i++) {
          const a = spin[k * 900 + i], wave = Math.sin(a * 3 + t * 2.1 + k * 0.4) * 0.5 + Math.sin(a * 5 - t * 2.9 + k * 0.7) * 0.3 + Math.sin(a * 2 + t * 1.3) * 0.4;
          const y = -0.22 + g * (0.2 * wave * (0.35 + beat) + 0.34 * Math.exp(-m * 5) * (0.4 + beat)) + (1 - g) * 0.05 * beep * Math.sin(a * 40);
          const q = R + (hash(i, k) - 0.5) * 0.016, x = q * Math.cos(a), z = q * Math.sin(a), h = clamp((y + 0.4) * 1.1), w = 0.35 * g * beat * Math.exp(-m * 3);
          cam.put(x, y, z, mix(tone(x, h - 0.3, 0), 1, w), mix(tone(x, h - 0.3, 1), 1, w), mix(tone(x, h - 0.3, 2), 1, w), mix(0.07 + 0.16 * beep, 0.62 + 0.5 * beat * (1 - m), g), 1.7);
        }
      }
      for (let b = 0; b < 72; b++) {
        const a = (b / 72) * TAU, H = g * level[b] * 0.78, x = Math.cos(a), z = Math.sin(a);
        for (let i = 0; i < 80; i++) { const k = (b * 80 + i) * 2, v = up[k], q = 1.02 + (up[k + 1] - 0.5) * 0.05, y = -0.3 + v * H; cam.put(x * q, y, z * q, tone(x, v - 0.4, 0), tone(x, v - 0.4, 1), tone(x, v - 0.4, 2), g * (0.75 + 0.6 * v), 2.1); }
      }
    };
  },
};

// A body of layers. It opens, and the parts nobody would miss come out.
const taken = [3, 7];
const surgery: Live = {
  count: 11 * 2300 + 1400,
  make(out) {
    const cam = camera(out), tone = ramp(colors("surgery", "own")), r = dice(17);
    const size = (n: number) => 0.34 + 0.34 * Math.sin(((n + 0.8) / 11.6) * Math.PI);
    const dots = Array.from({ length: 11 * 2300 }, (_, i) => {
      const n = Math.floor(i / 2300), kind = r(), a = r() * TAU, R = size(n);
      if (kind < 0.42) return [R * Math.cos(a), r() < 0.5 ? 0.032 : -0.032, R * Math.sin(a), 1];
      if (kind < 0.62) return [R * Math.cos(a), (r() - 0.5) * 0.064, R * Math.sin(a), 0.6];
      if (kind < 0.86) { const k = Math.floor(r() * 14), q = R * 0.78 * Math.sqrt(hash(k, n)), b = hash(n, k + 9) * TAU, u = r() * TAU; return [q * Math.cos(b) + 0.045 * Math.cos(u), 0.034, q * Math.sin(b) + 0.045 * Math.sin(u), 1]; }
      const q = R * Math.sqrt(r());
      return [q * Math.cos(a), 0, q * Math.sin(a), 0.45];
    });
    const spin = Float32Array.from({ length: 1400 }, () => r());
    return (t, grow) => {
      cam.aim(0.35 + t * 0.16, 0.3);
      const open = ease(0.08, 0.45, grow) * (1 - 0.72 * ease(0.55, 1, grow)), cut = ease(0.5, 0.95, grow), gap = mix(0.085, 0.134, open);
      const scan = (t * 0.33) % 2, line = (scan > 1 ? 2 - scan : scan) * 2 - 1, tall = gap * 5.2;
      for (let n = 0; n < 11; n++) {
        const out2 = taken.indexOf(n), gone = out2 >= 0 ? cut : 0, below = taken.filter((k) => k < n).length, kept = n - below * cut;
        const y0 = (kept - (10 - 2 * cut) / 2) * gap, lift = ease(0, 1, gone);
        // the removed pieces float beside the body, always on the viewer's right
        const a = 0.35 + t * 0.16, dx = (lift * 1.06 - 0.36 * cut) * Math.cos(a), dz = (lift * 1.06 - 0.36 * cut) * Math.sin(a), dy = lift * (out2 === 0 ? -0.34 : 0.36) + lift * 0.03 * Math.sin(t * 1.4 + n);
        const y = mix(y0, 0, lift) + dy, near = Math.exp(-(((y0 - line * tall) / 0.07) ** 2)) * (1 - lift);
        for (let i = 0; i < 2300; i++) {
          const p = dots[n * 2300 + i], w = near * 0.5, s = 1 - lift * 0.22, h = y * 1.1, g = lift * 0.75;
          cam.put(p[0] * s + dx, y + p[1], p[2] * s + dz, mix(mix(tone(p[0], h, 0), 1, w), 0.45, g), mix(mix(tone(p[0], h, 1), 1, w), 0.5, g), mix(mix(tone(p[0], h, 2), 1, w), 0.62, g), p[3] * (0.62 + near * 0.8) * (1 - lift * 0.15), 1.7);
        }
      }
      const sx = -0.36 * cut * Math.cos(0.35 + t * 0.16), sz = -0.36 * cut * Math.sin(0.35 + t * 0.16);
      for (let i = 0; i < 1400; i++) { const a = spin[i] * TAU, R = 0.84 + 0.012 * Math.sin(i); cam.put(R * Math.cos(a) + sx, line * tall, R * Math.sin(a) + sz, 0.5, 0.92, 1, 0.9, 1.5); }
    };
  },
};

export const live: Record<string, Live> = { llm, deepseek, music, surgery };
