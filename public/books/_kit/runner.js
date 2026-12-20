// Turns every .py box into an editor with Run, Stop and Start over. Python downloads the first time someone presses Run.
(() => {
  const SRC = document.currentScript.src;
  let worker, warm = false, n = 0; const waiting = new Map();
  const boot = () => {
    if (worker) return worker;
    worker = new Worker(new URL("./py-worker.mjs", SRC), { type: "module" });
    worker.onmessage = ({ data }) => { if (data.ready) { warm = true; return; } if (data.broken) { waiting.forEach((w) => w({ done: true, error: "Python didn't load. Check your connection and press Run again." })); waiting.clear(); stop(); return; } waiting.get(data.id)?.(data); };
    worker.onerror = () => { waiting.forEach((w) => w({ done: true, error: "Python can't run in this browser. Open the notebook in Colab instead." })); waiting.clear(); stop(); };
    return worker;
  };
  const stop = () => { worker?.terminate(); worker = null; warm = false; };
  document.querySelectorAll(".py").forEach((box) => {
    const start = box.querySelector("textarea").value.replace(/\s+$/, ""), ta = box.querySelector("textarea"), out = box.querySelector("output");
    const [run, again, halt] = ["run", "again", "stop"].map((k) => box.querySelector("." + k)), check = box.querySelector("script[type='text/check']")?.textContent;
    const fit = () => { ta.style.height = "auto"; ta.style.height = ta.scrollHeight + 2 + "px"; };
    ta.value = start; fit(); addEventListener("resize", fit); document.fonts?.ready.then(fit);
    ta.addEventListener("input", fit);
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run.click(); }
      if (e.key === "Escape") ta.dataset.free = 1; // Escape, then Tab, leaves the editor
      else if (e.key === "Tab" && !ta.dataset.free && !e.shiftKey) { e.preventDefault(); ta.setRangeText("    ", ta.selectionStart, ta.selectionEnd, "end"); }
      else if (e.key !== "Tab") delete ta.dataset.free;
    });
    again.addEventListener("click", () => { ta.value = start; fit(); out.replaceChildren(); out.hidden = true; });
    const cp = box.querySelector(".copyit"); cp?.addEventListener("click", async () => { try { await navigator.clipboard.writeText(ta.value); cp.textContent = "Copied"; } catch { ta.select(); cp.textContent = "Press Ctrl+C"; } setTimeout(() => (cp.textContent = "Copy"), 2000); });
    let mine;
    const end = () => { run.disabled = false; run.textContent = check ? "Check my code" : "Run"; halt.hidden = true; waiting.delete(mine); };
    const line = (t, c) => { const p = document.createElement(c ? "p" : "span"); if (c) p.className = c; p.textContent = t; out.append(p); out.hidden = false; return p; };
    halt.addEventListener("click", () => { stop(); line("Stopped.", "note"); end(); });
    run.addEventListener("click", () => {
      boot(); mine = ++n; out.replaceChildren(); run.disabled = true; halt.hidden = false;
      const note = line(warm ? "Running..." : "Getting Python ready. This takes a few seconds the first time.", "note"); run.textContent = "Running...";
      let long = 0;
      waiting.set(mine, (d) => {
        note.remove();
        if (d.out) { if ((long += d.out.length) < 20000) line(d.out); return; }
        if (d.error) line(d.error, "bad");
        if (d.verdict) line(d.verdict.say, d.verdict.ok ? "good" : "bad");
        if (!out.childNodes.length) line("It ran, and printed nothing.", "note");
        end();
      });
      worker.postMessage({ id: mine, code: ta.value, check, files: (box.dataset.files || "").split(" ").filter(Boolean).map((f) => new URL(f, location.href).href) });
    });
  });
})();
