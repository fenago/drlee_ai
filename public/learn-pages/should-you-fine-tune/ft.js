// Shared by this lesson's live visuals: the examples, the tiny ticket sorter, and the step player.
// Blue is a ticket going in, purple is a count or a total, green is the answer.
window.FT ??= (() => {
  const EXAMPLES = [
    ["I was charged twice this month", "billing"],
    ["Please refund my last payment", "billing"],
    ["My card was billed the wrong amount", "billing"],
    ["I can't log in to my account", "login"],
    ["The password reset email never came", "login"],
    ["My account is locked after too many tries", "login"],
    ["My package hasn't arrived yet", "shipping"],
    ["The tracking number doesn't work", "shipping"],
    ["The box came damaged and late", "shipping"],
  ];
  const TESTS = [
    ["I was billed twice", "billing"],
    ["Refund the payment please", "billing"],
    ["I forgot my password", "login"],
    ["My account email is wrong", "login"],
    ["The package came late", "shipping"],
    ["Where is my order", "shipping"],
  ];
  // Words too common to tell one kind of ticket from another. The Python uses the same list.
  const COMMON = new Set(["i", "my", "the", "a", "to", "was", "is", "and", "this", "it", "in", "of", "after", "too", "yet", "please", "can't", "doesn't", "hasn't", "where"]);
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const all = (text) => String(text).toLowerCase().replace(/[’]/g, "'").split(/\s+/).map((w) => w.replace(/^[.,!?"()]+|[.,!?"()]+$/g, "")).filter(Boolean);
  const words = (text) => all(text).filter((w) => !COMMON.has(w));
  // Training: for each kind of ticket, count the words its examples use.
  function train(examples) {
    const c = new Map();
    for (const [text, kind] of examples) { const m = c.get(kind) ?? new Map(); for (const w of words(text)) m.set(w, (m.get(w) ?? 0) + 1); c.set(kind, m); }
    return c;
  }
  // Sorting: add up, for each kind, how often it has seen each of the ticket's words. The biggest total wins.
  function sort(counts, text) {
    const W = words(text), scores = new Map([...counts].map(([k, m]) => [k, W.reduce((t, w) => t + (m.get(w) ?? 0), 0)]));
    let best = null; for (const [k, s] of scores) if (best === null || s > scores.get(best)) best = k;
    return { kind: best, scores, words: W, tie: [...scores.values()].filter((s) => s === scores.get(best)).length > 1 };
  }

  // Back, Next step, Play it all, Start over. Nothing moves until the reader presses something.
  function player(box, n, wait, draw) {
    const bar = el("div", "ctl"), mk = (t) => { const x = el("button", "", t); x.type = "button"; bar.append(x); return x; };
    const fwd = mk("Next step"), back = mk("Back"), auto = mk("Play it all"), again = mk("Start over"), at = el("span", "count"); fwd.classList.add("main"); bar.append(at); box.querySelector(".player").append(bar);
    let i = 0, timer = null;
    const label = () => { auto.textContent = timer ? "Pause" : "Play it all"; fwd.disabled = i >= n - 1; back.disabled = i <= 0; at.textContent = `Step ${i + 1} of ${n}`; };
    const halt = () => { clearTimeout(timer); timer = null; };
    const show = (k) => { i = Math.max(0, Math.min(n - 1, k)); draw(i); if (i >= n - 1) halt(); label(); };
    const tick = () => { timer = setTimeout(() => { show(i + 1); if (i < n - 1) tick(); }, wait(i)); };
    auto.onclick = () => { if (timer) { halt(); return label(); } if (i >= n - 1) show(0); tick(); label(); };
    fwd.onclick = () => { halt(); show(i + 1); }; back.onclick = () => { halt(); show(i - 1); }; again.onclick = () => { halt(); show(0); };
    show(0);
  }

  document.head.append(Object.assign(el("style"), { textContent: `
.ctl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:14px}.ctl button,.ftbtn{font:650 16px Inter,sans-serif;min-height:46px;padding:0 18px;border-radius:12px;border:1.5px solid #14305f;background:#fff;color:#14305f;cursor:pointer}.ctl button.main,.ftbtn.main{background:#f07f1b;border-color:#f07f1b;color:#16233a}.ctl button:disabled,.ftbtn:disabled{opacity:.4;cursor:default}.ctl .count{font:650 16px Inter,sans-serif;color:#4d5b70;margin-left:4px}
.tk{display:inline-block;border:3px solid #1b57b8;background:#fff;border-radius:12px;padding:10px 12px;font:700 17px/1.4 Inter,sans-serif;color:#1b57b8}
.kd{display:inline-block;font:800 14px/1 Inter,sans-serif;text-transform:uppercase;letter-spacing:.04em;padding:6px 9px;border-radius:8px;background:#16233a;color:#fff;white-space:nowrap}
.wd{display:inline-block;margin:0 6px 6px 0;padding:5px 9px;border-radius:8px;background:#eef3fb;border:2px solid #1b57b8;color:#1b57b8;font:700 16px Inter,sans-serif}.wd.off{background:#f2f5fa;border-color:#dfe5ee;color:#9aa7ba;text-decoration:line-through}.wd b{color:#6b3fa0;margin-left:6px}
.ans{display:inline-block;border:3px solid #17703f;background:#e4f5ea;border-radius:12px;padding:10px 14px;font:800 19px Inter,sans-serif;color:#17703f}
.fttbl{width:100%;border-collapse:collapse;font:16px Inter,sans-serif;margin:8px 0 0}.fttbl th,.fttbl td{padding:8px 10px;border-bottom:1px solid #dfe5ee;text-align:left;vertical-align:top}.fttbl th{font-weight:700;color:#4d5b70;font-size:14.5px}.fttbl tr.hot td{background:#fff3e4}.fttbl .nx{display:inline-block;margin:0 6px 6px 0;padding:4px 8px;border-radius:8px;background:#f3edfa;color:#16233a;font-weight:650}.fttbl .nx b{color:#6b3fa0;margin-left:5px}.fttbl .nx.new{outline:3px solid #f07f1b}
.sc{display:grid;grid-template-columns:minmax(84px,auto) 1fr auto;gap:10px;align-items:center;margin:6px 0;font:650 16px Inter,sans-serif}.sc .t{height:18px;background:#f2f5fa;border-radius:9px;overflow:hidden}.sc em{display:block;height:100%;background:#c9b8e0;border-radius:9px}.sc.win em{background:#6b3fa0}.sc.win .k{color:#17703f;font-weight:800}.sc .n{color:#6b3fa0;font-variant-numeric:tabular-nums}
.strip{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}.strip span{font:600 14px/1.3 Inter,sans-serif;padding:6px 9px;border-radius:9px;border:1.5px solid #cfd8e6;background:#fff;opacity:.7;max-width:100%}.strip span.on{border:2.5px solid #1b57b8;color:#1b57b8;font-weight:800;opacity:1}.strip span.done{opacity:.45}
.ft2{display:grid;grid-template-columns:1fr 1fr;gap:22px;align-items:start}.ft2 h4{font:700 16px Inter,sans-serif;margin:0 0 6px;color:#4d5b70}@media(max-width:700px){.ft2{grid-template-columns:1fr}}
` }));
  // Bars for a ticket's totals, one per kind. The winner is dark and its name is green.
  const scores = (r) => { const top = Math.max(1, ...r.scores.values()); return [...r.scores].map(([k, s]) => `<div class="sc${k === r.kind && s > 0 ? " win" : ""}"><span class="k">${esc(k)}</span><span class="t"><em style="width:${(100 * s) / top}%"></em></span><span class="n">${s}</span></div>`).join(""); };
  return { EXAMPLES, TESTS, COMMON, el, esc, all, words, train, sort, player, scores };
})();
