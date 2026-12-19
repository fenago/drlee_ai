// More flagship pictures. Each one acts out what its masterclass is about.
import { dice, mix } from "./solid";
import { colors, ramp } from "./shapes";
import { Live, TAU, camera, clamp, ease, hash } from "./stage";

type P3 = [number, number, number];
const grey = 0.42;

// A network learning to see: sparks run through the layers, and a heart comes into focus at the far end.
const dl: Live = {
  count: 34 * 130 + 220 * 60 + 18 * 16 * 34,
  make(out) {
    const cam = camera(out), tone = ramp(colors("dl", "models")), r = dice(31);
    const layers: P3[][] = [[3, 4], [3, 3], [3, 3], [2, 2]].map(([w, h], k) => Array.from({ length: w * h }, (_, i): P3 => [-1.2 + k * 0.5, (Math.floor(i / w) - (h - 1) / 2) * 0.36, ((i % w) - (w - 1) / 2) * 0.36]));
    const nodes = layers.flatMap((l, k) => l.map((p) => ({ p, k })));
    const wires = Array.from({ length: 220 }, (_, i) => { const k = i % 3; return { a: layers[k][Math.floor(r() * layers[k].length)], b: layers[k + 1][Math.floor(r() * layers[k + 1].length)], k, s: r() }; });
    const ball = Array.from({ length: 130 }, (_, i): P3 => { const u = 1 - (2 * (i + 0.5)) / 130, a = i * 2.39996, q = Math.sqrt(1 - u * u); return [q * Math.cos(a), u, q * Math.sin(a)]; });
    const bits = Float32Array.from({ length: 220 * 60 * 2 + 18 * 16 * 34 * 2 }, () => r());
    const heart = (x: number, y: number) => { const X = x * 1.25, Y = y * 1.2 + 0.1; const q = X * X + Y * Y - 0.42; return q * q * q - X * X * Y * Y * Y < 0 ? 1 : 0; };
    return (t, grow) => {
      const g = ease(0.05, 1, grow), go = (t * 0.55) % 1.35, yaw = -0.45 + Math.sin(t * 0.25) * 0.3, face = [Math.cos(yaw * 0.75), Math.sin(yaw * 0.75)];
      cam.aim(yaw, 0.16);
      for (const { p, k } of nodes) {
        const hit = Math.exp(-(((go - k * 0.28) * 7) ** 2)) * (0.35 + 0.65 * g), s = 0.07 + 0.022 * hit, w = hit * 0.6;
        for (const b of ball) cam.put(p[0] + b[0] * s, p[1] + b[1] * s, p[2] + b[2] * s, mix(tone(p[0], p[1], 0), 1, w), mix(tone(p[0], p[1], 1), 1, w), mix(tone(p[0], p[1], 2), 1, w), 0.6 + hit * 1.1, 1.7);
      }
      wires.forEach(({ a, b, k, s }, n) => {
        const strong = mix(0.18 + 0.12 * Math.sin(t * 6 + n), s > 0.6 ? 0.55 : 0.1, g), j = 0.012 * (1 - g);
        for (let i = 0; i < 60; i++) {
          const q = (n * 60 + i) * 2, u = bits[q], x = mix(a[0], b[0], u), y = mix(a[1], b[1], u), run = Math.exp(-(((go - (k + u) * 0.28) * 14) ** 2)) * (s > 0.6 || g < 0.5 ? 1 : 0.25);
          cam.put(x, y + (bits[q + 1] - 0.5) * j, mix(a[2], b[2], u), mix(tone(x, y, 0), 1, run * 0.7), mix(tone(x, y, 1), 1, run * 0.7), mix(tone(x, y, 2), 1, run * 0.7), strong * 0.55 + run * 1.1, 1.2 + run);
        }
      });
      const base = 220 * 60 * 2, land = Math.exp(-(((go - 1.02) * 5) ** 2));
      for (let c = 0; c < 18 * 16; c++) {
        const x = ((c % 18) - 8.5) / 8.5, y = (Math.floor(c / 18) - 7.5) / 7.5, want = heart(x, y), noise = hash(c, Math.floor(t * 5)), on = mix(noise * noise * 0.8, want, ease(0.1, 0.95, grow));
        for (let i = 0; i < 34; i++) {
          const q = base + (c * 34 + i) * 2, w = land * on * 0.4;
          const along = x * 0.62 + (bits[q + 1] - 0.5) * 0.058;
          cam.put(0.98 + along * face[0], y * 0.66 + (bits[q] - 0.5) * 0.07, along * face[1], mix(1, 1, w), mix(mix(0.4, 0.36, on), 1, w), mix(0.75, 1, w), 0.05 + on * (1.15 + land * 0.5), 1.6);
        }
      }
    };
  },
};

