// Shared by this chapter's live visuals: the data, the little pictures, the drawing pad and the player.
window.DG ??= (() => {
  const here = new URL(".", document.currentScript.src);
  const data = fetch(new URL("digits.json", here)).then((r) => r.json());
  const shade = (v) => `rgb(${[0, 1, 2].map((i) => Math.round([255, 255, 255][i] + ([20, 48, 95][i] - 255) * (v / 16))).join()})`;
  const pic = (p, label) => { const c = document.createElement("canvas"); c.width = c.height = 8; c.className = "dg"; c.setAttribute("role", "img"); c.setAttribute("aria-label", label || "a handwritten digit"); const g = c.getContext("2d"); p.forEach((v, i) => { g.fillStyle = shade(v); g.fillRect(i % 8, i >> 3, 1, 1); }); return c; };
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };

  // The same steps that made the original numbers: a 32 by 32 picture, cut into 4 by 4 blocks, counting the inked dots.
  function count(strokes, fit) {
    const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d", { willReadFrequently: true }), all = strokes.flat(); if (!all.length) return Array(64).fill(0);
    let k = 32, ox = 0, oy = 0;
    if (fit) { const xs = all.map((q) => q[0]), ys = all.map((q) => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0; k = 28 / Math.max(h, w * 1.25, .05); ox = 16 - (x0 + w / 2) * k; oy = 16 - (y0 + h / 2) * k; }
    g.lineCap = g.lineJoin = "round"; g.lineWidth = fit ? 4.4 : 3.4;
    strokes.forEach((s) => { g.beginPath(); s.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x * k + ox, y * k + oy)); if (s.length === 1) g.lineTo(s[0][0] * k + ox + .01, s[0][1] * k + oy); g.stroke(); });
    const a = g.getImageData(0, 0, 32, 32).data, out = Array(64).fill(0);
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if (a[(y * 32 + x) * 4 + 3] > 127) out[(y >> 2) * 8 + (x >> 2)]++;
    return out;
  }
  function pad(canvas, changed) {
    const g = canvas.getContext("2d"), S = canvas.width = canvas.height = 480; let strokes = [], on = false;
    const draw = () => { g.fillStyle = "#fff"; g.fillRect(0, 0, S, S); g.strokeStyle = "#14305f"; g.lineWidth = 46; g.lineCap = g.lineJoin = "round"; strokes.forEach((s) => { g.beginPath(); s.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x * S, y * S)); if (s.length === 1) g.lineTo(s[0][0] * S + .1, s[0][1] * S); g.stroke(); }); };
    const at = (e) => { const b = canvas.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; };
    canvas.style.touchAction = "none";
    canvas.addEventListener("pointerdown", (e) => { e.preventDefault(); canvas.setPointerCapture(e.pointerId); on = true; strokes.push([at(e)]); draw(); changed(strokes); });
    canvas.addEventListener("pointermove", (e) => { if (!on) return; strokes.at(-1).push(at(e)); draw(); changed(strokes); });
    ["pointerup", "pointercancel"].forEach((n) => canvas.addEventListener(n, () => (on = false)));
    draw(); return { set(s) { strokes = s; draw(); changed(strokes); }, clear() { strokes = []; draw(); changed(strokes); } };
  }
  const think = (n, p) => { const h = n.b1.map((b, j) => Math.max(0, p.reduce((t, v, i) => t + (v / 16) * n.W1[i][j], b))), z = n.b2.map((b, k) => h.reduce((t, v, j) => t + v * n.W2[j][k], b)), m = Math.max(...z), e = z.map((v) => Math.exp(v - m)), s = e.reduce((a, b) => a + b); return e.map((v) => v / s); };

  // Back, Next, Play, Start over. It waits for the reader: nothing moves until they press something.
  function player(box, n, wait, draw, { steps = false } = {}) {
    const bar = el("div", "ctl"), mk = (t) => { const x = el("button", "", t); x.type = "button"; bar.append(x); return x; }, track = document.createElement("input"); Object.assign(track, { type: "range", min: 0, max: n - 1, step: 1, value: 0 }); track.setAttribute("aria-label", "Where you are in the animation");
    const first = mk(steps ? "Next step" : "Play"), fwd = steps ? first : mk("Next"), back = mk("Back"), auto = steps ? mk("Play it all") : first, again = mk("Start over"), at = el("span", "count"); (steps ? fwd : auto).classList.add("main"); bar.append(at); box.querySelector(".player").append(track, bar);
    let i = 0, timer = null;
    const label = () => { auto.textContent = timer ? "Pause" : i >= n - 1 && !steps ? "Play again" : steps ? "Play it all" : "Play"; fwd.disabled = i >= n - 1; back.disabled = i <= 0; at.textContent = steps ? `Step ${i + 1} of ${n}` : ""; };
    const show = (k) => { i = Math.max(0, Math.min(n - 1, k)); track.value = i; draw(i); if (i >= n - 1) halt(); label(); };
    const halt = () => { clearTimeout(timer); timer = null; };
    const tick = () => { timer = setTimeout(() => { show(i + 1); if (i < n - 1) tick(); }, wait(i)); };
    auto.onclick = () => { if (timer) { halt(); return label(); } if (i >= n - 1) show(0); tick(); label(); };
    fwd.onclick = () => { halt(); show(i + 1); }; back.onclick = () => { halt(); show(i - 1); }; again.onclick = () => { halt(); show(0); }; track.oninput = () => { halt(); show(+track.value); };
    show(0);
  }
  document.head.append(Object.assign(document.createElement("style"), { textContent: `
.dg{display:block;width:100%;aspect-ratio:1;image-rendering:pixelated;border-radius:8px;border:1px solid #cfd8e6;background:#fff}
.ctl{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}.ctl button,.pads button{font:650 16px Inter,sans-serif;min-height:46px;padding:0 18px;border-radius:12px;border:1.5px solid #14305f;background:#fff;color:#14305f;cursor:pointer}.ctl{align-items:center}.ctl button.main{background:#f07f1b;border-color:#f07f1b;color:#16233a;min-width:112px}.ctl button:disabled{opacity:.4;cursor:default}.ctl .count{font:650 16px Inter,sans-serif;color:#4d5b70;margin-left:4px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:start;margin:16px 0}.two h4{font:700 16px Inter,sans-serif;margin:0 0 8px;color:#4d5b70}.ink{display:block;width:100%;aspect-ratio:1;border:2px solid #14305f;border-radius:14px;background:#fff;cursor:crosshair}.pads{margin-top:12px;display:flex;flex-wrap:wrap;gap:8px}
@media(max-width:600px){.two{grid-template-columns:1fr;gap:18px}.two.keep{grid-template-columns:1fr 1fr;gap:12px}.ctl button{padding:0 14px}}` }));
  return { data, pic, el, count, pad, think, player, shade };
})();
