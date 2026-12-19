"use client";

import { useEffect, useRef } from "react";
import { frag } from "./Brain";
import { live } from "./art/live";
import { colors, ramp, scatter, shapes } from "./art/shapes";
import { Cloud, liveAttrs, liveVert, startCloud } from "./cloud";

const COUNT = 42000;

// Each row is x, y, z, seed, red, green, blue.
function solid(id: string, track: string) {
  const rows = scatter(id, COUNT);
  const tone = ramp(colors(id, track));
  const out = new Float32Array(COUNT * 7);
  let s = 7;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0), s / 4294967296);
  for (let i = 0; i < COUNT; i++) {
    const [x, y, z, b] = [rows[i * 4], rows[i * 4 + 1], rows[i * 4 + 2], rows[i * 4 + 3]];
    out.set([x, y, z, rnd(), tone(x, y, 0) * b, tone(x, y, 1) * b, tone(x, y, 2) * b], i * 7);
  }
  return out;
}

const vert = `
attribute vec3 p; attribute float s; attribute vec3 k;
uniform float t, grow, ratio, px, zoom, halo, fade;
varying vec3 c; varying float a;
void main(){
  float on=smoothstep(s*.8,s*.8+.2,grow);
  // before it's learned anything, every point drifts on its own
  vec3 h=fract(sin(vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))))*437.58);
  vec3 lost=vec3((h.x-.5)*3.3+sin(t*.25+h.y*6.3)*.16,(h.y-.5)*1.9+cos(t*.22+h.x*6.3)*.14,(h.z-.5)*1.2);
  vec3 q=mix(lost,p,on);
  float y=sin(t*.42)*.78, cy=cos(y), sy=sin(y), cp=cos(.18), sp=sin(.18);
  q=vec3(cy*q.x+sy*q.z,q.y,-sy*q.x+cy*q.z);
  q=vec3(q.x,cp*q.y-sp*q.z,sp*q.y+cp*q.z);
  float f=3.4/(3.4-q.z), d=clamp((q.z+1.)*.5,0.,1.);
  gl_Position=vec4(q.x*f*zoom/ratio,q.y*f*zoom,0.,1.);
  float wave=fract(t*.16)*5.-2.5, fire=exp(-(p.x-wave)*(p.x-wave)*26.)*on*grow;
  c=mix(k,vec3(max(k.r,max(k.g,k.b))),fire*.35);
  a=mix(.34,.16+.62*d,on)*(1.+fire*.6)*mix(1.,.024*on,halo)*fade;
  gl_PointSize=px*(1.3+1.2*d+fire*.4)*mix(1.,8.,halo);
}`;

const fract = (n: number) => n - Math.floor(n);
const CP = Math.cos(0.18);
const SP = Math.sin(0.18);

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
  const y = Math.sin(t * 0.42) * 0.78;
  const cy = Math.cos(y);
  const sy = Math.sin(y);
  const z1 = -sy * qx + cy * qz;
  const Z = SP * qy + CP * z1;
  const f = 3.4 / (3.4 - Z);
  const near = Math.min(1, Math.max(0, (Z + 1) / 2));
  const a = (0.34 + (0.16 + 0.62 * near - 0.34) * k) * 0.9;
  out[0] = (cy * qx + sy * qz) * f;
  out[1] = (CP * qy - SP * z1) * f;
  for (let n = 0; n < 3; n++) out[2 + n] = d[i + 4 + n] * a;
}

function cloud(id: string, track: string): Cloud {
  if (live[id]) {
    const data = new Float32Array(live[id].count * 6);
    const step = live[id].make(data);
    return { vert: liveVert, frag, data, attrs: liveAttrs, zoom: (r) => Math.min(0.87, r * 0.62), frame: (t, grow) => step(t, grow) };
  }
  return { vert, frag, data: solid(id, track), attrs: [["p", 3], ["s", 1], ["k", 3]], zoom: (r) => Math.min(0.94, r * 0.66), place };
}

/** A masterclass's picture, alive. `grow` runs 0 to 1. Most start as fuzz and snap into shape; a few have a story of their own. */
export default function Sculpture({ id, track, slug, grow, className = "" }: { id: string; track: string; slug: string; grow: number; className?: string }) {
  const el = useRef<HTMLCanvasElement>(null);
  const goal = useRef(grow);
  goal.current = grow;
  useEffect(() => {
    if (shapes[id] || live[id]) return startCloud(el.current!, cloud(id, track), goal);
  }, [id, track]);
  return <canvas ref={el} aria-hidden="true" className={`bg-contain bg-center bg-no-repeat ${className}`} style={{ backgroundImage: "url(" + `/covers/${slug}.webp` + ")" }} />;
}