// Thinking it through: it tries branches, backs out of the dead ends, and lights the one that works.
const reason: Live = ((): Live => {
  const kids = [3, 3, 2, 2], deep = 4; // 66 branches, 36 ends
  return {
    count: 66 * 300 + 36 * 40 + 1500,
    make(out) {
      const cam = camera(out), tone = ramp(colors("reason", "models")), r = dice(12);
      const edges: { a: P3; b: P3; d: number; good: boolean; s: number }[] = [];
      const leaves: { p: P3; good: boolean; s: number }[] = [];
      const answer = [1, 2, 0, 1];
      const go = (a: P3, d: number, ok: boolean, spin: number): void => {
        if (d === deep) return void leaves.push({ p: a, good: ok, s: r() });
        for (let k = 0; k < kids[d]; k++) {
          const t = spin + (k / kids[d]) * TAU + r() * 0.7, R = [0.46, 0.28, 0.17, 0.11][d], good = ok && k === answer[d];
          const b: P3 = [a[0] + 0.56 - d * 0.02, a[1] + R * Math.sin(t), a[2] + R * Math.cos(t)];
          edges.push({ a, b, d, good, s: r() });
          go(b, d + 1, good, t + 1);
        }
      };
      go([-1.12, 0, 0], 0, true, 0.6);
      const bits = Float32Array.from({ length: 66 * 300 * 3 + 4500 }, () => r());
      return (t, grow) => {
        cam.aim(Math.sin(t * 0.3) * 0.55, 0.14);
        const think = ease(0.12, 0.55, grow), sure = ease(0.5, 1, grow), loop = (t * 0.42) % 3.2, reach = Math.min(1, loop / 1.1) * 4.2, found = ease(1.1, 1.5, loop) * (1 - ease(2.95, 3.2, loop));
        edges.forEach(({ a, b, d, good, s }, n) => {
          const blurt = d === 0 ? n === 0 : n === 1 || n === 2 || n === 3;
          for (let i = 0; i < 300; i++) {
            const q = (n * 300 + i) * 3, u = bits[q], at = d + u, tip = Math.exp(-(((at - reach - (s - 0.5) * 0.5) * 4.5) ** 2)) * think * (1 - found), seen = at < reach ? 1 : 0;
            const win = good ? found * sure : 0, w = Math.min(1, tip * 0.3 + win * 0.8), fat = 0.008 + win * 0.034;
            const x = mix(a[0], b[0], u), y = mix(a[1], b[1], u), al = mix(blurt ? 0.9 : 0.1, 0.13 + seen * 0.16 * (1 - found * 0.45 * sure), think) + tip * 0.45 + win * 1.1;
            const red = (1 - think) * (blurt ? 1 : 0);
            cam.put(x, y + (bits[q + 1] - 0.5) * fat, mix(a[2], b[2], u) + (bits[q + 2] - 0.5) * fat, mix(tone(x, y, 0), 1, Math.max(w, red)), mix(mix(tone(x, y, 1), 1, w), 0.25, red), mix(mix(tone(x, y, 2), 1, w), 0.25, red), al, 1.3 + win * 1.1 + tip * 0.6);
          }
        });
        const base = 66 * 300 * 3;
        leaves.forEach(({ p, good, s }) => {
          const out2 = seenLeaf(reach, s) * think, no = good ? 0 : out2 * (1 - 0.6 * found);
          for (let i = 0; i < 40; i++) { // a small x on every dead end
            const u = (i % 20) / 19 - 0.5, k = i < 20 ? 1 : -1, z = 0.05;
            cam.put(p[0] + 0.03, p[1] + u * z * k, p[2] + u * z, 1, 0.35, 0.35, no * 0.8, 1.3);
          }
          if (good)
            for (let i = 0; i < 1500; i++) {
              const q = base + i * 3, u = bits[q] * 2 - 1, a = bits[q + 1] * TAU, v = Math.sqrt(1 - u * u), R = 0.1 * (0.5 + 0.5 * found) * (bits[q + 2] < 0.75 ? 1 : 1 + 1.6 * Math.abs(Math.sin(a * 4)) ** 6);
              cam.put(p[0] + R * v * Math.cos(a), p[1] + R * u, p[2] + R * v * Math.sin(a), 1, 0.95, 0.75, (0.08 + found * 0.9) * sure, 1.5);
            }
        });
      };
    },
  };
})();
const seenLeaf = (reach: number, s: number) => (reach > 3.9 + s * 0.3 ? 1 : 0);

