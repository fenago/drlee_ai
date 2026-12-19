"use client";

import { useEffect, useRef } from "react";
import { frag } from "./Brain";
import { startCloud } from "./cloud";

const COUNT = 42000;

// Turns a masterclass cover into points of light: brighter parts of the picture get more of them.
// Each row is x, y, depth, seed, red, green, blue.
function sample(img: HTMLImageElement) {
  const W = 480;
  const H = 270;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d", { willReadFrequently: true })!;
  x.drawImage(img, 0, 0, W, H);
  const px = x.getImageData(0, 0, W, H).data;
  const sum = new Float32Array(W * H);
  let total = 0;
  for (let i = 0; i < W * H; i++) {
    const v = Math.max(0, Math.max(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]) / 255 - 0.2);
    total += Math.pow(v, 1.5);
    sum[i] = total;
  }
  let s = 7;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0), s / 4294967296);
  const out = new Float32Array(COUNT * 7);
  for (let n = 0; n < COUNT; n++) {
    const want = rnd() * total;
    let a = 0;
    let b = W * H - 1;
    while (a < b) {
      const m = (a + b) >> 1;
      if (sum[m] < want) a = m + 1;
      else b = m;
    }
    const r = px[a * 4] / 255;
    const g = px[a * 4 + 1] / 255;
    const l = px[a * 4 + 2] / 255;
    const top = Math.max(r, g, l, 0.01);
    const lift = 0.3 + 0.7 * top;
    out.set([((a % W) + rnd() - W / 2) / (H / 2), -(Math.floor(a / W) + rnd() - H / 2) / (H / 2), (rnd() - 0.5) * 0.2, rnd(), (r / top) * lift, (g / top) * lift, (l / top) * lift], n * 7);
  }
  return out;
}

const vert = `
attribute vec3 p; attribute float s; attribute vec3 k;
uniform float t, grow, ratio, px, zoom;
varying vec3 c; varying float a;
void main(){
  float on=smoothstep(s*.8,s*.8+.2,grow);
  // before it's learned anything, every point drifts on its own
  vec3 h=fract(sin(vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))))*437.58);
  vec3 lost=vec3((h.x-.5)*3.3+sin(t*.25+h.y*6.3)*.16,(h.y-.5)*1.9+cos(t*.22+h.x*6.3)*.14,(h.z-.5)*1.2);
  vec3 q=mix(lost,p,on);
  float y=sin(t*.35)*.34, cy=cos(y), sy=sin(y);
  q=vec3(cy*q.x+sy*q.z,q.y+sin(t*.6+p.x*2.)*.012,-sy*q.x+cy*q.z);
  float f=3.4/(3.4-q.z);
  gl_Position=vec4(q.x*f*zoom/ratio,q.y*f*zoom,0.,1.);
  float wave=fract(t*.16)*5.-2.5, fire=exp(-(p.x-wave)*(p.x-wave)*26.)*on*grow;
  c=mix(k,vec3(1.),clamp(fire*.22,0.,.4));
  a=mix(.32,.44,on)+fire*.16;
  gl_PointSize=px*(1.5+1.1*clamp((q.z+.6),0.,1.2)+fire*.35);
}`;

const fract = (n: number) => n - Math.floor(n);

// The same math as the shader above, for computers without graphics acceleration.
function place(d: Float32Array, i: number, t: number, grow: number, out: Float32Array) {
  const x = d[i];
  const s = d[i + 3];
  let k = Math.min(1, Math.max(0, (grow - s * 0.8) / 0.2));
  k = k * k * (3 - 2 * k);
  let qx = x;
  let qy = d[i + 1];
  let qz = d[i + 2];
  if (k < 1) {
    const a = fract(s * 7919.17);
    const b = fract(s * 5099.71 + x * 31.7);
    const c = fract(s * 3331.3 + qy * 17.3);
    qx = ((a - 0.5) * 3.3 + Math.sin(t * 0.25 + b * 6.3) * 0.16) * (1 - k) + qx * k;
    qy = ((b - 0.5) * 1.9 + Math.cos(t * 0.22 + a * 6.3) * 0.14) * (1 - k) + qy * k;
    qz = (c - 0.5) * 1.2 * (1 - k) + qz * k;
  }
  const y = Math.sin(t * 0.35) * 0.34;
  const cy = Math.cos(y);
  const sy = Math.sin(y);
  const f = 3.4 / (3.4 + sy * qx - cy * qz);
  const wave = x - fract(t * 0.16) * 5 + 2.5;
  const fire = Math.abs(wave) < 0.5 ? Math.exp(-wave * wave * 26) * k * grow : 0;
  const w = Math.min(0.4, fire * 0.22);
  const a = 0.32 + 0.12 * k + fire * 0.16;
  out[0] = (cy * qx + sy * qz) * f;
  out[1] = (qy + Math.sin(t * 0.6 + x * 2) * 0.012) * f;
  for (let n = 0; n < 3; n++) out[2 + n] = (d[i + 4 + n] * (1 - w) + w) * a;
}

/** The cover art, alive. `grow` runs 0 to 1: scattered dust, then the finished thing. */
export default function Sculpture({ slug, grow, className = "" }: { slug: string; grow: number; className?: string }) {
  const el = useRef<HTMLCanvasElement>(null);
  const goal = useRef(grow);
  goal.current = grow;
  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    const img = new Image();
    img.onload = () => {
      if (!gone && el.current)
        stop = startCloud(el.current, { vert, frag, data: sample(img), attrs: [["p", 3], ["s", 1], ["k", 3]], zoom: (r) => Math.min(1.05, r * 0.66), place }, goal);
    };
    img.src = `/covers/${slug}.webp`;
    return () => {
      gone = true;
      stop?.();
    };
  }, [slug]);
  return <canvas ref={el} aria-hidden="true" className={`bg-contain bg-center bg-no-repeat ${className}`} style={{ backgroundImage: "url(" + `/covers/${slug}.webp` + ")" }} />;
}
