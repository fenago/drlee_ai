// Shared by this book's live visuals: the step player, a few helpers and the styles.
window.BOARD_INK ??= [["#1b57b8", "a page or part"], ["#d96a0b", "a problem"], ["#6b3fa0", "who or what does it"], ["#17703f", "fixed, or good"], ["#16233a", "anything else"]];
window.TK ??= (() => {
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  function player(box, n, draw, wait = 1700) {
    const bar = el("div", "ctl"), mk = (t) => { const x = el("button", "", t); x.type = "button"; bar.append(x); return x; };
    const next = mk("Next step"), back = mk("Back"), auto = mk("Play it all"), again = mk("Start over"), at = el("span", "count"); next.classList.add("main"); bar.append(at); box.append(bar);
    let i = 0, timer = null;
    const halt = () => { clearTimeout(timer); timer = null; }, label = () => { auto.textContent = timer ? "Pause" : "Play it all"; next.disabled = i >= n - 1; back.disabled = i <= 0; at.textContent = `Step ${i + 1} of ${n}`; };
    const show = (k) => { i = Math.max(0, Math.min(n - 1, k)); draw(i); if (i >= n - 1) halt(); label(); }, tick = () => { timer = setTimeout(() => { show(i + 1); if (i < n - 1) { tick(); label(); } }, wait); };
    next.onclick = () => { halt(); show(i + 1); }; back.onclick = () => { halt(); show(i - 1); }; again.onclick = () => { halt(); show(0); };
    auto.onclick = () => { if (timer) { halt(); return label(); } if (i >= n - 1) show(0); tick(); label(); }; show(0);
  }
  // Lighthouse's own curve: 0.9 at the "good" line, 0.5 at the median
  const erf = (x) => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); };
  const curve = (good, mid, v) => { if (v <= 0) return 1; const z = 0.9061938024368232, k = Math.log(v / mid) / Math.log(good / mid); return Math.max(0, Math.min(1, (1 - erf(-k * z)) / 2)); };
  const M = { fcp: [1800, 3000, 10], si: [3387, 5800, 10], lcp: [2500, 4000, 25], tbt: [200, 600, 30], cls: [0.1, 0.25, 25] };
  const score = (v) => { const p = {}; let t = 0; for (const k in M) { p[k] = curve(M[k][0], M[k][1], v[k]); t += p[k] * M[k][2]; } return { total: Math.round(t), part: p, M }; };
  document.head.append(Object.assign(document.createElement("style"), { textContent: `
.ctl{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;align-items:center}.ctl button,.pick button{font:650 16px Inter,sans-serif;min-height:46px;padding:0 18px;border-radius:12px;border:1.5px solid #14305f;background:#fff;color:#14305f;cursor:pointer}.ctl button.main{background:#f07f1b;border-color:#f07f1b;color:#16233a;min-width:112px}.ctl button:disabled{opacity:.4;cursor:default}.ctl .count{font:650 16px Inter,sans-serif;color:#4d5b70}
.pick{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}.pick button[aria-pressed=true]{background:#14305f;color:#fff}
.marks{margin:16px 0 0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:8px 22px;counter-reset:m}.marks li{counter-increment:m;margin:0;display:flex;gap:10px;font:600 17px/1.4 Inter,sans-serif}.marks li::before{content:counter(m);flex:none;width:28px;height:28px;border-radius:50%;background:#e4570b;color:#fff;font:800 16px/28px Inter,sans-serif;text-align:center}
.shot{margin-top:16px}.shot .zoom{border-radius:12px}.shot img{display:block;width:100%;height:auto}
.fl{display:flex;gap:10px;align-items:stretch;margin:18px 0 6px}.fl>.c{flex:1 1 0}.fl>.a{align-self:center;flex:none;font:800 26px/1 Inter,sans-serif;color:#b4560a}
.c{background:#f2f5fa;border:2px solid #cfd8e6;border-radius:16px;padding:14px;font:500 16px/1.4 Inter,sans-serif;color:#16233a}.c b{display:block;font:750 18px/1.25 Inter,sans-serif;margin:2px 0 4px}.c small{display:block;font:650 15px/1.3 Inter,sans-serif;color:#4d5b70}.c svg{width:54px!important;height:54px!important;margin:0 0 6px!important}
.c.in{background:#eef3fb;border-color:#1b57b8}.c.w{background:#fff0de;border-color:#f07f1b}.c.sum{background:#f3edfa;border-color:#6b3fa0}.c.out{background:#e4f5ea;border-color:#17703f}.c.bad{background:#fdecea;border-color:#c5372c}.c.you{border-style:dashed;border-color:#f07f1b;background:#fffaf3}
.gr{display:grid;gap:12px;margin:18px 0 6px;grid-template-columns:repeat(var(--n,3),1fr)}
.tb{width:100%;margin:16px 0 4px!important;border-collapse:collapse;font:500 16px/1.4 Inter,sans-serif}.tb th{font:700 15px/1.3 Inter,sans-serif;color:#4d5b70;text-align:left;border-bottom:2px solid #9aa7ba;padding:8px 10px}.tb td{border-bottom:1px solid #dbe2ec;padding:11px 10px;vertical-align:top;overflow-wrap:anywhere}.tb td:first-child{font-weight:700;overflow-wrap:normal}.tb .pill{white-space:nowrap}.tb code{white-space:normal!important;overflow-wrap:anywhere;font-size:16px!important}
.teach textarea,.teach input[type=text]{font:16px/1.5 ui-monospace,Menlo,Consolas,monospace!important;width:100%;border:1.5px solid #7d8ba3;border-radius:12px;padding:12px;background:#fff;color:#16233a;height:auto;cursor:text;box-sizing:border-box}
.pill{display:inline-block;font:750 15px/1.2 Inter,sans-serif;border-radius:20px;padding:6px 12px}.pill.g{background:#e4f5ea;color:#116b3a}.pill.o{background:#fff0de;color:#8f4300}.pill.r{background:#fdecea;color:#a32a20}
.browser{border:2px solid #9aa7ba;border-radius:14px;overflow:hidden;background:#fff;margin-top:14px}.browser>div:first-child{background:#e6ebf3;padding:9px 14px;font:600 15px Inter,sans-serif;color:#33415a}.browser>div:last-child{padding:16px 18px;min-height:210px;font:16px/1.5 Inter,sans-serif}.browser pre{background:none;padding:0;margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px}
.qm{filter:invert(.7)}
.teach .say:empty{display:none}
.teach{container-type:inline-size}
@container (max-width:700px){.fl{flex-direction:column}.fl>.c{flex:none;display:grid;grid-template-columns:54px 1fr;column-gap:14px}.fl>.c>svg{grid-row:1/9}.fl>.c>*:not(svg){grid-column:2}.fl>.a{transform:rotate(90deg);align-self:center}}
@media(max-width:700px){.fl{flex-direction:column}.fl>.a{transform:rotate(90deg);align-self:center}.gr{grid-template-columns:1fr}.tb.st,.tb.st tbody,.tb.st tr,.tb.st td{display:block;width:auto}.tb.st thead{display:none}.tb.st tr{border:1.5px solid #cfd8e6;border-radius:14px;margin:10px 0;padding:6px 4px}.tb.st td{border:0;padding:5px 12px}.tb.st td[data-l]::before{content:attr(data-l)": ";font-weight:700;color:#4d5b70}}` }));
  return { el, player, score };
})();
// The white question mark disappears on a light page, so darken it there
if (!window.TKQ) window.TKQ = 1, addEventListener("DOMContentLoaded", () => { const w = document.createTreeWalker(document.querySelector("main,article,body"), NodeFilter.SHOW_TEXT, (n) => n.data.includes("❔") && !n.parentElement.closest("script,style,.lq,.qm,button,.de") ? 1 : 3), L = []; while (w.nextNode()) L.push(w.currentNode); for (const n of L) { const f = document.createDocumentFragment(); n.data.split("❔").forEach((t, i) => { if (i) f.append(TK.el("span", "qm", "❔")); f.append(t); }); n.replaceWith(f); } });