// The tricks behind the giants, floating apart, then locked together into one small running engine.
const frontier: Live = {
  count: 6 * 3400 + 4200 + 8 * 300,
  make(out) {
    const cam = camera(out), tone = ramp(colors("frontier", "models")), r = dice(44);
    const parts = Array.from({ length: 6 }, (_, k) => ({ R: 0.3 + k * 0.108, w: 0.06 - k * 0.003, tilt: k * 1.07, rate: (k % 2 ? -1 : 1) * (0.95 - k * 0.1), off: [Math.cos(k * 1.05 + 0.4) * 1.05, Math.sin(k * 2.1) * 0.55, Math.sin(k * 1.05 + 0.4) * 0.8] as P3 }));
    const bits = Float32Array.from({ length: (6 * 3400 + 4200 + 2400) * 3 }, () => r());
    return (t, grow) => {
      cam.aim(0.3 + Math.sin(t * 0.2) * 0.4, 0.2);
      const g = ease(0.05, 1, grow), beat = 0.5 + 0.5 * Math.sin(t * 3.2);
      parts.forEach((p, k) => {
        const lock = ease(0.1 + k * 0.1, 0.45 + k * 0.1, grow), far = 1 - lock, size = mix(0.5, 1, lock), a0 = t * mix(0.15, p.rate, lock) + k, flash = Math.exp(-(((t * 0.8 + k * 0.17) % 1) * 5)) * lock;
        const ct = Math.cos(p.tilt + a0 * 0.35), st = Math.sin(p.tilt + a0 * 0.35), cq = Math.cos(a0), sq = Math.sin(a0);
        for (let i = 0; i < 3400; i++) {
          const q = (k * 3400 + i) * 3, a = bits[q] * TAU, teeth = k % 2 ? (Math.floor((a / TAU) * 24) % 2 ? 0.032 : 0) : 0, side = bits[q + 1] < 0.5 ? -1 : 1, R = (p.R + (bits[q + 2] < 0.55 ? (bits[q + 2] < 0.28 ? 0 : 0.045 + teeth) : bits[q + 2] * 0.045)) * size;
          const h = side * p.w * 0.5 * size * (bits[q + 2] < 0.55 ? 1 : bits[q + 1] * 2 - 1), dash = k % 3 === 0 && Math.floor((a / TAU) * 40) % 3 === 0 ? 1.7 : 1;
          const x1 = R * Math.cos(a), y1 = R * Math.sin(a), y2 = ct * y1 - st * h, z2 = st * y1 + ct * h, x = cq * x1 + sq * z2, z = -sq * x1 + cq * z2;
          const X = x + p.off[0] * far, Y = y2 + p.off[1] * far + far * 0.04 * Math.sin(t + k * 2), Z = z + p.off[2] * far, w = flash * 0.5;
          cam.put(X, Y, Z, mix(tone(X + (k - 2.5) * 0.35, Y, 0), 1, w), mix(tone(X + (k - 2.5) * 0.35, Y, 1), 1, w), mix(tone(X + (k - 2.5) * 0.35, Y, 2), 1, w), (mix(0.4, 0.62, lock) + flash * 0.5) * dash, 1.5);
        }
      });
      const b0 = 6 * 3400 * 3, lit = ease(0.55, 1, grow);
      for (let i = 0; i < 4200; i++) {
        const q = b0 + i * 3, u = bits[q] * 2 - 1, a = bits[q + 1] * TAU + t * 0.9, v = Math.sqrt(1 - u * u), R = mix(0.05, 0.17 + 0.02 * beat, g) * (bits[q + 2] < 0.6 ? 1 : bits[q + 2]);
        cam.put(R * v * Math.cos(a), R * u, R * v * Math.sin(a), 1, 1, 1, 0.12 + lit * (0.45 + 0.4 * beat), 1.5);
      }
      for (let i = 0; i < 2400; i++) { // power leaving the core in rays
        const q = b0 + (4200 + i) * 3, k = i % 8, a = (k / 8) * TAU + t * 0.25, e = (k % 2 ? 0.35 : -0.3) + 0.1 * k * 0.3, u = bits[q], R = 0.18 + u * 1.05, run = Math.exp(-(((u - ((t * 0.9 + k * 0.13) % 1)) * 6) ** 2));
        cam.put(R * Math.cos(a) * Math.cos(e) + (bits[q + 1] - 0.5) * 0.012, R * Math.sin(e) + (bits[q + 2] - 0.5) * 0.012, R * Math.sin(a) * Math.cos(e), 0.8, 1, 0.95, lit * (0.06 + run * 0.9), 1.2 + run);
      }
    };
  },
};

