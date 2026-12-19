export interface Cloud {
  vert: string;
  frag: string;
  data: Float32Array;
  /** Attribute names and sizes, in the order they sit in each row of `data`. */
  attrs: [string, number][];
  zoom: (ratio: number) => number;
  /** The same picture worked out without a graphics card: fills out[] with x, y, red, green, blue (0 to 1). */
  place?: (d: Float32Array, i: number, t: number, grow: number, out: Float32Array) => void;
  /** For pictures with a life of their own: redraws `data` every frame as rows of x, y, red, green, blue, size. */
  frame?: (t: number, grow: number, data: Float32Array) => void;
}

export const liveVert = `
attribute vec2 p; attribute vec3 k; attribute float s;
uniform float t, grow, ratio, px, zoom, halo, fade;
varying vec3 c; varying float a;
void main(){ gl_Position=vec4(p.x*zoom/ratio,p.y*zoom,0.,1.); c=k; a=mix(1.,.04,halo)*fade; gl_PointSize=px*s*mix(1.,8.,halo); }`;
export const liveAttrs: [string, number][] = [["p", 2], ["k", 3], ["s", 1]];

/** For computers with no graphics acceleration: the plain processor draws the same points. */
function drawPlain(canvas: HTMLCanvasElement, c: Cloud, goal: { current: number }) {
  const x = canvas.getContext("2d", { alpha: false });
  if (!x) return;
  const stride = c.attrs.reduce((n, a) => n + a[1], 0);
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const out = new Float32Array(5);
  let img: ImageData | undefined;
  let ink = new Uint32Array(0);
  let now = goal.current;
  let time = 0;
  let last = 0;
  let frame = 0;
  const tick = (ms: number) => {
    frame = requestAnimationFrame(tick);
    if (ms - last < 30) return; // about 30 frames a second is plenty here
    const dt = Math.min(0.05, (ms - last) / 1000);
    last = ms;
    if (!still) time += dt;
    now += (goal.current - now) * (still ? 1 : Math.min(1, dt * 2.5));
    const k = Math.min(1, 720 / (canvas.clientWidth || 1));
    const w = Math.round(canvas.clientWidth * k);
    const h = Math.round(canvas.clientHeight * k);
    if (!w || !h) return;
    if (!img || canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      img = x.createImageData(w, h);
      ink = new Uint32Array(img.data.buffer);
    }
    const px = img.data;
    ink.fill(0xff170e0b); // #0B0E17
    const zoom = c.zoom(w / h);
    c.frame?.(time, now, c.data);
    const half = h / 2;
    for (let i = 0; i < c.data.length; i += stride) {
      if (c.place) c.place(c.data, i, time, now, out);
      else for (let n = 0; n < 5; n++) out[n] = c.data[i + n];
      const X = (w / 2 + out[0] * zoom * half) | 0;
      const Y = (half - out[1] * zoom * half) | 0;
      if (X < 1 || Y < 1 || X >= w - 1 || Y >= h - 1) continue;
      const a = (Y * w + X) * 4;
      for (let n = 0; n < 5; n++) {
        const b = n === 0 ? a : n === 1 ? a - 4 : n === 2 ? a + 4 : n === 3 ? a - w * 4 : a + w * 4;
        const v = n === 0 ? 200 : 60;
        px[b] += out[2] * v;
        px[b + 1] += out[3] * v;
        px[b + 2] += out[4] * v;
      }
    }
    x.putImageData(img, 0, 0);
  };
  const seen = new IntersectionObserver((all) => {
    cancelAnimationFrame(frame);
    if (all[all.length - 1].isIntersecting) frame = requestAnimationFrame(tick);
  });
  seen.observe(canvas);
  return () => {
    seen.disconnect();
    cancelAnimationFrame(frame);
  };
}

/**
 * Draws a cloud of points that keeps moving, only while it's on screen. Returns a cleanup function.
 * Tries the graphics card first. If that fails at any point, a second canvas takes over on the processor.
 */
export function startCloud(canvas: HTMLCanvasElement, c: Cloud, goal: { current: number }) {
  let twin: HTMLCanvasElement | undefined;
  let stopPlain: (() => void) | undefined;
  const plain = () => {
    if (twin) return;
    stop?.();
    // A canvas that has tried the graphics card can't be drawn on any other way, so add a fresh one.
    twin = canvas.cloneNode() as HTMLCanvasElement;
    canvas.style.display = "none";
    canvas.after(twin);
    stopPlain = drawPlain(twin, c, goal);
  };
  let stop: (() => void) | undefined;
  canvas.addEventListener("webglcontextlost", plain);
  stop = draw(canvas, c, goal, plain);
  if (!stop) plain();
  return () => {
    canvas.removeEventListener("webglcontextlost", plain);
    stop?.();
    stopPlain?.();
    twin?.remove();
    canvas.style.display = "";
  };
}

function draw(canvas: HTMLCanvasElement, c: Cloud, goal: { current: number }, fail: () => void) {
  // Opaque on purpose, painted the same color as the section behind it. Light added to a see-through
  // canvas has no alpha, and Macs hide it completely.
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl || gl.isContextLost()) return;
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, c.vert], [gl.FRAGMENT_SHADER, c.frag]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, c.data, c.frame ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
  const stride = c.attrs.reduce((n, a) => n + a[1], 0);
  let offset = 0;
  for (const [name, size] of c.attrs) {
    const a = gl.getAttribLocation(prog, name);
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, size, gl.FLOAT, false, stride * 4, offset * 4);
    offset += size;
  }
  const count = c.data.length / stride;
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.clearColor(11 / 255, 14 / 255, 23 / 255, 1); // #0B0E17
  const u = (n: string) => gl.getUniformLocation(prog, n);
  const at = { t: u("t"), grow: u("grow"), ratio: u("ratio"), px: u("px"), zoom: u("zoom"), halo: u("halo"), fade: u("fade") };

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let now = goal.current;
  let time = 0;
  let last = 0;
  let frame = 0;
  let checked = false;
  // Some computers say yes and then draw nothing. Look at the first frame to be sure.
  const empty = (w: number, h: number) => {
    const px = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    let lit = 0;
    for (let i = 0; i < px.length; i += 4) if (px[i] + px[i + 1] + px[i + 2] > 90) lit++;
    return lit < 50;
  };
  const tick = (ms: number) => {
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
    if (c.frame) {
      c.frame(time, now, c.data);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, c.data);
    }
    gl.uniform1f(at.t, time);
    gl.uniform1f(at.grow, now);
    gl.uniform1f(at.ratio, ratio);
    gl.uniform1f(at.zoom, c.zoom(ratio));
    const dot = (Math.min(w, h) / 560) * 1.15;
    gl.uniform1f(at.px, Math.max(1, dot));
    gl.uniform1f(at.fade, Math.min(1, dot ** 1.3)); // points can't shrink below a pixel, so on small pictures they dim instead
    if (at.halo) {
      gl.uniform1f(at.halo, 1); // a soft glow around everything, then the points themselves
      gl.drawArrays(gl.POINTS, 0, count);
      gl.uniform1f(at.halo, 0);
    }
    gl.drawArrays(gl.POINTS, 0, count);
    if (!checked && w && h) {
      checked = true;
      if (empty(w, h)) return fail();
    }
    frame = requestAnimationFrame(tick);
  };
  const seen = new IntersectionObserver((all) => {
    cancelAnimationFrame(frame);
    if (all[all.length - 1].isIntersecting) frame = requestAnimationFrame(tick);
  });
  seen.observe(canvas);
  return () => {
    seen.disconnect();
    cancelAnimationFrame(frame);
  };
}
