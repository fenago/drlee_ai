// Shared by Chapter 3's live visuals. Builds on house.js (window.HS): blue goes in, orange is a weight, purple a total, green a prediction.
window.GD ??= (() => {
  const { IN, W, WL, S, Y, INK, N, f, esc, tall } = HS, RED = "#c23b3b", X = 1.6, P = 169, BEST = P / X;
  const sq = (w, x = X, p = P) => (x * w - p) ** 2;
  // gradient descent on one house: the weights after each step
  const path = (w0, a, n, x = X, p = P) => { const o = [w0]; for (let i = 0; i < n; i++) { const w = o[o.length - 1]; o.push(w - a * (x * w - p) * x); } return o; };

  // The bowl: squared error for every weight from lo to hi. q: w (the point), steps (a list of weights), lo, hi, top, tangent
  function bowl(q = {}) {
    const V = tall.matches, Wd = V ? 400 : 960, Ht = V ? 380 : 430, X0 = V ? 64 : 90, X1 = Wd - 20, Y0 = Ht - 62, Y1 = 16, lo = q.lo ?? 60, hi = q.hi ?? 150, top = q.top ?? 5400;
    const x = (w) => X0 + (X1 - X0) * (w - lo) / (hi - lo), y = (e) => Y0 - (Y0 - Y1) * Math.min(e, top * 1.04) / top, inside = (w) => w >= lo && w <= hi;
    let s = `<svg viewBox="0 0 ${Wd} ${Ht}" role="img" aria-label="${esc(q.label ?? "A bowl-shaped curve of the squared error for every weight, lowest at 105.6")}">`;
    const gs = [20, 50, 100, 200, 500, 1000, 2000].find((v) => top / v <= 6) ?? 2000;
    for (let e = 0; e <= top; e += gs) s += `<path d="M${X0} ${y(e)}H${X1}" stroke="#e3e8f0" stroke-width="2"/><text x="${X0 - 8}" y="${y(e) + 6}" text-anchor="end" font-size="15" fill="${N}">${f(e, 0)}</text>`;
    const tick = q.ticks ?? (V ? [lo, (lo + hi) / 2, hi] : Array.from({ length: 6 }, (_, i) => lo + i * (hi - lo) / 5));
    for (const w of tick) s += `<text x="${x(w)}" y="${Y0 + 24}" text-anchor="middle" font-size="15" fill="${N}">${w}</text>`;
    s += `<text x="${(X0 + X1) / 2}" y="${Ht - 10}" text-anchor="middle" font-size="17" font-weight="700" fill="${INK}">the weight</text><text transform="translate(17 ${(Y0 + Y1) / 2}) rotate(-90)" text-anchor="middle" font-size="17" font-weight="700" fill="${INK}">squared error</text>`;
    let d = ""; for (let w = lo; w <= hi + 1e-9; w += (hi - lo) / 160) d += (d ? "L" : "M") + x(w).toFixed(1) + " " + y(sq(w)).toFixed(1);
    s += `<path d="${d}" fill="none" stroke="${S}" stroke-width="5"/>`;
    s += `<path d="M${x(BEST)} ${y(0)}V${y(0) - 26}" stroke="${Y}" stroke-width="3"/><text x="${x(BEST)}" y="${y(0) - 32}" text-anchor="middle" font-size="16" font-weight="800" fill="${Y}">best: 105.6</text>`;
    if (q.steps) {
      const st = q.steps.filter((w) => Math.abs(w - BEST) < 1e5);
      let pd = ""; st.forEach((w, i) => { const cx = Math.max(X0 - 8, Math.min(X1 + 8, x(w))), cy = y(sq(w)); pd += (i ? "L" : "M") + cx.toFixed(1) + " " + cy.toFixed(1); });
      s += `<path d="${pd}" fill="none" stroke="${WL}" stroke-width="3" stroke-dasharray="7 5"/>`;
      st.forEach((w, i) => { if (!inside(w)) return; s += `<circle cx="${x(w)}" cy="${y(sq(w))}" r="${i === st.length - 1 ? 11 : 7}" fill="${i === st.length - 1 ? WL : "#fff"}" stroke="${WL}" stroke-width="3.5"/>`; });
      const last = st[st.length - 1]; if (!inside(last)) s += `<text x="${last > hi ? X1 - 4 : X0 + 6}" y="${Y1 + 22}" text-anchor="${last > hi ? "end" : "start"}" font-size="17" font-weight="800" fill="${RED}">${last > hi ? "off the chart →" : "← off the chart"}</text>`;
    }
    if (q.w != null) {
      const w = q.w, e = sq(w), sl = 2 * (X * w - P) * X, dw = (hi - lo) * 0.07, ax = (X1 - X0) / (hi - lo), ay = (Y0 - Y1) / top;
      const ang = Math.atan2(-sl * ay, ax), L = V ? 60 : 90, cx = x(w), cy = y(e);
      s += `<path d="M${cx - Math.cos(ang) * L} ${cy - Math.sin(ang) * L}L${cx + Math.cos(ang) * L} ${cy + Math.sin(ang) * L}" stroke="${WL}" stroke-width="5" stroke-linecap="round"/>`;
      s += `<path d="M${cx} ${y(0)}V${cy}" stroke="${WL}" stroke-width="2" stroke-dasharray="5 5"/><circle cx="${cx}" cy="${cy}" r="12" fill="${WL}" stroke="#fff" stroke-width="3"/>`;
      void dw;
    }
    return s + "</svg>";
  }

  // Houses by size and price with the neuron's line. q: w, on (house index learned from), all (all homes data), bars (show errors)
  function scatter(q = {}) {
    const V = tall.matches, Wd = q.w2 ?? (V ? 400 : 960), Ht = q.h ?? (V ? 380 : 430), X0 = V ? 66 : 84, X1 = Wd - 22, Y0 = Ht - 58, Y1 = 14, mx = q.mx ?? 3, my = q.my ?? 400;
    const x = (v) => X0 + (X1 - X0) * v / mx, y = (v) => Y0 - (Y0 - Y1) * Math.max(0, Math.min(v, my)) / my;
    let s = `<svg viewBox="0 0 ${Wd} ${Ht}" role="img" aria-label="${esc(q.label ?? `Houses by size and price, with the line of predictions for a weight of ${f(q.w ?? 0)}`)}">`;
    for (let p = 0; p <= my; p += my / 4) s += `<path d="M${X0} ${y(p)}H${X1}" stroke="#e3e8f0" stroke-width="2"/><text x="${X0 - 8}" y="${y(p) + 6}" text-anchor="end" font-size="15" fill="${N}">$${f(p, 0)}k</text>`;
    for (let p = 0; p <= mx; p++) s += `<text x="${x(p)}" y="${Y0 + 24}" text-anchor="middle" font-size="15" fill="${N}">${p ? f(p * 1000, 0) : 0}</text>`;
    s += `<text x="${(X0 + X1) / 2}" y="${Ht - 8}" text-anchor="middle" font-size="17" font-weight="700" fill="${INK}">size, square feet</text>`;
    if (q.all) s += q.all.map((d) => `<circle cx="${x(d[0] / 1000).toFixed(1)}" cy="${y(d[3] / 1000).toFixed(1)}" r="${V ? 2.2 : 2.8}" fill="${IN}" fill-opacity=".22"/>`).join("");
    const w = q.w ?? 0, xe = Math.min(mx, my / Math.max(w, 1e-9));
    s += `<path d="M${x(0)} ${y(0)}L${x(xe)} ${y(w * xe)}" stroke="${WL}" stroke-width="6"/>`;
    if (!q.all) HS.H.forEach(([sz, , , p], i) => {
      if (q.bars && i !== q.on) s += `<path d="M${x(sz)} ${y(p)}V${y(sz * w)}" stroke="${RED}" stroke-width="${q.hotBar === i ? 6 : 4}"/>` + (q.hotBar === i ? `<text x="${x(sz) + 12}" y="${(y(p) + y(sz * w)) / 2 + 6}" font-size="18" font-weight="800" fill="${RED}">off by $${f(sz * w - p, 1)}k</text>` : "");
      s += `<circle cx="${x(sz)}" cy="${y(p)}" r="${V ? 8 : 10}" fill="${i === (q.on ?? 0) ? IN : "#fff"}" stroke="${IN}" stroke-width="3.5"/>`;
    });
    if (q.note) s += `<text x="${X0 + 10}" y="${Y1 + 20}" font-size="16" font-weight="650" fill="${N}">${esc(q.note)}</text>`;
    return s + "</svg>";
  }

  // A price scale with the true price and a prediction. q: prediction, real, lo, hi, trail (earlier predictions)
  function scale(q) {
    const V = tall.matches, Wd = V ? 400 : 960, lo = q.lo ?? 100, hi = q.hi ?? 240, X0 = 30, X1 = Wd - 30, x = (v) => X0 + (X1 - X0) * (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo), Ht = q.trail ? 190 : 150;
    let s = `<svg viewBox="0 0 ${Wd} ${Ht}" role="img" aria-label="${esc(`A price scale. The true price is ${q.real}. The prediction is ${f(q.guess)}.`)}"><path d="M${X0} 90H${X1}" stroke="#9aa7ba" stroke-width="3"/>`;
    for (let v = Math.ceil(lo / 20) * 20; v <= hi; v += V ? 40 : 20) s += `<path d="M${x(v)} 84V96" stroke="#9aa7ba" stroke-width="3"/><text x="${x(v)}" y="118" text-anchor="middle" font-size="15" fill="${N}">${v}</text>`;
    (q.trail || []).forEach((g, i) => { s += `<circle cx="${x(g)}" cy="${150 + (i % 2) * 0}" r="8" fill="#fff" stroke="${WL}" stroke-width="3" opacity="${0.35 + 0.65 * (i + 1) / q.trail.length}"/>`; });
    if (q.trail) s += `<text x="${X0}" y="178" font-size="14" font-weight="650" fill="${N}">earlier predictions</text>`;
    s += `<path d="M${x(q.real)} 40V104" stroke="${Y}" stroke-width="5"/><text x="${x(q.real)}" y="32" text-anchor="middle" font-size="18" font-weight="800" fill="${Y}">sold for ${f(q.real)}</text>`;
    const gx = x(q.guess), off = q.guess < lo || q.guess > hi;
    s += `<path d="M${gx} 90L${x(q.real)} 90" stroke="${RED}" stroke-width="7"/><circle cx="${gx}" cy="90" r="13" fill="${WL}" stroke="#fff" stroke-width="3"/><text x="${gx}" y="66" text-anchor="${gx < x(q.real) ? (gx < X0 + 120 ? "start" : "end") : (gx > X1 - 150 ? "end" : "start")}" dx="${gx < x(q.real) ? (gx < X0 + 120 ? -6 : -8) : (gx > X1 - 150 ? 6 : 8)}" font-size="18" font-weight="800" fill="${INK}">${off ? "off the scale: " : "prediction "}${f(q.guess)}</text>`;
    return s + "</svg>";
  }

  // Small bar chart of numbers (squared errors). q: vals, n (slots), lab
  function bars(q) {
    const V = tall.matches, Wd = q.w2 ?? (V ? 400 : 960), Ht = q.h ?? 200, n = q.n ?? q.vals.length, top = q.top ?? Math.max(...q.vals, 1), X0 = 60, X1 = Wd - 10, Y0 = Ht - 34, Y1 = 26, bw = (X1 - X0) / n;
    let s = `<svg viewBox="0 0 ${Wd} ${Ht}" role="img" aria-label="${esc(q.label ?? "A bar for each step, the squared error")}"><text x="${X0}" y="16" font-size="15" font-weight="700" fill="${INK}">${esc(q.lab ?? "squared error after each step")}</text><path d="M${X0} ${Y0}H${X1}" stroke="#9aa7ba" stroke-width="2"/>`;
    s += `<text x="${X0 - 6}" y="${Y1 + 6}" text-anchor="end" font-size="14" fill="${N}">${f(top, 0)}</text><text x="${X0 - 6}" y="${Y0}" text-anchor="end" font-size="14" fill="${N}">0</text>`;
    q.vals.forEach((v, i) => { const h = (Y0 - Y1) * Math.min(v, top) / top; s += `<rect x="${X0 + i * bw + bw * .15}" y="${Y0 - h}" width="${bw * .7}" height="${h}" rx="3" fill="${i === q.vals.length - 1 ? S : "#c9b5e3"}"/>`; });
    s += `<text x="${X0}" y="${Ht - 10}" font-size="14" fill="${N}">step 0</text><text x="${X1}" y="${Ht - 10}" text-anchor="end" font-size="14" fill="${N}">step ${n - 1}</text>`;
    return s + "</svg>";
  }
  document.head.append(Object.assign(document.createElement("style"), { textContent: `.gd-read{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0;font:650 16px Inter,sans-serif}.gd-read span{border-radius:10px;padding:6px 12px;background:#f2f5fa;color:#16233a}.gd-read b{font-weight:800}.gd-two{display:grid;grid-template-columns:1.4fr 1fr;gap:14px;align-items:center}@media(max-width:760px){.gd-two{grid-template-columns:1fr}}.gd-pick{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.gd-pick button{font:700 16px Inter,sans-serif;min-height:44px;padding:0 16px;border-radius:12px;border:1.5px solid #b4560a;background:#fff;color:#b4560a;cursor:pointer}.gd-pick button.on{background:#f07f1b;color:#16233a;border-color:#f07f1b}` }));
  return { X, P, BEST, RED, sq, path, bowl, scatter, scale, bars };
})();