// A canvas of static that turns into a place you remember: low tide, a crooked pier, the sun going down.
const image: Live = {
  count: 190 * 132 + 4200,
  make(out) {
    const cam = camera(out), r = dice(8);
    const W = 190, H = 132, bits = Float32Array.from({ length: W * H * 3 + 4200 * 2 }, () => r());
    const rgb = [0, 0, 0, 0];
    const posts = [[-0.1, 0.02], [0.14, -0.03], [0.36, 0.03], [0.56, -0.01], [0.74, 0.02]];
    const paint = (u: number, v: number, t: number) => {
      // u runs -1 to 1 across, v runs -1 to 1 up. Writes a color and how far it stands out.
      let R: number, G: number, B: number, z = 0;
      const sun = Math.hypot(u + 0.36, (v - 0.14) * 0.72);
      if (v > -0.06) {
        const k = clamp((v + 0.06) / 1.06);
        R = mix(1, 0.2, k ** 0.75); G = mix(0.52, 0.16, k ** 0.6); B = mix(0.3, 0.55, k ** 0.8); z = -0.12;
        const cloud = Math.sin(u * 5 + v * 9 + t * 0.06) * Math.sin(u * 2.1 - v * 17 + 1) * ease(0.15, 0.5, v);
        if (cloud > 0.25) { R = mix(R, 1, 0.5); G = mix(G, 0.5, 0.5); B = mix(B, 0.62, 0.4); }
        const glow = Math.exp(-((sun / 0.32) ** 2)); R = mix(R, 1, glow * 0.8); G = mix(G, 0.75, glow * 0.8); B = mix(B, 0.35, glow * 0.6);
        if (sun < 0.17) { R = 1; G = 0.93; B = 0.62; z = -0.04; }
      } else {
        const d = clamp((-0.06 - v) / 0.6), wave = Math.sin(v * 70 * (1.2 - d * 0.7) + Math.sin(u * 7 + t * 0.5) * 1.4 - t * 1.6), path = Math.exp(-(((u + 0.36) / (0.1 + d * 0.3)) ** 2));
        R = mix(0.16, 0.1, d); G = mix(0.3, 0.5, d); B = mix(0.6, 0.72, d); z = -0.08 + d * 0.16 + wave * 0.012;
        const s = wave > 0.35 ? 1 : 0; R = mix(R, 1, path * (0.35 + 0.6 * s)); G = mix(G, 0.72, path * (0.3 + 0.55 * s)); B = mix(B, 0.4, path * 0.5 * s); if (s && path < 0.2) { R += 0.14; G += 0.16; B += 0.14; }
        const shore = -0.64 + 0.05 * Math.sin(u * 4 + 1) + 0.02 * Math.sin(t * 0.9);
        if (v < shore) { const n = hash(Math.round(u * 95), Math.round(v * 66)); R = 0.86 + n * 0.12; G = 0.62 + n * 0.1; B = 0.4 + n * 0.08; z = 0.12; if (v > shore - 0.035) { R = 1; G = 0.96; B = 0.92; } }
      }
      const deck = 0.1 + u * -0.1 + 0.015 * Math.sin(u * 16);
      if (u > -0.2 && Math.abs(v - deck) < 0.035) { R = 0.2; G = 0.08; B = 0.16; z = 0.2; if (v > deck + 0.012) { R = 1; G = 0.6; B = 0.35; } }
      for (const [p, lean] of posts) if (v < deck && v > -0.5 - 0.1 * p && Math.abs(u - p - lean * (v + 0.4) * 2) < 0.016 + 0.006 * p) { R = 0.24; G = 0.1; B = 0.2; z = 0.2; }
      rgb[0] = R; rgb[1] = G; rgb[2] = B; rgb[3] = z;
    };
    return (t, grow) => {
      cam.aim(Math.sin(t * 0.32) * 0.42, 0.04);
      const tick = Math.floor(t * 11), g = ease(0.06, 1, grow);
      for (let i = 0; i < W * H; i++) {
        const c = i % W, l = Math.floor(i / W), u = (c / (W - 1)) * 2 - 1, v = (l / (H - 1)) * 2 - 1, q = i * 3;
        const k = ease(bits[q] * 0.75, bits[q] * 0.75 + 0.25, g), n = hash(i, tick);
        paint(u, v, t);
        const s = (1 - k) * (0.1 + 0.75 * n), far = (1 - k) * (bits[q + 1] - 0.5) * 0.5, sx = (1 - k) * (bits[q + 2] - 0.5) * 0.06;
        const tint = (o: number) => s * (0.6 + 0.4 * Math.sin(n * 40 + o * 2.1));
        cam.put(u * 1.16 + sx, v * 0.79 + sx, rgb[3] * g * 1.3 + far, rgb[0] * k + tint(0), rgb[1] * k + tint(1), rgb[2] * k + tint(2), mix(0.75, 1.15, k), mix(1.75, 2.35, k));
      }
      for (let i = 0; i < 4200; i++) { // the frame
        const q = W * H * 3 + i * 2, u = bits[q] * 2 - 1, side = i % 4, e = (bits[q + 1] - 0.5) * 0.05, x = side < 2 ? u * 1.25 : (side === 2 ? -1.25 : 1.25) + e, y = side < 2 ? (side === 0 ? -0.87 : 0.87) + e : u * 0.87;
        cam.put(x, y, 0.02 + e, 1, 0.85, 0.65, 0.5, 1.5);
      }
    };
  },
};

