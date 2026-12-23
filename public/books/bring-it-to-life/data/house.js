// Shared by Chapter 2's live visuals. Blue goes in, orange is a weight, purple is a total, green is a prediction.
window.HS ??= (() => {
  const IN = "#1b57b8", W = "#b4560a", WL = "#f07f1b", S = "#6b3fa0", Y = "#17703f", INK = "#16233a", N = "#4d5b70", FAINT = "#cfd8e6";
  const tall = matchMedia("(max-width:700px)");
  // the first eight houses in homes.csv: size (thousands of sq ft), bedrooms, age, price ($ thousands)
  const H = [[1.6, 3, 10, 169], [1.1, 3, 10, 145], [2.2, 4, 15, 225], [0.9, 3, 43, 122], [2.4, 4, 6, 290], [0.8, 1, 73, 60], [1.6, 3, 55, 81.5], [1.5, 3, 5, 190]];
  const L1 = [[1, 0.5, 0], [0, 0, 0.1]], L2 = [[60, -5], [500, -50], [4, 5]], T3 = [[100, 10, -1], [900, 100, -10], [5, 2, 0.5]];
  const r = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
  const f = (v, d = 2) => { const x = r(v, d); return (x < 0 ? "−" : "") + Math.abs(x).toLocaleString("en-US", { maximumFractionDigits: d }); };
  const money = (k) => "$" + f(k, 1) + "k";
  const dot = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0);
  const mv = (M, x) => M.map((row) => dot(row, x));
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

  const tag = (x, y, n) => `<circle cx="${x}" cy="${y}" r="15" fill="${INK}"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">${n}</text>`;
  const box = (x, y, w, h, col, big, small, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${o.fill ?? "#fff"}" stroke="${col}" stroke-width="${o.hot ? 7 : 3.5}"${o.dash ? ' stroke-dasharray="10 7"' : ""}/><text x="${x + w / 2}" y="${y + (small ? h / 2 + 1 : h / 2 + 11)}" text-anchor="middle" font-size="${o.size ?? 32}" font-weight="800" fill="${o.ink ?? col}">${esc(big)}</text>${small ? `<text x="${x + w / 2}" y="${y + h / 2 + 27}" text-anchor="middle" font-size="${o.small ?? 17}" font-weight="600" fill="${INK}">${esc(small)}</text>` : ""}`;
  const arrow = (x1, y1, x2, y2, col, w = 5) => { const a = Math.atan2(y2 - y1, x2 - x1), hx = x2 - Math.cos(a) * 14, hy = y2 - Math.sin(a) * 14, p = (d) => `${x2 - Math.cos(a + d) * 22},${y2 - Math.sin(a + d) * 22}`; return `<path d="M${x1} ${y1}L${hx} ${hy}" stroke="${col}" stroke-width="${w}"/><path d="M${x2} ${y2}L${p(.42)}L${p(-.42)}Z" fill="${col}"/>`; };
  const pill = (x, y, v, hot, sm) => { const s = (sm ? "×" : "× ") + (typeof v === "number" ? f(v) : v), w = sm ? Math.max(58, s.length * 13 + 16) : Math.max(86, s.length * 15 + 26); return `<rect x="${x - w / 2}" y="${y - 23}" width="${w}" height="46" rx="23" fill="${hot ? WL : "#fff0de"}" stroke="${WL}" stroke-width="${hot ? 6 : 3}"/><text x="${x}" y="${y + 9}" text-anchor="middle" font-size="${sm ? 21 : 25}" font-weight="800" fill="${hot ? INK : W}">${esc(s)}</text>`; };

  const actBox = (x, y, w, h, A) => { const t = A.length > 10 && A.includes(" ") ? [A.slice(0, A.indexOf(" ", A.length / 2 - 3)), A.slice(A.indexOf(" ", A.length / 2 - 3) + 1)] : [A]; return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/><text text-anchor="middle" font-size="19" font-weight="800" fill="${INK}">${t.map((l, i) => `<tspan x="${x + w / 2}" y="${y + h / 2 + 7 + (i - (t.length - 1) / 2) * 23}">${esc(l)}</tspan>`).join("")}</text>`; };
  // One neuron that predictions a number. q: ins [{v, name}], ws [numbers or "?"], stage (0 inputs, 1 total, 2 prediction),
  // hot (index of a weight to outline), total (override), answer (text), unit, real (sold price, $k), tags
  function neuron(q) {
    const n = q.ins.length, st = q.stage ?? 2, known = q.ws.every((w) => typeof w === "number");
    const t = q.total ?? (known ? dot(q.ins.map((i) => i.v), q.ws) : "?"), sum = st > 0 ? (typeof t === "number" ? f(t) : t) : "?";
    const ans = st > 1 ? (q.answer ?? (typeof t === "number" ? money(t) : "?")) : "?", ac = st > 1 ? Y : "#9aa7ba";
    const label = `A neuron. ${q.ins.map((i, k) => `${i.name} ${i.v} times weight ${q.ws[k]}`).join(", plus ")}${st > 0 ? `, makes ${sum}` : ""}. The activation function passes it through. ${st > 1 ? `The prediction is ${ans}.` : ""}${q.real != null ? ` It sold for ${money(q.real)}.` : ""}`;
    const T = q.tags, A = q.act ?? "pass it through";
    if (tall.matches) {
      const bw = n === 1 ? 220 : n === 2 ? 180 : 122, gap = n === 1 ? 0 : (388 - n * bw) / (n - 1), xs = q.ins.map((_, k) => n === 1 ? 90 : 6 + k * (bw + gap));
      let s = q.ins.map((i, k) => box(xs[k], 8, bw, 96, IN, f(i.v), i.name, { size: 30, small: n > 2 ? 15 : 17, hot: q.hotIn === k })).join("");
      s += q.ins.map((_, k) => arrow(xs[k] + bw / 2, 104, 200 + (xs[k] + bw / 2 - 200) * .35, 262, WL)).join("");
      const px = (k) => { const c = xs[k] + bw / 2, e = 200 + (c - 200) * .35; return c + (e - c) * .3; };
      s += q.ins.map((_, k) => pill(px(k), 152, q.ws[k], q.hot === k, n > 2)).join("");
      s += `<circle cx="200" cy="330" r="72" fill="#f3edfa" stroke="${S}" stroke-width="4.5"/><text x="200" y="308" text-anchor="middle" font-size="17" font-weight="600" fill="${INK}">add them up</text><text x="200" y="356" text-anchor="middle" font-size="${String(sum).length > 6 ? 30 : 42}" font-weight="800" fill="${S}">${esc(sum)}</text>`;
      s += arrow(200, 402, 200, 440, S) + actBox(96, 442, 208, 64, A) + `<text text-anchor="middle" font-size="16" font-weight="650" fill="${N}"><tspan x="354" y="468">activation</tspan><tspan x="354" y="488">function</tspan></text>`;
      s += arrow(200, 506, 200, 552, ac) + box(50, 554, 300, 86, ac, ans, "prediction", { size: ans.length > 10 ? 24 : 32, fill: st > 1 ? "#e4f5ea" : "#fff" });
      if (q.real != null) s += `<text x="200" y="676" text-anchor="middle" font-size="19" font-weight="700" fill="${N}">It sold for ${money(q.real)}</text>`;
      if (T) s += tag(xs[0] + 14, 22, 1) + tag(px(0) - 40, 124, 2) + tag(140, 274, 3) + tag(92, 446, 4) + tag(58, 562, 5);
      return `<svg viewBox="0 0 400 ${q.real != null ? 690 : 650}" role="img" aria-label="${esc(label)}">${s}</svg>`;
    }
    const H0 = n === 1 ? 110 : n === 2 ? 290 : 400, gap = n === 1 ? 0 : (H0 - 20 - n * 104) / (n - 1), ys = q.ins.map((_, k) => 10 + k * (104 + gap)), cy = H0 / 2;
    let s = q.ins.map((i, k) => box(14, ys[k], 196, 104, IN, f(i.v), i.name, { size: 34, small: 17, hot: q.hotIn === k })).join("");
    s += q.ins.map((_, k) => arrow(210, ys[k] + 52, 404, cy + (ys[k] + 52 - cy) * .3, WL)).join("");
    s += q.ins.map((_, k) => pill(300, ys[k] + 52 + (cy - ys[k] - 52) * .46, q.ws[k], q.hot === k)).join("");
    s += `<circle cx="484" cy="${cy}" r="${n === 1 ? 52 : 80}" fill="#f3edfa" stroke="${S}" stroke-width="4.5"/>${n === 1 ? "" : `<text x="484" y="${cy - 24}" text-anchor="middle" font-size="18" font-weight="600" fill="${INK}">add them up</text>`}<text x="484" y="${cy + (n === 1 ? 13 : 30)}" text-anchor="middle" font-size="${String(sum).length > 6 ? 30 : 44}" font-weight="800" fill="${S}">${esc(sum)}</text>`;
    const cr = n === 1 ? 52 : 80;
    s += arrow(484 + cr, cy, 610, cy, S) + actBox(612, cy - 39, 140, 78, A) + `<text x="682" y="${cy + 62}" text-anchor="middle" font-size="15.5" font-weight="650" fill="${N}">activation function</text>`;
    s += arrow(752, cy, 790, cy, ac) + box(792, cy - 47, 162, 94, ac, ans, "prediction", { size: ans.length > 9 ? 22 : 30, fill: st > 1 ? "#e4f5ea" : "#fff" });
    if (q.real != null) s += `<text x="873" y="${cy + 80}" text-anchor="middle" font-size="18" font-weight="700" fill="${N}">sold for ${money(q.real)}</text>`;
    if (T) s += tag(26, ys[0] + 10, 1) + tag(256, ys[0] + 52 + (cy - ys[0] - 52) * .46 - 30, 2) + tag(n === 1 ? 446 : 420, cy - (n === 1 ? 44 : 60), 3) + tag(620, cy - 34, 4) + tag(800, cy - 42, 5);
    return `<svg viewBox="0 0 960 ${H0 + (q.real != null && n === 1 ? 50 : 10)}" role="img" aria-label="${esc(label)}">${s}</svg>`;
  }
  // The neuron's parts, numbered to match the tags.
  const parts = (items) => `<ol class="hs-parts">${items.map(([h, c, t]) => `<li><b style="color:${c}">${h}</b>${t}</li>`).join("")}</ol>`;
  // A strip of the data with one house marked: one row out of many.
  const strip = (on = 0, label = "The data: 8 of 2,002 houses") => `<div class="hs-rows"><span>${label}</span>${H.map((h, i) => `<em${i === on ? ' class="on"' : ""}>${f(h[0] * 1000, 0)} sq ft, ${h[1]} bd, ${h[2]} yr</em>`).join("")}<em class="more">…</em></div>`;

  // A network drawn as circles in columns (or rows, on a phone). q: layers [{names, vals, kind}], hot: [[layer, to, from], ...],
  // lit: layers whose values are shown, wlab: show weights on hot edges, M: the weight tables
  function net(q) {
    const V = q.vertical ?? tall.matches, Ls = q.layers, nl = Ls.length, Wd = q.w ?? (V ? 400 : 960), Ht = q.h ?? (V ? 120 + nl * 150 : 360), R = q.r ?? (V ? 34 : 40);
    const col = (k) => k === 0 ? IN : k === nl - 1 ? Y : S, fill = (k) => k === 0 ? "#eef3fb" : k === nl - 1 ? "#e4f5ea" : "#f3edfa";
    const pos = Ls.map((L, k) => L.names.map((_, j) => { const n = L.names.length, a = (j + 0.5) / n; return V ? [Wd * a, 70 + k * ((Ht - 150) / Math.max(1, nl - 1))] : [(q.left ?? 150) + k * ((Wd - (q.left ?? 150) - (q.right ?? 180)) / Math.max(1, nl - 1)), 30 + (Ht - 60) * a]; }));
    const isHot = (k, to, fr) => (q.hot || []).some(([a, b, c]) => a === k && b === to && c === fr);
    let e = "", lab = "";
    for (let k = 1; k < nl; k++) pos[k].forEach(([x2, y2], to) => pos[k - 1].forEach(([x1, y1], fr) => {
      const wv = q.M ? q.M[k - 1][to][fr] : 1, h = isHot(k, to, fr), zero = wv === 0;
      e += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${h ? WL : zero ? "#e3e8f0" : "#f3b77c"}" stroke-width="${h ? 7 : zero ? 2 : 3.5}"${zero ? ' stroke-dasharray="6 6"' : ""}/>`;
      if (h && q.wlab && q.M) { const t = q.at ?? .42, mx = x1 + (x2 - x1) * t, my = y1 + (y2 - y1) * t, s = "×" + f(wv), w = s.length * 13 + 18; lab += `<rect x="${mx - w / 2}" y="${my - 17}" width="${w}" height="34" rx="17" fill="${WL}"/><text x="${mx}" y="${my + 7}" text-anchor="middle" font-size="20" font-weight="800" fill="${INK}">${esc(s)}</text>`; }
    }));
    let c = "";
    Ls.forEach((L, k) => pos[k].forEach(([x, y], j) => {
      const v = L.vals && (q.lit ?? [0, 1, 2, 3]).includes(k) ? L.vals[j] : null, hot = (q.hotNode || []).some(([a, b]) => a === k && b === j);
      c += `<circle cx="${x}" cy="${y}" r="${R}" fill="${v == null ? "#fff" : fill(k)}" stroke="${col(k)}" stroke-width="${hot ? 7 : 4}"/>`;
      if (v != null) { const s = typeof v === "number" ? f(v) : v; c += `<text x="${x}" y="${y + 8}" text-anchor="middle" font-size="${s.length > 4 ? 19 : 24}" font-weight="800" fill="${col(k)}">${esc(s)}</text>`; }
      const nm = L.names[j]; if (nm) c += V ? `<text x="${x}" y="${y + R + 22}" text-anchor="middle" font-size="17" font-weight="700" fill="${INK}">${esc(nm)}</text>` : k === 0 ? `<text x="${x - R - 12}" y="${y + 6}" text-anchor="end" font-size="18" font-weight="700" fill="${INK}">${esc(nm)}</text>` : k === nl - 1 ? `<text x="${x + R + 12}" y="${y + 6}" font-size="18" font-weight="700" fill="${INK}">${esc(nm)}</text>` : `<text x="${x}" y="${y - R - 10}" text-anchor="middle" font-size="18" font-weight="700" fill="${INK}">${esc(nm)}</text>`;
    }));
    let foot = "";
    if (q.titles) q.titles.forEach((t, k) => { const [x, y] = pos[k][0]; foot += V ? `<text x="8" y="${y - R - 12}" font-size="15" font-weight="700" fill="${N}">${esc(t)}</text>` : `<text x="${x}" y="${Ht - 4}" text-anchor="middle" font-size="16" font-weight="700" fill="${N}">${esc(t)}</text>`; });
    return `<svg viewBox="0 0 ${Wd} ${Ht}" role="img" aria-label="${esc(q.label ?? "A network")}">${e}${c}${lab}${foot}</svg>`;
  }
  // Algebra in the chapter's colors: rows of [kind, value, word] tokens and plain strings for signs.
  const alg = (rows) => `<div class="alg">${rows.map((row) => `<div>${row.map((x) => typeof x === "string" ? `<i>${esc(x)}</i>` : `<span class="${x[0]}"><b>${esc(typeof x[1] === "number" ? f(x[1]) : x[1])}</b><small>${esc(x[2] ?? "")}</small></span>`).join("")}</div>`).join("")}</div>`;
  // A weight table as HTML. hiRow / hiCol outline a row or a column; cell [r, c] outlines one weight.
  const table = (M, rows, cols, o = {}) => `<table class="hs-w"><thead><tr><th></th>${cols.map((c, j) => `<th class="${o.hiCol === j ? "hc" : ""}">${esc(c)}</th>`).join("")}</tr></thead><tbody>${M.map((row, i) => `<tr class="${o.hiRow === i ? "hr" : ""}"><th>${esc(rows[i])}</th>${row.map((v, j) => `<td class="${o.cell && o.cell[0] === i && o.cell[1] === j ? "hx" : ""}${o.hiCol === j ? " hc" : ""}${o.done && o.done(i, j) ? " dn" : ""}">${f(v)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;

  // Back, Next, Play, Start over. Nothing moves until the reader presses something.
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
    show(0); return { show };
  }
  const homes = fetch(new URL("homes.csv", document.currentScript.src)).then((x) => x.text()).then((t) => t.trim().split("\n").slice(1).map((l) => l.split(",").map(Number)));
  document.head.append(Object.assign(document.createElement("style"), { textContent: `
.ctl{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px;align-items:center}.ctl button{font:650 16px Inter,sans-serif;min-height:46px;padding:0 18px;border-radius:12px;border:1.5px solid #14305f;background:#fff;color:#14305f;cursor:pointer}.ctl button.main{background:#f07f1b;border-color:#f07f1b;color:#16233a;min-width:112px}.ctl button:disabled{opacity:.4;cursor:default}.ctl .count{font:650 16px Inter,sans-serif;color:#4d5b70;margin-left:4px}
.hs-rows{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:14px 0 0;font:650 15px/1.3 Inter,sans-serif;color:#4d5b70}.hs-rows span{margin-right:6px}.hs-rows em{font-style:normal;border:1.5px solid #cfd8e6;border-radius:9px;padding:5px 9px;background:#fff;opacity:.75;font-size:14px}.hs-rows em.on{border:2.5px solid #1b57b8;color:#1b57b8;font-weight:800;opacity:1}.hs-rows em.more{border:0;opacity:1}
.hs-parts{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin:14px 0 0;padding:0;list-style:none;counter-reset:p}.hs-parts li{margin:0;counter-increment:p;background:#f2f5fa;border-radius:14px;padding:14px;font:600 16px/1.4 Inter,sans-serif}.hs-parts b{display:block;font:800 18px/1.3 Inter,sans-serif}.hs-parts b::before{content:counter(p);display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#16233a;color:#fff;font-size:15px;margin-right:8px}
.hs-w{border-collapse:separate;border-spacing:6px;font:700 20px Inter,sans-serif;margin:8px auto}.hs-w th{font:700 16px Inter,sans-serif;color:#4d5b70;padding:4px 8px}.hs-w thead th{color:#1b57b8}.hs-w tbody th{color:#17703f;text-align:right}.hs-w td{background:#fff0de;color:#b4560a;border:2.5px solid #f3c79a;border-radius:10px;padding:8px 14px;text-align:center;min-width:52px;font-variant-numeric:tabular-nums}.hs-w tr.hr td{border-color:#f07f1b;border-width:4px}.hs-w td.hc{box-shadow:inset 0 0 0 3px #1b57b8}.hs-w th.hc{text-decoration:underline 3px}.hs-w td.hx{background:#f07f1b;color:#16233a;border-color:#16233a}.hs-w td.dn{opacity:.55}
.hs-knobs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px 24px;margin:10px 0 4px}.hs-knobs label{font:700 16px/1.3 Inter,sans-serif!important;display:block;color:#b4560a}.hs-knobs label b{font-size:20px;float:right}.hs-knobs label input{accent-color:#b4560a}.hs-knobs label.i{color:#1b57b8}.hs-knobs label.i input{accent-color:#1b57b8}
@media(max-width:760px){.hs-parts{grid-template-columns:1fr}.hs-knobs{grid-template-columns:1fr}.hs-w{font-size:17px;border-spacing:4px}.hs-w td{padding:6px 8px;min-width:40px}.hs-w th{font-size:14px;padding:2px 4px}.ctl button{padding:0 14px}}` }));
  return { IN, W, WL, S, Y, INK, N, FAINT, H, L1, L2, T3, f, r, money, dot, mv, el, esc, neuron, parts, strip, net, alg, table, player, tall, homes, box, arrow, pill };
})();
