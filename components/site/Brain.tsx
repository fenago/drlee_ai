"use client";

import { useEffect, useRef } from "react";
import { startCloud } from "./cloud";

const COUNT = 46000;

// A brain made of points: two folded halves, a cerebellum and a stem. [x, y, z, brightness, seed] per point.
function points() {
  let s = 7;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0), s / 4294967296);
  const normal = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.283 * rnd());
  const dir = () => {
    const v = [normal(), normal(), normal()];
    const l = Math.hypot(v[0], v[1], v[2]);
    return v.map((n) => n / l);
  };
  const out = new Float32Array(COUNT * 5);
  let n = 0;
  const put = (x: number, y: number, z: number, b: number) => {
    out.set([x, y, z, b, rnd()], n++ * 5);
  };
  const main = Math.floor(COUNT * 0.88);
  while (n < main) {
    const [x, y, z] = dir();
    const w = (a: number, b: number, c: number, f: number, p: number) =>
      Math.abs(Math.sin(f * (a * x + b * y + c * z) + p + 1.7 * Math.sin(3.1 * y + 2.3 * z + p) + 1.3 * Math.sin(4.3 * x - 2.1 * z)));
    const fold = w(0.3, 1, 0.5, 9, 0) * 0.5 + w(0.9, -0.3, 0.8, 11, 2) * 0.5;
    const b = Math.pow(Math.min(1, Math.max(0.04, (fold - 0.15) * 1.5)), 1.6);
    if (rnd() > 0.25 + 0.75 * b) continue;
    const r = 0.93 + 0.11 * fold;
    let X = x * 0.74 * r;
    let Y = y * 0.78 * r;
    const Z = z * 1.05 * r;
    if (Y < -0.3) Y = -0.3 + (Y + 0.3) * 0.45;
    if (y > 0) Y -= 0.1 * Math.max(0, -z) + 0.12 * Math.exp(-((X / 0.06) ** 2));
    X += Math.sign(x) * 0.035;
    put(X, Y, Z, b);
  }
  const back = Math.floor(COUNT * 0.97);
  while (n < back) {
    const [x, y, z] = dir();
    put(x * 0.42, y * 0.23 - 0.47, z * 0.3 - 0.62, Math.abs(Math.sin(y * 26)) * 0.8);
  }
  while (n < COUNT) {
    const t = rnd();
    const a = rnd() * 6.283;
    put(Math.cos(a) * 0.1 * (1.2 - t * 0.5), -0.42 - t * 0.46, Math.sin(a) * 0.1 - 0.3 - t * 0.14, 0.35);
  }
  return out;
}

const vert = `
attribute vec3 p; attribute vec2 q;
uniform float t, grow, ratio, px, zoom;
varying vec3 c; varying float a;
void main(){
  float y=1.15+t*.16, cy=cos(y), sy=sin(y), cp=cos(.16), sp=sin(.16);
  vec3 r=vec3(cy*p.x+sy*p.z,p.y,-sy*p.x+cy*p.z);
  r=vec3(r.x,cp*r.y-sp*r.z,sp*r.y+cp*r.z);
  float f=3.2/(3.2-r.z), d=clamp((r.z+1.)*.5,0.,1.);
  gl_Position=vec4(r.x*f*zoom/ratio,(r.y+.08)*f*zoom,0.,1.);
  float awake=smoothstep(q.y-.06,q.y+.06,grow);
  // thoughts: bright rings that travel through the folds
  float fire=0.;
  for(int i=0;i<4;i++){
    float k=float(i), life=fract(t*.22+k*.25), id=floor(t*.22+k*.25)+k*7.;
    vec3 o=normalize(vec3(sin(id*12.9),cos(id*7.3),sin(id*4.1)))*.85;
    float ring=distance(p,o)-life*1.6;
    fire+=exp(-ring*ring*90.)*(1.-life);
  }
  float h=clamp(r.x*.5+r.y*.35+.5,0.,1.);
  vec3 pink=vec3(1.,.36,.68), iris=vec3(.40,.34,1.), aqua=vec3(.38,.85,1.);
  c=h<.5?mix(pink,iris,h*2.):mix(iris,aqua,h*2.-1.);
  c=mix(c,vec3(1.),clamp(fire*.6*awake,0.,.8));
  a=(.10+.95*pow(d,1.6))*(q.x*mix(.10,1.05,awake)+.05*awake+fire*awake*grow*.9);
  gl_PointSize=px*(1.2+1.5*d+fire*awake*1.6);
}`;
export const frag = `
precision mediump float; varying vec3 c; varying float a;
void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(c*a*smoothstep(1.,.1,d),0.); }`;