// A huge grey block nobody touches, and one thin bright sheet that changes everything it says.
const finetune: Live = {
  count: 21000 + 5200 + 2400,
  make(out) {
    const cam = camera(out), tone = ramp(colors("finetune", "more")), r = dice(27);
    const N = 9, S = 0.66;
    const block = Array.from({ length: 21000 }, (_, i): P3 => { const p = [r(), r(), r()].map((v) => v * 2 - 1); const a = i % 3; const snap = (v: number) => (Math.round(((v + 1) / 2) * N) / N) * 2 - 1; p[(a + 1) % 3] = snap(p[(a + 1) % 3]); if (r() < 0.75) p[(a + 2) % 3] = snap(p[(a + 2) % 3]); if (r() < 0.6) p[(a + 1) % 3] = p[(a + 1) % 3] < 0 ? -1 : 1; return p as P3; });
    const bits = Float32Array.from({ length: 7600 * 3 }, () => r());
    return (t, grow) => {
      cam.aim(0.62 + Math.sin(t * 0.24) * 0.35, 0.3);
      const slide = ease(0.1, 0.5, grow), warm = ease(0.45, 1, grow), gap = 0.09 * ease(0.05, 0.3, grow), wave = (t * 0.6) % 1.5;
      for (const p of block) {
        const x = p[0] * S + (p[0] < 0.02 ? -gap : gap), y = p[1] * S, z = p[2] * S, d = Math.abs(p[0]), reach = warm * 1.15, on = clamp((reach - d) * 4) * warm, hit = Math.exp(-(((d - wave) * 5) ** 2)) * warm;
        cam.put(x, y, z, mix(grey, tone(x, y, 0), on) + hit * 0.3, mix(grey, tone(x, y, 1), on) + hit * 0.25, mix(grey * 1.15, tone(x, y, 2), on) + hit * 0.25, 0.34 + on * 0.2 + hit * 0.45, 1.4);
      }
      const up = (1 - slide) * 1.15, pulse = 0.75 + 0.25 * Math.sin(t * 4);
      for (let i = 0; i < 5200; i++) {
        const q = i * 3, edge = i % 4 === 0, s = i % 8 < 4 ? -1 : 1, a = bits[q] * 2 - 1, b = bits[q + 1] * 2 - 1;
        const y = (edge && i % 16 < 8 ? s : a) * S * 1.1, z = (edge && i % 16 >= 8 ? s : b) * S * 1.1, line = Math.abs(Math.sin(y * 14 + t * 2) * Math.sin(z * 14)) > 0.6 ? 1.5 : 0.8;
        cam.put((bits[q + 2] - 0.5) * 0.03 + up * 0.15, y + up * 0.3, z - up * 0.95, 1, 0.78, 0.6, (edge ? 1.5 : 0.75 * line) * pulse, 1.7);
      }
      for (let i = 0; i < 2400; i++) { // new answers streaming out
        const q = (5200 + i) * 3, u = (bits[q] + t * 0.35) % 1, a = Math.floor(bits[q + 1] * 14), y = (hash(a, 3) - 0.5) * 1.1, z = (hash(a, 5) - 0.5) * 1.1, x = S + gap + u * 0.75;
        cam.put(x, y + (bits[q + 2] - 0.5) * 0.02, z, 1, 0.7, 0.75, warm * (1 - u) * 1.1, 1.8);
      }
    };
  },
};

