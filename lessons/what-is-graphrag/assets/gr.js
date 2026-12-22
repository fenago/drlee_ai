// Shared by this lesson's live visuals: the documents, the facts taken from them, the graph picture and the step player.
// Blue is a thing, orange is a link between two things, green is the path to the answer.
window.GR ??= (() => {
  // Made-up documents, small enough to read in a minute.
  const DOCS = [
    ["repair log", "Machine 4 broke down in August 2022, 2023 and 2024."],
    ["service log", "Machine 4 is serviced every July by the July crew."],
    ["crew notes", "The July crew installs filter F-220 on every visit."],
    ["maker notice", "Filter F-220 was recalled in 2021. It clogs in summer heat."],
    ["holiday notice", "The plant closes for two weeks in August."],
    ["machine 7 manual", "Machine 7 needs new oil every 500 hours."],
    ["parts order", "We ordered 40 filters F-110 for machine 7."],
    ["safety memo", "Wear gloves when you change a filter."],
  ];
  // Each fact: thing, link, thing, the document it came from, and the words in that document that say it.
  const FACTS = [
    ["Machine 4", "broke down in", "August", "repair log", "Machine 4 broke down in August"],
    ["Machine 4", "is serviced in", "July", "service log", "Machine 4 is serviced every July"],
    ["Machine 4", "is serviced by", "July crew", "service log", "by the July crew"],
    ["July crew", "installs", "F-220", "crew notes", "The July crew installs filter F-220"],
    ["F-220", "was recalled in", "2021", "maker notice", "Filter F-220 was recalled in 2021"],
    ["F-220", "clogs in", "summer heat", "maker notice", "It clogs in summer heat"],
    ["Plant", "closes in", "August", "holiday notice", "The plant closes for two weeks in August"],
  ];
  const IN = "#1b57b8", LK = "#b4560a", OK = "#17703f", MU = "#9aa7ba";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const tall = matchMedia("(max-width:700px)");
  const WIDE = { w: 1000, h: 420, f: 19, at: { "Machine 4": [85, 210], "August": [395, 65], "July crew": [395, 210], "July": [395, 355], "Plant": [680, 65], "F-220": [680, 210], "summer heat": [895, 120], "2021": [895, 300] } };
  const TALL = { w: 400, h: 700, f: 19, at: { "Machine 4": [200, 45], "July": [60, 190], "August": [325, 190], "July crew": [175, 330], "Plant": [325, 330], "F-220": [175, 480], "summer heat": [85, 650], "2021": [320, 650] } };
  let uid = 0;
  // The graph as a picture. show: which facts are drawn, hot: which facts are on the path, lit: which things are lit.
  function draw({ show = FACTS.map((_, i) => i), hot = [], lit = [], label = "" } = {}) {
    const L = tall.matches ? TALL : WIDE, id = "gr" + ++uid, S = new Set(show), H = new Set(hot), T = new Set(lit), used = new Set();
    show.forEach((i) => { used.add(FACTS[i][0]); used.add(FACTS[i][2]); });
    const wid = (s) => s.length * L.f * 0.62 + 30;
    const edge = (i) => {
      const [a, k, b] = FACTS[i], [x1, y1] = L.at[a], [x2, y2] = L.at[b], on = H.has(i), c = on ? OK : LK;
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), pad = (s, x, y) => { const hw = wid(s) / 2 + 4, hh = 26; const t = Math.min(hw / Math.abs(x || 1e-9), hh / Math.abs(y || 1e-9)); return t; };
      const t1 = pad(a, dx, dy), t2 = pad(b, dx, dy), sx = x1 + dx * t1, sy = y1 + dy * t1, ex = x2 - dx * t2, ey = y2 - dy * t2, mx = (sx + ex) / 2, my = (sy + ey) / 2, lw = k.length * 8.6 + 14;
      return `<path d="M${sx} ${sy}L${ex} ${ey}" stroke="${c}" stroke-width="${on ? 6 : 3.5}" marker-end="url(#${id}${on ? "h" : "a"})"/><rect x="${mx - lw / 2}" y="${my - 14}" width="${lw}" height="28" rx="8" fill="#fff" stroke="${c}" stroke-width="${on ? 2.5 : 1.5}"/><text x="${mx}" y="${my + 5}" text-anchor="middle" font-size="15" font-weight="700" fill="${c}">${esc(k)}</text>`;
    };
    const node = (n) => { const [x, y] = L.at[n], w = wid(n), on = T.has(n); return `<rect x="${x - w / 2}" y="${y - 24}" width="${w}" height="48" rx="14" fill="${on ? "#e4f5ea" : "#fff"}" stroke="${on ? OK : IN}" stroke-width="${on ? 5 : 3}"/><text x="${x}" y="${y + 7}" text-anchor="middle" font-size="${L.f}" font-weight="800" fill="${on ? OK : IN}">${esc(n)}</text>`; };
    const mk = (s, c) => `<marker id="${id}${s}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${c}"/></marker>`;
    return `<svg viewBox="0 0 ${L.w} ${L.h}" role="img" aria-label="${esc(label || "A knowledge graph: things in boxes, joined by labeled arrows.")}"><defs>${mk("a", LK)}${mk("h", OK)}</defs>${show.filter((i) => !H.has(i)).map(edge).join("")}${show.filter((i) => H.has(i)).map(edge).join("")}${[...used].map(node).join("")}</svg>`;
  }
  // A fact written out in color: blue thing, orange link, blue thing.
  const fact = (i, hot) => { const [a, k, b, src] = FACTS[i]; return `<span class="gf${hot ? " hot" : ""}"><b class="t">${esc(a)}</b> <b class="k">${esc(k)}</b> <b class="t">${esc(b)}</b><small>from the ${esc(src)}</small></span>`; };

  // Back, Next step, Play it all, Start over. Nothing moves until the reader presses something.
  function player(box, n, wait, show) {
    const bar = el("div", "ctl"), mk = (t) => { const x = el("button", "", t); x.type = "button"; bar.append(x); return x; };
    const fwd = mk("Next step"), back = mk("Back"), auto = mk("Play it all"), again = mk("Start over"), at = el("span", "count"); fwd.classList.add("main"); bar.append(at); box.querySelector(".player").append(bar);
    let i = 0, timer = null;
    const label = () => { auto.textContent = timer ? "Pause" : "Play it all"; fwd.disabled = i >= n - 1; back.disabled = i <= 0; at.textContent = `Step ${i + 1} of ${n}`; };
    const halt = () => { clearTimeout(timer); timer = null; };
    const go = (k) => { i = Math.max(0, Math.min(n - 1, k)); show(i); if (i >= n - 1) halt(); label(); };
    const tick = () => { timer = setTimeout(() => { go(i + 1); if (i < n - 1) tick(); }, wait(i)); };
    auto.onclick = () => { if (timer) { halt(); return label(); } if (i >= n - 1) go(0); tick(); label(); };
    fwd.onclick = () => { halt(); go(i + 1); }; back.onclick = () => { halt(); go(i - 1); }; again.onclick = () => { halt(); go(0); };
    tall.addEventListener("change", () => show(i));
    go(0);
  }

  document.head.append(Object.assign(el("style"), { textContent: `
.ctl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:14px}.ctl button,.grbtn{font:650 16px Inter,sans-serif;min-height:46px;padding:0 18px;border-radius:12px;border:1.5px solid #14305f;background:#fff;color:#14305f;cursor:pointer}.ctl button.main,.grbtn.main{background:#f07f1b;border-color:#f07f1b;color:#16233a}.ctl button:disabled,.grbtn:disabled{opacity:.4;cursor:default}.ctl .count{font:650 16px Inter,sans-serif;color:#4d5b70;margin-left:4px}.grbtn[aria-pressed=true]{background:#14305f;color:#fff}
.gdocs{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:14px 0}.gdoc{border:2px solid #cfd8e6;border-radius:14px;padding:12px;background:#fff;font:15.5px/1.45 Inter,sans-serif;color:#16233a}.gdoc h5{font:800 14px Inter,sans-serif;margin:0 0 6px;color:#4d5b70;text-transform:uppercase;letter-spacing:.03em}.gdoc mark{background:#fff0de;color:#b4560a;border-radius:4px;padding:0 3px;font-weight:700}.gdoc.dim{opacity:.5}.gdoc.top{border-color:#1b57b8;box-shadow:0 0 0 2px #1b57b8}.gdoc .sc{display:block;margin-top:8px;font:700 14px Inter,sans-serif;color:#6b3fa0}@media(max-width:760px){.gdocs{grid-template-columns:1fr 1fr}}
.gf{display:block;padding:8px 10px;margin:6px 0;border-radius:10px;background:#f7f9fc;font:16px/1.4 Inter,sans-serif;border:2px solid transparent}.gf .t{color:#1b57b8}.gf .k{color:#b4560a}.gf small{display:block;font:600 13.5px Inter,sans-serif;color:#4d5b70}.gf.hot{border-color:#17703f;background:#e4f5ea}.gf.new{outline:3px solid #f07f1b}
.gsent{font:600 19px/1.5 Inter,sans-serif;background:#f7f9fc;border-radius:12px;padding:14px;margin:12px 0}.gsent .t{color:#1b57b8;background:#eef3fb;border-radius:6px;padding:1px 5px}.gsent .k{color:#b4560a;background:#fff0de;border-radius:6px;padding:1px 5px}
.g2{display:grid;grid-template-columns:1fr 1.4fr;gap:20px;align-items:start}.g2 h4{font:700 16px Inter,sans-serif;margin:0 0 6px;color:#4d5b70}@media(max-width:760px){.g2{grid-template-columns:1fr}}
.gq{border:3px solid #1b57b8;background:#eef3fb;border-radius:14px;padding:12px 14px;font:750 18px/1.4 Inter,sans-serif;color:#1b57b8;margin:12px 0}.gpath{display:block;padding:9px 11px;margin:6px 0;border-radius:10px;background:#f7f9fc;font:16px/1.7 Inter,sans-serif;border:2px solid transparent}.gpath .t{color:#1b57b8;font-weight:800}.gpath i{color:#b4560a;font-style:normal;font-weight:700}.gpath.new{border-color:#f07f1b;background:#fff6ec}.gpath small{display:block;font:600 13.5px Inter,sans-serif;color:#4d5b70}
.gform{display:grid;grid-template-columns:1fr 1fr 1fr auto;gap:8px;align-items:end;margin:10px 0}.gform label,.gl{display:block;font:650 14px Inter,sans-serif;color:#4d5b70}.gform input,.gin,.gsel{display:block;width:100%;box-sizing:border-box;min-height:46px;margin-top:4px;padding:0 12px;border:1.5px solid #9aa7ba;border-radius:10px;font:16px Inter,sans-serif;color:#16233a;background:#fff}@media(max-width:700px){.gform{grid-template-columns:1fr}}
.gans{border:3px solid #17703f;background:#e4f5ea;border-radius:14px;padding:14px;font:600 17px/1.5 Inter,sans-serif;color:#16233a}.gans small{display:inline-block;font:700 13px Inter,sans-serif;background:#fff;border:1.5px solid #17703f;color:#17703f;border-radius:20px;padding:1px 8px;margin-left:4px}
` }));
  return { DOCS, FACTS, el, esc, draw, fact, player, tall };
})();