const step = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
const CP = Math.cos(0.16);
const SP = Math.sin(0.16);
const rings = new Float32Array(16);
let ringsAt = -1;

// The same math as the shader above, for computers without graphics acceleration.
function place(d: Float32Array, i: number, t: number, grow: number, out: Float32Array) {
  if (ringsAt !== t) {
    ringsAt = t;
    for (let k = 0; k < 4; k++) {
      const turn = t * 0.22 + k * 0.25;
      const id = Math.floor(turn) + k * 7;
      const v = [Math.sin(id * 12.9), Math.cos(id * 7.3), Math.sin(id * 4.1)];
      const l = Math.hypot(v[0], v[1], v[2]) / 0.85;
      rings.set([v[0] / l, v[1] / l, v[2] / l, turn - Math.floor(turn)], k * 4);
    }
  }
  const x = d[i];
  const y = d[i + 1];
  const z = d[i + 2];
  const cy = Math.cos(1.15 + t * 0.16);
  const sy = Math.sin(1.15 + t * 0.16);
  const X = cy * x + sy * z;
  const z1 = -sy * x + cy * z;
  const Y = CP * y - SP * z1;
  const Z = SP * y + CP * z1;
  const f = 3.2 / (3.2 - Z);
  const near = Math.min(1, Math.max(0, (Z + 1) / 2));
  const awake = step(d[i + 4] - 0.06, d[i + 4] + 0.06, grow);
  let fire = 0;
  if (awake > 0)
    for (let k = 0; k < 16; k += 4) {
      const r = Math.sqrt((x - rings[k]) ** 2 + (y - rings[k + 1]) ** 2 + (z - rings[k + 2]) ** 2) - rings[k + 3] * 1.6;
      if (r < 0.25 && r > -0.25) fire += Math.exp(-r * r * 90) * (1 - rings[k + 3]);
    }
  const h = Math.min(1, Math.max(0, X * 0.5 + Y * 0.35 + 0.5));
  const m = h < 0.5 ? h * 2 : h * 2 - 1;
  const w = Math.min(0.8, fire * 0.6 * awake);
  const a = (0.1 + 0.95 * Math.pow(near, 1.6)) * (d[i + 3] * (0.1 + 0.95 * awake) + 0.05 * awake + fire * awake * grow * 0.9);
  const mix = (p: number, q: number, s: number) => {
    const c = h < 0.5 ? p + (q - p) * m : q + (s - q) * m;
    return (c + (1 - c) * w) * a;
  };
  out[0] = X * f;
  out[1] = (Y + 0.08) * f;
  out[2] = mix(1, 0.4, 0.38);
  out[3] = mix(0.36, 0.34, 0.85);
  out[4] = mix(0.68, 1, 1);
}

/** A living brain. `grow` runs 0 to 1: how much of it has woken up. */
export default function Brain({ grow, className = "" }: { grow: number; className?: string }) {
  const el = useRef<HTMLCanvasElement>(null);
  const goal = useRef(grow);
  goal.current = grow;
  useEffect(
    () => startCloud(el.current!, { vert, frag, data: points(), attrs: [["p", 3], ["q", 2]], zoom: (r) => Math.min(1.05, r * 0.82), place }, goal),
    []
  );
  return <canvas ref={el} aria-hidden="true" className={`bg-contain bg-center bg-no-repeat ${className}`} style={{ backgroundImage: "url(" + "/covers/the-making-of-a-mind.webp" + ")" }} />;
}