// A crowd of identical models. One of them becomes yours.
const custom: Live = {
  count: 34 * 420 + 13000,
  make(out) {
    const cam = camera(out), tone = ramp(colors("custom", "own")), r = dice(19);
    const ball = Array.from({ length: 420 }, (_, i): P3 => { const u = 1 - (2 * (i + 0.5)) / 420, a = i * 2.39996, q = Math.sqrt(1 - u * u); return [q * Math.cos(a), u, q * Math.sin(a)]; });
    const crowd = Array.from({ length: 35 }, (_, i): P3 => [((i % 7) - 3) * 0.37, (Math.floor(i / 7) - 2) * 0.35, 0]).filter((_, i) => i !== 17);
    const skin = Array.from({ length: 13000 }, () => { const u = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - u * u); return [q * Math.cos(a), u, q * Math.sin(a), r()]; });
    // where each point lands on a big curved thumbprint, and whether it sits on a ridge
    const thumb = skin.map(() => {
      const a = r() * TAU, R = Math.sqrt(r()), x = R * Math.cos(a) * 0.62, y = R * Math.sin(a) * 0.84;
      const up = y - 0.08, d = up > 0 ? Math.hypot(x * 1.12, up * 0.92) : Math.hypot(x * 1.12, up * 0.16 * Math.exp(up * 2)) + 0.05 * up * Math.sin(x * 4);
      const cut = Math.sin(x * 31 + y * 17) * Math.sin(y * 23 - x * 9) > 0.86 ? 0 : 1; // small breaks, like real skin
      return [x, y, 0.42 * Math.sqrt(Math.max(0, 1 - R * R)) - 0.12, ease(-0.1, 0.35, Math.sin(d * 66 + 1)) * cut];
    });
    return (t, grow) => {
      cam.aim(Math.sin(t * 0.28) * 0.3, 0.08);
      const g = ease(0.08, 1, grow), back = -0.75 * g, sweep = ((t * 0.45) % 1.6) * 2 - 1.5;
      for (const c of crowd) {
        const far = Math.hypot(c[0], c[1]), push = 1 + g * 0.42 * Math.exp(-far * 1.2) + g * 0.28;
        for (const b of ball) cam.put(c[0] * push + b[0] * 0.13, c[1] * push + b[1] * 0.13, back + b[2] * 0.13, grey * 1.1, grey * 1.15, grey * 1.35, mix(0.5, 0.32, g), 1.35);
      }
      const m = ease(0.25, 0.95, grow), R = mix(0.13, 0.5, ease(0.1, 0.6, grow)), turn = Math.sin(t * 0.5) * 0.45 * g, cs = Math.cos(turn), sn = Math.sin(turn);
      skin.forEach((p, i) => {
        const q = thumb[i], k = mix(0.5, q[3], m), x = mix(p[0] * R, q[0], m), y = mix(p[1] * R, q[1], m), z = mix(p[2] * R, q[2] + 0.03 * k, m), X = cs * x + sn * z, Z = -sn * x + cs * z;
        const hit = Math.exp(-(((y - sweep) * 7) ** 2)) * g, w = hit * 0.6, on = p[3] < mix(0.032, 1, g) ? 1 : 0;
        cam.put(X, y, Z + g * 0.1, mix(mix(grey, tone(X, y, 0), g), 1, w), mix(mix(grey, tone(X, y, 1), g), 1, w), mix(mix(grey * 1.2, tone(X, y, 2), g), 1, w), on * (0.04 + k * 0.95 + hit * 0.5 * k) * mix(0.6, 1, g), 1.6);
      });
    };
  },
};

