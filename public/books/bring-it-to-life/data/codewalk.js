// Picture beside code. Each numbered step shows the network on the left and the
// program on the right. The line that runs is dark and highlighted, every other
// line is gray, and an arrow ties the part of the picture that changes to that line.
// Colors match the rest of the book: blue goes in, orange is a weight, purple is a
// total, green is a prediction, red is an error.
window.CW ??= (() => {
  const C = { in: ["#1b57b8", "#eef3fb"], w: ["#b4560a", "#fff0de"], hid: ["#6b3fa0", "#f3edfa"], out: ["#17703f", "#e4f5ea"], goal: ["#4d5b70", "#f2f4f8"], err: ["#c23b3b", "#fdeaea"], ink: ["#16233a", "#f7f9fc"] };
  const INK = "#16233a", GRAY = "#98a3b5", MONO = 'ui-monospace,"DejaVu Sans Mono",Menlo,Consolas,monospace';
  const tall = matchMedia("(max-width:700px)");
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const col = (k) => C[k] ?? C.ink;

  function arrowHead(x, y, a, c) {
    const p = (d) => `${x - Math.cos(a + d) * 16},${y - Math.sin(a + d) * 16}`;
    return `<path d="M${x} ${y}L${p(0.45)}L${p(-0.45)}Z" fill="${c}"/>`;
  }

  // one node: a rounded box with a big value and a small label under it
  function node(n, v, hot, lab, kind) {
    if (lab != null || kind != null) n = Object.assign({}, n, lab != null ? { label: lab } : {}, kind != null ? { kind } : {});
    const [c, tint] = col(n.kind), w = n.w ?? 128, h = n.h ?? 70, x = n.x - w / 2, y = n.y - h / 2;
    const shown = v ?? n.val;
    const big = shown == null ? "?" : shown;
    return `<g>${hot ? `<rect x="${x - 7}" y="${y - 7}" width="${w + 14}" height="${h + 14}" rx="${(n.r ?? 16) + 6}" fill="${tint}" opacity=".9"/>` : ""}` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${n.r ?? 16}" fill="${hot ? tint : "#fff"}" stroke="${c}" stroke-width="${hot ? 6 : 3}"${n.dash ? ' stroke-dasharray="8 6"' : ""}/>` +
      `<text x="${n.x}" y="${n.label ? n.y + 4 : n.y + 10}" text-anchor="middle" font-size="${n.fs ?? 28}" font-weight="800" fill="${shown == null ? GRAY : c}">${esc(big)}</text>` +
      (n.label ? `<text x="${n.x}" y="${n.y + 26}" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}">${esc(n.label)}</text>` : "") + `</g>`;
  }

  // one edge from the right side of a to the left side of b, with a weight pill on it
  function edge(e, N, v, hot, lv, ov) {
    if (ov && (ov.kind != null || ov.dash != null)) e = Object.assign({}, e, ov.kind != null ? { kind: ov.kind } : {}, ov.dash != null ? { dash: ov.dash } : {});
    const a = N[e.a], b = N[e.b];
    const vert = Math.abs(b.x - a.x) < 10;
    const x1 = vert ? a.x : a.x + (a.w ?? 128) / 2, y1 = vert ? a.y + (a.h ?? 70) / 2 : a.y, x2 = vert ? b.x : b.x - (b.w ?? 128) / 2, y2 = vert ? b.y - (b.h ?? 70) / 2 : b.y;
    const c = e.kind === "err" ? C.err[0] : e.kind === "in" ? C.in[0] : "#f07f1b";
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const ex = x2 - Math.cos(ang) * 4, ey = y2 - Math.sin(ang) * 4;
    const rev = ov && ov.rev, ra = ang + Math.PI, sx_ = x1 + Math.cos(ang) * 4, sy_ = y1 + Math.sin(ang) * 4;
    let s = rev ? `<path d="M${x2} ${y2}L${sx_ + Math.cos(ang) * 12} ${sy_ + Math.sin(ang) * 12}" stroke="${c}" stroke-width="${hot ? 7 : 4}"${e.dash ? ' stroke-dasharray="9 7"' : ""}/>` + arrowHead(sx_, sy_, ra, c)
      : `<path d="M${x1} ${y1}L${ex - Math.cos(ang) * 12} ${ey - Math.sin(ang) * 12}" stroke="${c}" stroke-width="${hot ? 7 : 4}"${e.dash ? ' stroke-dasharray="9 7"' : ""}/>` + arrowHead(ex, ey, ang, c);
    const shown = v ?? e.w;
    if (shown != null) {
      const t = e.t ?? 0.5, px = x1 + (x2 - x1) * t, py = y1 + (y2 - y1) * t, txt = String(shown), w = Math.max(64, txt.length * 13 + 22);
      s += `<rect x="${px - w / 2}" y="${py - 19}" width="${w}" height="38" rx="19" fill="${hot ? "#f07f1b" : "#fff0de"}" stroke="#f07f1b" stroke-width="${hot ? 5 : 2.5}"/>` +
        `<text x="${px}" y="${py + 7}" text-anchor="middle" font-size="19" font-weight="800" fill="${hot ? INK : C.w[0]}">${esc(txt)}</text>`;
      const lab = lv ?? e.label;
      if (lab) s += vert ? `<text x="${px + w / 2 + 8}" y="${py + 6}" font-size="15" font-weight="800" fill="${C.w[0]}">${esc(lab)}</text>` : `<text x="${px}" y="${py + (e.below === false ? -27 : 38)}" text-anchor="middle" font-size="15" font-weight="800" fill="${C.w[0]}">${esc(lab)}</text>`;
    }
    return s;
  }

  // where the arrow to the code starts, for a node or a weight pill
  function anchor(id, N, E, side) {
    if (N[id]) { const n = N[id]; return side === "down" ? [n.x, n.y + (n.h ?? 70) / 2 + 8, "down"] : [n.x + (n.w ?? 128) / 2 + 8, n.y, "right"]; }
    const e = E[id]; if (!e) return null;
    const a = N[e.a], b = N[e.b], t = e.t ?? 0.5;
    if (Math.abs(b.x - a.x) < 10) { const py = a.y + (a.h ?? 70) / 2 + ((b.y - (b.h ?? 70) / 2) - (a.y + (a.h ?? 70) / 2)) * t, pw = Math.max(64, String(e.w).length * 13 + 22); return [a.x + pw / 2 + 8 + (e.label ? e.label.length * 8.6 + 6 : 0), py, "right"]; }
    const x1 = a.x + (a.w ?? 128) / 2, x2 = b.x - (b.w ?? 128) / 2, px = x1 + (x2 - x1) * t, py = a.y + (b.y - a.y) * t;
    return side === "down" ? [px, py + 22, "down"] : [px, py - 21, "top"];
  }

  function svgFor(spec, step, vals, V) {
    const net = spec.net, N = {}, E = {};
    net.nodes.forEach((n) => (N[n.id] = n));
    (net.edges || []).forEach((e) => (E[e.id] = e));
    const code = spec.code.replace(/\s+$/, "").split("\n");
    const LH = V ? 26 : 27;
    let FS = V ? 15.5 : 16, PW = net.w ?? 440;
    const hot = new Set(step.hot || []);
    const active = new Set(step.lines || []);
    const codeH = 30 + code.length * LH + 14;
    let W, H, cx, cy, sx = 1, ox = 0;
    if (V) { W = 470; sx = Math.min(1, 450 / PW); ox = (W - PW * sx) / 2; cx = 10; cy = net.h * sx + 26; H = cy + codeH + 6; }
    else { W = 960; cx = PW + 40; cy = 0; H = Math.max(net.h, codeH); }
    const CW_ = V ? W - 20 : W - cx;
    const longest = Math.max(...code.map((l) => l.length));
    FS = Math.min(FS, (CW_ - 28) / (longest * 0.61));
    // picture
    let pic = (net.edges || []).map((e) => edge(e, N, vals[e.id], hot.has(e.id), vals[e.id + ".label"], { kind: vals[e.id + ".kind"], dash: vals[e.id + ".dash"], rev: vals[e.id + ".rev"] })).join("") + net.nodes.map((n) => node(n, vals[n.id], hot.has(n.id), vals[n.id + ".label"], vals[n.id + ".kind"])).join("");
    (net.text || []).forEach((t) => (pic += `<text x="${t.x}" y="${t.y}" text-anchor="${t.anchor ?? "middle"}" font-size="${t.fs ?? 15}" font-weight="700" fill="${t.c ?? "#4d5b70"}">${esc(t.s)}</text>`));
    // code panel
    let cp = `<rect x="${cx}" y="${cy}" width="${CW_}" height="${codeH}" rx="14" fill="#f7f9fc" stroke="#cfd8e6" stroke-width="2"/>` +
      `<text x="${cx + 16}" y="${cy + 22}" font-size="13" font-weight="800" fill="#4d5b70" letter-spacing="1">PYTHON</text>`;
    const h0 = step.hot && step.hot[0], hc = h0 ? (N[h0] ? col(vals[h0 + ".kind"] ?? N[h0].kind) : (vals[h0 + ".kind"] === "err" ? C.err : C.w)) : C.ink;
    code.forEach((line, i) => {
      const y = cy + 30 + i * LH + LH / 2 + 5, on = active.has(i + 1);
      if (on) cp += `<rect x="${cx + 6}" y="${y - LH / 2 - 5}" width="${CW_ - 12}" height="${LH}" rx="6" fill="${hc[1]}" stroke="${hc[0]}" stroke-width="2"/>`;
      cp += `<text x="${cx + 16}" y="${y}" font-family='${MONO}' font-size="${FS}" font-weight="${on ? 800 : 500}" fill="${on ? INK : GRAY}" xml:space="preserve">${esc(line)}</text>`;
    });
    // arrow from the part of the picture that changes to the first line that runs
    let link = "";
    const first = Math.min(...active), from = step.hot && step.hot[0];
    if (from && isFinite(first) && !V) {
      const a = anchor(from, N, E, V ? "down" : "right");
      if (a) {
        const x1 = ox + a[0] * sx, y1 = a[1] * sx, ly = cy + 30 + (first - 1) * LH + LH / 2;
        const x2 = cx + 3, y2 = ly;
        const c = hc[0];
        const g = PW + 18;
        const d = a[2] === "top" ? `M${x1} ${y1}V10H${g}V${y2}H${x2 - 10}` : `M${x1} ${y1}C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2 - 10} ${y2}`;
        link = `<path d="${d}" fill="none" stroke="${c}" stroke-width="3.5" stroke-dasharray="7 5"/>` + arrowHead(x2 - 2, y2, 0, c);
      }
    }
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(step.title)}" style="display:block;font-family:Inter,sans-serif">${link}<g transform="translate(${ox} 0) scale(${sx})">${pic}</g>${cp}</svg>`;
  }

  const css = `.cw{display:grid;gap:14px;margin-top:12px}.cw section{background:#fff;border:2px solid #e3e8f0;border-radius:18px;padding:12px 14px 10px}.cw h4{margin:0 0 2px;font:800 18px/1.3 Inter,sans-serif;color:#16233a;display:flex;align-items:center;gap:10px}.cw h4 u{text-decoration:none;flex:none;display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#16233a;color:#fff;font-size:15px}.cw p{margin:2px 0 8px 40px;font:600 15.5px/1.45 Inter,sans-serif;color:#16233a}.cw p code{font:700 .92em ${MONO};background:#f2f4f8;border-radius:5px;padding:1px 4px}@media(max-width:700px){.cw p{margin-left:0}}`;

  function walk(root, spec) {
    if (!document.getElementById("cw-css")) { const s = document.createElement("style"); s.id = "cw-css"; s.textContent = css; document.head.appendChild(s); }
    const box = document.createElement("div"); box.className = "cw"; root.appendChild(box);
    const draw = () => {
      const V = tall.matches; let vals = {};
      box.innerHTML = spec.steps.map((st, i) => {
        vals = Object.assign({}, vals, st.set || {});
        return `<section><h4><u>${i + 1}</u>${esc(st.title)}</h4><p>${st.note}</p>${svgFor(spec, st, vals, V)}</section>`;
      }).join("");
    };
    tall.addEventListener("change", draw); draw();
  }
  return { walk };
})();
