// Shared by this lesson's live visuals: the real Gemma 4 files on Ollama, the memory arithmetic, and the step player.
// Blue is how many numbers a model has, orange is the bytes for each number, purple is the total, green is the answer.
window.PL ??= (() => {
  // Checked at ollama.com/library/gemma4 and each tag page: parameters and download size of each 4-bit (Q4_K_M) file.
  // kind: "e" = an edge model named for its effective size, "moe" = mixture of experts, "dense" = every number works on every word.
  const MODELS = [
    { tag: "gemma4:e2b", params: 4.65, file: 4.6, kind: "e" },
    { tag: "gemma4:e4b", params: 7.52, file: 6.6, kind: "e" },
    { tag: "gemma4:12b", params: 11.9, file: 8.0, kind: "dense" },
    { tag: "gemma4:26b", params: 25.2, file: 19, kind: "moe" },
    { tag: "gemma4:31b", params: 30.7, file: 20, kind: "dense" },
  ];
  const ROOM = 1.2;  // add a fifth for working memory while it talks: a rough allowance, not a rule
  const SHARE = 0.75; // keep about a quarter of your memory for everything else on the computer
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const gb = (x) => (x >= 10 ? x.toFixed(0) : x >= 1 ? x.toFixed(1) : x.toFixed(2)).replace(/\.0+$/, "") + " GB";
  const plain = (params, bits) => (params * bits) / 8; // billions of numbers × bytes each = gigabytes
  // Spread the values over 2^bits evenly spaced levels between the smallest and the largest, and round each one to the nearest.
  const squeeze = (w, bits) => { const n = 2 ** bits, lo = Math.min(...w), hi = Math.max(...w), step = (hi - lo) / (n - 1); return w.map((x) => lo + Math.round((x - lo) / step) * step); };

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
.ctl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:14px}.ctl button,.plbtn{font:650 16px Inter,sans-serif;min-height:46px;padding:0 18px;border-radius:12px;border:1.5px solid #14305f;background:#fff;color:#14305f;cursor:pointer}.ctl button.main,.plbtn.main{background:#f07f1b;border-color:#f07f1b;color:#16233a}.ctl button:disabled,.plbtn:disabled{opacity:.4;cursor:default}.ctl .count{font:650 16px Inter,sans-serif;color:#4d5b70;margin-left:4px}.plbtn[aria-pressed=true]{background:#14305f;color:#fff}
.plrow{display:grid;grid-template-columns:1fr 34px 1.2fr 34px 1fr;gap:10px;align-items:center;background:#f7f9fc;border-radius:16px;padding:14px;margin-top:10px}.plrow i{font:800 26px Inter,sans-serif;text-align:center;font-style:normal;color:#4d5b70}.plbox{border:3px solid #1b57b8;background:#fff;border-radius:12px;padding:12px;font:700 17px/1.4 Inter,sans-serif;color:#1b57b8}.plbox small{display:block;font:600 14.5px/1.4 Inter,sans-serif;color:#4d5b70}.plbox.mid{border-color:#6b3fa0;color:#6b3fa0}.plbox.out{border-color:#17703f;color:#17703f;background:#e4f5ea}.plbox.warn{border-color:#b3261e;color:#b3261e;background:#fdecea}
.plrow h4{grid-column:1/-1;font:800 18px Inter,sans-serif;margin:0;color:#14305f}@media(max-width:760px){.plrow{grid-template-columns:1fr;gap:6px}.plrow i{transform:rotate(90deg);line-height:1}}
.plbar{position:relative;height:34px;border-radius:10px;background:#f2f5fa;border:2px solid #cfd8e6;overflow:hidden;margin:6px 0}.plbar em{position:absolute;left:0;top:0;bottom:0;background:#6b3fa0;border-radius:8px 0 0 8px;transition:width .3s}.plbar em.over{background:#b3261e}.plbar b{position:absolute;top:0;bottom:0;border-left:3px dashed #16233a}.pllab{display:flex;justify-content:space-between;gap:10px;font:650 15px/1.35 Inter,sans-serif;color:#4d5b70;flex-wrap:wrap}
.pltbl{width:100%;border-collapse:collapse;font:16px Inter,sans-serif;margin:10px 0 0}.pltbl th,.pltbl td{padding:8px 10px;border-bottom:1px solid #dfe5ee;text-align:left}.pltbl th{font-size:14.5px;color:#4d5b70}.pltbl td{font-variant-numeric:tabular-nums}.pltbl tr.hot td{background:#fff3e4;font-weight:700}
` }));
  return { MODELS, ROOM, SHARE, el, gb, plain, squeeze, player };
})();
