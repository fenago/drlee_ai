"use client";

import { useEffect, useRef } from "react";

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
const frag = `
precision mediump float; varying vec3 c; varying float a;
void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(c*a*smoothstep(1.,.1,d),0.); }`;

/** A living brain. `grow` runs 0 to 1: how much of it has woken up. */
export default function Brain({ grow, className = "" }: { grow: number; className?: string }) {
  const el = useRef<HTMLCanvasElement>(null);
  const goal = useRef(grow);
  goal.current = grow;

  useEffect(() => {
    const canvas = el.current!;
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    const prog = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      gl.attachShader(prog, sh);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, points(), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, "p");
    const q = gl.getAttribLocation(prog, "q");
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(q);
    gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 20, 12);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.clearColor(0, 0, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const at = { t: u("t"), grow: u("grow"), ratio: u("ratio"), px: u("px"), zoom: u("zoom") };

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let now = goal.current;
    let time = 0;
    let last = 0;
    let frame = 0;
    const draw = (ms: number) => {
      const dt = Math.min(0.05, (ms - last) / 1000 || 0);
      last = ms;
      if (!still) time += dt;
      now += (goal.current - now) * (still ? 1 : Math.min(1, dt * 2.5));
      const scale = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(canvas.clientWidth * scale);
      const h = Math.round(canvas.clientHeight * scale);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      const ratio = w / h;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(at.t, time);
      gl.uniform1f(at.grow, now);
      gl.uniform1f(at.ratio, ratio);
      gl.uniform1f(at.zoom, Math.min(1.05, ratio * 0.82));
      gl.uniform1f(at.px, Math.max(1, (Math.min(w, h) / 560) * 1.15));
      gl.drawArrays(gl.POINTS, 0, COUNT);
      frame = requestAnimationFrame(draw);
    };
    // Only runs while you can see it.
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) frame = requestAnimationFrame(draw);
    });
    seen.observe(canvas);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas ref={el} aria-hidden="true" className={className} />;
}