// The giant knows a little about everything. The small one knows your field, and hits every target.
const slm: Live = {
  count: 9000 + 3600 + 12 * 1150,
  make(out) {
    const cam = camera(out), tone = ramp(colors("slm", "pocket")), r = dice(51);
    const big = Array.from({ length: 9000 }, (_, i) => { const a = r() * TAU, l = Math.round(r() * 10) / 10, u = i % 2 ? r() * 2 - 1 : l * 2 - 1, A = i % 2 ? (Math.round(r() * 20) / 20) * TAU : a, q = Math.sqrt(Math.max(0, 1 - u * u)); return [q * Math.cos(A), u, q * Math.sin(A)]; });
    const bits = Float32Array.from({ length: (3600 + 12 * 1150) * 3 }, () => r());
    const aims = Array.from({ length: 12 }, (_, k): P3 => { const a = (k / 12) * TAU + 0.26; return [1.12 * Math.cos(a), 0.68 * Math.sin(a), 0.35 * Math.sin(k * 2.4)]; });
    return (t, grow) => {
      cam.aim(Math.sin(t * 0.26) * 0.42, 0.1);
      const g = ease(0.05, 1, grow), dim = mix(0.42, 0.14, g), slow = t * 0.1, cs = Math.cos(slow), sn = Math.sin(slow), hits = mix(0.4, 12.5, g);
      for (const p of big) { const x = cs * p[0] + sn * p[2], z = -sn * p[0] + cs * p[2]; cam.put(x * 0.9, p[1] * 0.86, z * 0.9, 0.55, 0.62, 0.78, dim, 1.3); }
      const R = mix(0.05, 0.17, g) * (1 + 0.04 * Math.sin(t * 3)), c2 = Math.cos(t * 0.9), s2 = Math.sin(t * 0.9);
      for (let i = 0; i < 3600; i++) { // a cut gem
        const q = i * 3, f = Math.floor(bits[q] * 8), top = f < 4 ? 1 : -1, a = ((f % 4) / 4) * TAU, b = a + TAU / 4; let u = bits[q + 1], v = bits[q + 2]; if (u + v > 1) { u = 1 - u; v = 1 - v; } if (i % 3 === 0) v = 0; else if (i % 3 === 1) u = 1 - v;
        const x = (Math.cos(a) * u + Math.cos(b) * v) * R, z = (Math.sin(a) * u + Math.sin(b) * v) * R, y = top * (1 - u - v) * R * 1.35;
        cam.put(c2 * x + s2 * z, y, -s2 * x + c2 * z, 1, 1, 0.9, 0.4 + 0.75 * g, 1.6);
      }
      aims.forEach((p, k) => {
        const order = (k * 5) % 12, on = clamp(hits - order), shot = (t * 0.7 + order * 0.083) % 1, boom = Math.exp(-(((shot - 0.45) * (shot > 0.45 ? 5 : 40)) ** 2)) * on;
        for (let i = 0; i < 1150; i++) {
          const q = (3600 + k * 1150 + i) * 3;
          if (i < 450) { const u = bits[q], run = Math.exp(-(((u - shot / 0.45) * 7) ** 2)); cam.put(p[0] * u + (bits[q + 1] - 0.5) * 0.012, p[1] * u + (bits[q + 2] - 0.5) * 0.012, p[2] * u, mix(tone(p[0] * u, p[1] * u, 0), 1, run), 1, mix(0.75, 0.9, run), on * (0.16 + run * 1.1), 1.3 + run); }
          else { const ring = i % 3, a = bits[q] * TAU, S = [0.032, 0.072, 0.112][ring] * (1 + boom * 0.35), j = (bits[q + 1] - 0.5) * 0.012; cam.put(p[0] + (S + j) * Math.cos(a), p[1] + (S + j) * Math.sin(a), p[2], mix(mix(grey, tone(p[0], p[1], 0), on), 1, boom * 0.4), mix(mix(grey, tone(p[0], p[1], 1), on), 1, boom * 0.4), mix(mix(grey, tone(p[0], p[1], 2), on), 1, boom * 0.4), 0.22 + on * 0.5 + boom * 0.7, 1.5); }
        }
      });
    };
  },
};

