// Shared by this lesson's live visuals: the training text, the counting, and the step player.
// Blue is the word it's looking at, green is the word that came next, purple is a count.
window.LM ??= (() => {
  const TEXT = "the cat sat on the mat . the dog sat on the rug . the cat saw the dog .";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  // Words, with full stops, question marks and exclamation marks kept as words of their own.
  const split = (s) => s.toLowerCase().replace(/[“”"()\[\]{}:;,_*]/g, " ").replace(/([.!?])/g, " $1 ").split(/\s+/).filter(Boolean);
  // counts[looking back][next word] = how many times. With look = 2, "looking back" is two words.
  function count(words, look = 1) {
    const c = new Map();
    for (let i = look; i < words.length; i++) {
      const k = words.slice(i - look, i).join(" "), m = c.get(k) ?? new Map();
      m.set(words[i], (m.get(words[i]) ?? 0) + 1); c.set(k, m);
    }
    return c;
  }
  const total = (m) => [...m.values()].reduce((a, b) => a + b, 0);
  const pick = (m, rnd = Math.random) => { let r = rnd() * total(m); for (const [w, n] of m) if ((r -= n) < 0) return w; return [...m.keys()].pop(); };
  // Bars for one word's guesses, biggest first. Chances are shown in 100, so nobody has to read decimals.
  const bars = (m, hot) => { const t = total(m); return [...m].sort((a, b) => b[1] - a[1]).map(([w, n]) => `<div class="lmb${w === hot ? " hot" : ""}"><span class="w">${w === "." ? "full stop" : esc(w)}</span><span class="t"><em style="width:${(100 * n) / t}%"></em></span><span class="n">${n} of ${t}<small>${Math.round((100 * n) / t)} in 100</small></span></div>`).join(""); };

  // Back, Next step, Play it all, Start over. Nothing moves until the reader presses something.
  function player(box, n, wait, draw, { steps = true } = {}) {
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
.ctl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:14px}.ctl button,.lmbtn{font:650 16px Inter,sans-serif;min-height:46px;padding:0 18px;border-radius:12px;border:1.5px solid #14305f;background:#fff;color:#14305f;cursor:pointer}.ctl button.main,.lmbtn.main{background:#f07f1b;border-color:#f07f1b;color:#16233a}.ctl button:disabled,.lmbtn:disabled{opacity:.4;cursor:default}.ctl .count{font:650 16px Inter,sans-serif;color:#4d5b70;margin-left:4px}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin:14px 0}.chips span{font:650 17px/1 Inter,sans-serif;padding:9px 11px;border-radius:10px;background:#f2f5fa;border:2px solid #dfe5ee;color:#16233a}.chips .a{background:#eef3fb;border-color:#1b57b8;color:#1b57b8}.chips .b{background:#e4f5ea;border-color:#17703f;color:#17703f}.chips .done{opacity:.55}
.lmb{display:grid;grid-template-columns:minmax(64px,auto) 1fr auto;gap:10px;align-items:center;margin:6px 0;font:650 17px Inter,sans-serif;color:#16233a}.lmb .t{height:18px;background:#f2f5fa;border-radius:9px;overflow:hidden}.lmb em{display:block;height:100%;background:#c9b8e0;border-radius:9px;transition:width .3s}.lmb.hot em{background:#6b3fa0}.lmb.hot .w{color:#17703f}.lmb .n{font-variant-numeric:tabular-nums;color:#6b3fa0;text-align:right;white-space:nowrap}.lmb small{display:block;font:600 13.5px Inter,sans-serif;color:#4d5b70}
.lmtbl{width:100%;border-collapse:collapse;font:16px Inter,sans-serif;margin:8px 0 0}.lmtbl th,.lmtbl td{padding:8px 10px;border-bottom:1px solid #dfe5ee;text-align:left;vertical-align:top}.lmtbl th{font-weight:700;color:#4d5b70;font-size:14.5px}.lmtbl td:first-child{font-weight:800;color:#1b57b8;white-space:nowrap}.lmtbl .nx{display:inline-block;margin:0 6px 6px 0;padding:4px 8px;border-radius:8px;background:#e4f5ea;color:#17703f;font-weight:700}.lmtbl .nx b{color:#6b3fa0;margin-left:5px}.lmtbl tr.hot td{background:#fff3e4}.lmtbl .nx.new{outline:3px solid #f07f1b}
.lm2{display:grid;grid-template-columns:1.1fr 1fr;gap:22px;align-items:start}.lm2 h4{font:700 16px Inter,sans-serif;margin:0 0 6px;color:#4d5b70}@media(max-width:700px){.lm2{grid-template-columns:1fr}}
` }));
  return { TEXT, el, esc, split, count, total, pick, bars, player };
})();
