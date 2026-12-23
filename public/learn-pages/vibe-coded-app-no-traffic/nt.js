// Shared by this lesson's live visuals: real Lighthouse scores of the SplitIt example app, the score dials, and the step player.
window.NT ??= (() => {
  // Median of three Lighthouse 13.9.1 mobile runs for each version. lcp is Largest Contentful Paint in seconds.
  const RUNS = [
    { perf: 70, a11y: 63, best: 100, seo: 73, lcp: 36.3 },
    { perf: 94, a11y: 63, best: 100, seo: 73, lcp: 2.3 },
    { perf: 98, a11y: 63, best: 100, seo: 73, lcp: 0.8 },
    { perf: 100, a11y: 63, best: 100, seo: 73, lcp: 0.8 },
    { perf: 100, a11y: 92, best: 100, seo: 82, lcp: 0.8 },
    { perf: 100, a11y: 100, best: 100, seo: 100, lcp: 0.8 },
  ];
  const NAMES = [["perf", "Performance"], ["a11y", "Accessibility"], ["best", "Best Practices"], ["seo", "SEO"]];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  // Lighthouse's own bands: 0 to 49 poor, 50 to 89 needs work, 90 to 100 good.
  const band = (s) => (s >= 90 ? ["good", "Good"] : s >= 50 ? ["mid", "Needs work"] : ["bad", "Poor"]);
  function dials(box, run, before) {
    box.replaceChildren(...NAMES.map(([k, name]) => {
      const s = run[k], [c, word] = band(s), d = el("div", `ntd ${c}${before && before[k] !== s ? " hot" : ""}`), ring = el("div", "ntr");
      ring.style.setProperty("--p", s); ring.append(el("b", "", s)); d.append(ring, el("strong", "", name), el("small", "", before && before[k] !== s ? `${word}, was ${before[k]}` : word));
      return d;
    }));
  }
  function player(box, n, wait, draw) {
    const bar = el("div", "ctl"), mk = (t) => { const x = el("button", "", t); x.type = "button"; bar.append(x); return x; };
    const fwd = mk("Next step"), back = mk("Back"), auto = mk("Play it all"), again = mk("Start over"), at = el("span", "count"); fwd.classList.add("main"); bar.append(at); box.querySelector(".player").append(bar);
    let i = 0, timer = null;
    const label = () => { auto.textContent = timer ? "Pause" : "Play it all"; fwd.disabled = i >= n - 1; back.disabled = i <= 0; at.textContent = `Step ${i + 1} of ${n}`; };
    const halt = () => { clearTimeout(timer); timer = null; };
    const show = (k) => { i = Math.max(0, Math.min(n - 1, k)); draw(i); if (i >= n - 1) halt(); label(); };
    const tick = () => { timer = setTimeout(() => { show(i + 1); if (i < n - 1) tick(); }, wait); };
    auto.onclick = () => { if (timer) { halt(); return label(); } if (i >= n - 1) show(0); tick(); label(); };
    fwd.onclick = () => { halt(); show(i + 1); }; back.onclick = () => { halt(); show(i - 1); }; again.onclick = () => { halt(); show(0); };
    show(0);
  }
  document.head.append(Object.assign(el("style"), { textContent: `
.ctl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:14px}.ctl button{font:650 16px Inter,sans-serif;min-height:46px;padding:0 18px;border-radius:12px;border:1.5px solid #14305f;background:#fff;color:#14305f;cursor:pointer}.ctl button.main{background:#f07f1b;border-color:#f07f1b;color:#16233a}.ctl button:disabled{opacity:.4;cursor:default}.ctl .count{font:650 16px Inter,sans-serif;color:#4d5b70;margin-left:4px}
.ntds{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:16px}@media(max-width:600px){.ntds{grid-template-columns:1fr 1fr}}
.ntd{--c:#b3261e;display:grid;justify-items:center;text-align:center;gap:6px;border:2px solid #dfe5ee;border-radius:16px;padding:14px 8px;background:#fff}.ntd.mid{--c:#b4560a}.ntd.good{--c:#17703f}.ntd.hot{border-color:#f07f1b;background:#fff8ee}.ntd strong{font:750 16px/1.25 Inter,sans-serif;color:#16233a}.ntd small{font:650 14.5px/1.3 Inter,sans-serif;color:var(--c)}
.ntr{width:92px;height:92px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(#fff 61%,transparent 63%),conic-gradient(var(--c) calc(var(--p)*1%),#e6ebf2 0)}.ntr b{font:800 28px Inter,sans-serif;color:var(--c)}
` }));
  return { RUNS, NAMES, el, dials, player };
})();
