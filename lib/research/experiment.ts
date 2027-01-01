// The Lab's live experiment: a small attention scorer, score = (Wq·x)·(Wk·z)/√h, trained to copy a hidden teacher.
// Scaling Wq by c and Wk by 1/c leaves every score the same, so Noether gives a conserved balance C = |Wq|² − |Wk|².
// Plain gradient descent changes C by exactly η²(|g_q|² − |g_k|²) each step (the first-order terms cancel because
// <Wq, g_q> = <Wk, g_k>). Weight decay multiplies C by (1 − ηλ)² on top. Adam has no such law.

export type Kind = "gd" | "wd" | "adam";
type M = number[][];

function rng(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(6.283185307 * r());
const D = 8, H = 4, N = 64, S = 1 / Math.sqrt(H);
const mat = (f: () => number): M => Array.from({ length: H }, () => Array.from({ length: D }, f));
const mv = (W: M, x: number[]) => W.map((row) => row.reduce((s, w, j) => s + w * x[j], 0));
const sq = (W: M) => W.reduce((s, row) => s + row.reduce((a, v) => a + v * v, 0), 0);

export function experiment(kind: Kind, lr: number, seed: number, steps = 400) {
  const r = rng(seed * 7919);
  const tq = mat(() => gauss(r)), tk = mat(() => gauss(r));
  const X: number[][] = [], Z: number[][] = [], Yt: number[] = [];
  for (let n = 0; n < N; n++) {
    const x = Array.from({ length: D }, () => gauss(r)), z = Array.from({ length: D }, () => gauss(r));
    const a = mv(tq, x), b = mv(tk, z);
    X.push(x); Z.push(z); Yt.push(a.reduce((s, v, i) => s + v * b[i], 0) * S);
  }
  const Wq = mat(() => gauss(r) * 0.5), Wk = mat(() => gauss(r) * 0.5);
  const mq = mat(() => 0), vq = mat(() => 0), mk = mat(() => 0), vk = mat(() => 0);
  const lam = kind === "wd" ? 0.5 : 0, C0 = sq(Wq) - sq(Wk);
  let pred = 0, worst = 0;
  const meas: [number, number][] = [], prd: [number, number][] = [], loss: [number, number][] = [];
  for (let t = 1; t <= steps; t++) {
    const gq = mat(() => 0), gk = mat(() => 0);
    let L = 0;
    for (let n = 0; n < N; n++) {
      const q = mv(Wq, X[n]), k = mv(Wk, Z[n]);
      const e = (q.reduce((s, v, i) => s + v * k[i], 0) * S - Yt[n]) / N;
      L += (e * e * N) / 2;
      for (let i = 0; i < H; i++) for (let j = 0; j < D; j++) { gq[i][j] += e * S * k[i] * X[n][j]; gk[i][j] += e * S * q[i] * Z[n][j]; }
    }
    const before = sq(Wq) - sq(Wk);
    if (kind === "adam") {
      for (const [W, g, m, v] of [[Wq, gq, mq, vq], [Wk, gk, mk, vk]] as [M, M, M, M][])
        for (let i = 0; i < H; i++)
          for (let j = 0; j < D; j++) {
            m[i][j] = 0.9 * m[i][j] + 0.1 * g[i][j];
            v[i][j] = 0.999 * v[i][j] + 0.001 * g[i][j] ** 2;
            W[i][j] -= (lr * (m[i][j] / (1 - 0.9 ** t))) / (Math.sqrt(v[i][j] / (1 - 0.999 ** t)) + 1e-8);
          }
    } else {
      const f = 1 - lr * lam;
      for (const [W, g] of [[Wq, gq], [Wk, gk]] as [M, M][]) for (let i = 0; i < H; i++) for (let j = 0; j < D; j++) W[i][j] = f * W[i][j] - lr * g[i][j];
      const step = f * f * before + lr * lr * (sq(gq) - sq(gk)) - before;
      pred += step;
      const after = sq(Wq) - sq(Wk);
      worst = Math.max(worst, Math.abs(after - before - step) / Math.max(1e-300, Math.abs(after - before)));
    }
    if (t % 4 === 0 || t === 1) {
      meas.push([t, sq(Wq) - sq(Wk) - C0]);
      prd.push([t, pred]);
      loss.push([t, Math.log10(L)]);
    }
  }
  return { meas, prd, loss, worst, C0, final: sq(Wq) - sq(Wk) };
}
