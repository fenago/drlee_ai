export interface Cloud {
  vert: string;
  frag: string;
  data: Float32Array;
  /** Attribute names and sizes, in the order they sit in each row of `data`. */
  attrs: [string, number][];
  zoom: (ratio: number) => number;
}

/** Draws a cloud of points that keeps moving, only while it's on screen. Returns a cleanup function. */
export function startCloud(canvas: HTMLCanvasElement, c: Cloud, goal: { current: number }) {
  let stop = draw(canvas, c, goal);
  // The browser can take the graphics card back at any time. When it returns, start over.
  const lost = (e: Event) => {
    e.preventDefault();
    stop?.();
  };
  const back = () => {
    stop = draw(canvas, c, goal);
  };
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", back);
  return () => {
    canvas.removeEventListener("webglcontextlost", lost);
    canvas.removeEventListener("webglcontextrestored", back);
    stop?.();
  };
}

function draw(canvas: HTMLCanvasElement, c: Cloud, goal: { current: number }) {
  // Opaque on purpose, painted the same color as the section behind it. Light added to a see-through
  // canvas has no alpha, and Macs hide it completely.
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return;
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
  gl.bufferData(gl.ARRAY_BUFFER, c.data, gl.STATIC_DRAW);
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
  const at = { t: u("t"), grow: u("grow"), ratio: u("ratio"), px: u("px"), zoom: u("zoom") };

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let now = goal.current;
  let time = 0;
  let last = 0;
  let frame = 0;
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
    gl.uniform1f(at.t, time);
    gl.uniform1f(at.grow, now);
    gl.uniform1f(at.ratio, ratio);
    gl.uniform1f(at.zoom, c.zoom(ratio));
    gl.uniform1f(at.px, Math.max(1, (Math.min(w, h) / 560) * 1.15));
    gl.drawArrays(gl.POINTS, 0, count);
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