// One worker doing one thing at a time, then thousands of them moving at once.
const gpu: Live = {
  count: 24 * 16 * 64 + 3000,
  make(out) {
    const cam = camera(out), tone = ramp(colors("gpu", "models")), r = dice(36);
    const W = 24, H = 16, rod = Array.from({ length: W * H * 64 }, () => { const s = Math.floor(r() * 4), e = r() * 2 - 1, v = r(); const top = r() < 0.34; return [top || s < 2 ? e : s === 2 ? -1 : 1, top || s > 1 ? r() * 2 - 1 : s ? 1 : -1, top ? 1 : v]; });
    const bits = Float32Array.from({ length: 9000 }, () => r());
    return (t, grow) => {
      cam.aim(0.55 + Math.sin(t * 0.2) * 0.4, 0.52);
      const g = ease(0.04, 1, grow), lanes = Math.max(1, Math.round(mix(1, H, ease(0.05, 0.55, grow)))), all = ease(0.5, 1, grow), step = t * mix(5, 12, g);
      for (let n = 0; n < W * H; n++) {
        const c = n % W, l = Math.floor(n / W), x = (c - 11.5) * 0.088, z = (l - 7.5) * 0.088;
        const mid = Math.abs(l - 7.4) < lanes / 2 ? 1 : 0, head = (step + hash(l, 2) * 24 * g) % W, gapc = head - c, one = mid * (gapc > -0.5 && gapc < 0.5 ? 1 : gapc >= 0.5 ? Math.exp(-gapc * mix(0.55, 0.25, g)) : 0);
        const d = Math.hypot(x * 1.1, z * 1.1), surf = 0.5 + 0.5 * Math.sin(d * 7.5 - t * 4.6) * Math.sin(x * 2.2 + t * 0.7 + 1), on = mix(one, 0.25 + 0.75 * surf, all), h = 0.02 + on * mix(0.2, 0.46, all);
        const tx = x * 1.1, ty = h * 1.4 - 0.35 + z * 0.4, w = on * on * 0.35;
        const R = mix(tone(tx, ty, 0), 1, w), G = mix(tone(tx, ty, 1), 1, w), B = mix(tone(tx, ty, 2), 1, w), a = 0.2 + on * 0.75;
        for (let i = 0; i < 64; i++) { const p = rod[n * 64 + i]; cam.put(x + p[0] * 0.035, -0.2 + p[2] * h, z + p[1] * 0.035, R, G, B, a * (0.35 + 0.65 * p[2]), 1.5); }
      }
      for (let i = 0; i < 3000; i++) { // work raining in, finished work rising
        const k = i % 125, c = Math.floor(hash(k, 1) * W), l = Math.floor(hash(k, 4) * H), fall = (t * (0.5 + hash(k, 6) * 0.5) + hash(k, 8)) % 1, u = bits[i * 3] * 0.12;
        cam.put((c - 11.5) * 0.088 + (bits[i * 3 + 1] - 0.5) * 0.012, 0.95 - fall * 1.05 + u, (l - 7.5) * 0.088 + (bits[i * 3 + 2] - 0.5) * 0.012, 0.85, 1, 0.7, all * (1 - u * 7) * 0.75 * Math.min(1, fall * 6), 1.4);
      }
    };
  },
};

export const more: Record<string, Live> = { dl, reason, frontier, image, finetune, custom, slm, gpu };
