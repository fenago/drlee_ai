// A chapter quiz. The server grades it and signs the receipt, so a receipt can't be made up in the browser.
(() => {
  const KIT = new URL(".", document.currentScript.src), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private window */ } } };
  const id = () => { let v = store.get("drlee-browser"); if (!v) { v = crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join(""); store.set("drlee-browser", v); } return v; };
  const me = id(), qr = () => new Promise((ok, no) => { if (window.qrcode) return ok(); const s = el("script"); s.src = new URL("qrcode.js", KIT); s.onload = ok; s.onerror = no; document.head.append(s); });
  document.querySelectorAll("form.quiz").forEach((f) => {
    const Q = [...f.querySelectorAll("fieldset")], say = f.querySelector(".qsay"), go = f.querySelector(".qgo"), out = f.querySelector(".receipt"), name = f.querySelector("[name=who]"), tries = "drlee-quiz-" + f.dataset.quiz;
    const mix = () => Q.forEach((q) => { const L = [...q.querySelectorAll("label")]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } q.querySelector(".qwhy").before(...L); });
    const picks = () => Q.map((q) => { const x = q.querySelector("input:checked"); return x ? +x.value : null; });
    const count = () => { const n = picks().filter((x) => x !== null).length; say.textContent = n === Q.length ? "All answered. Check it when you're ready." : `${n} of ${Q.length} answered.`; };
    name.value = store.get("drlee-name") || ""; mix(); count(); f.addEventListener("change", (e) => { e.target.closest("fieldset")?.classList.remove("miss"); if (!go.hidden) count(); });
    f.addEventListener("submit", async (e) => {
      e.preventDefault(); if (go.disabled || go.hidden) return;
      const a = picks(), open = a.indexOf(null);
      if (open >= 0) { Q.forEach((q, i) => q.classList.toggle("miss", a[i] === null)); say.textContent = `Question ${open + 1} still needs an answer.`; Q[open].querySelector("input").focus(); return; }
      if (!name.value.trim()) { say.textContent = "Your name is required. Type it above, then check your answers."; name.focus(); return; }
      go.disabled = true; say.textContent = "Checking..."; const attempt = (+store.get(tries) || 0) + 1;
      try {
        const r = await fetch(f.dataset.grade || "/api/quiz", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ quiz: f.dataset.quiz, name: name.value, answers: a, browser: me, attempt }) }), d = await r.json();
        if (!r.ok) throw new Error(d.error);
        store.set(tries, attempt); store.set("drlee-name", name.value.trim());
        Q.forEach((q, i) => { q.disabled = true; q.classList.add(d.right[i] ? "yes" : "no"); q.querySelectorAll("input").forEach((x) => +x.value === d.key[i] && x.closest("label").classList.add("key")); const w = q.querySelector(".qwhy"); w.hidden = false; w.replaceChildren(el("b", "", d.right[i] ? "Right. " : "Not this time. "), d.why[i]); });
        name.disabled = true; go.hidden = true; say.textContent = "The reason is under each question."; await paper(d);
      } catch (x) { say.textContent = /JSON|fetch|load failed|network/i.test(x.message) ? "That didn't reach the server. Check your connection and try again." : x.message; }
      go.disabled = false;
    });
    async function paper({ receipt: r, line }) {
      const code = line.split(" | ").pop(), left = el("div"), dl = el("dl"), bar = el("div", "qbar");
      const when = new Date(r.when.replace(" UTC", "Z").replace(" ", "T")).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
      left.append(el("small", "", r.quiz), el("strong", "", r.name), el("b", "qscore", r.score.replace("/", " out of ")));
      [["Finished", when], ["Try", r.attempt], ["Browser", r.browser], ["Receipt", code]].forEach(([k, v]) => { const d = el("div"); d.append(el("dt", "", k), el("dd", "", v)); dl.append(d); });
      left.append(dl); const card = el("div", "card"); card.append(left);
      try { await qr(); const q = window.qrcode(0, "M"); q.addData(location.origin + "/books/check.html#" + btoa(String.fromCharCode(...new TextEncoder().encode(line))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")); q.make(); const h = el("div", "qr"); h.innerHTML = q.createSvgTag({ scalable: true, margin: 2 }); h.firstChild.setAttribute("role", "img"); h.firstChild.setAttribute("aria-label", "A code to scan that checks this receipt"); card.append(h); } catch { /* the receipt still works without the picture */ }
      const copy = el("button", "", "Copy receipt"), again = el("button", "", "Take it again"); copy.type = again.type = "button";
      copy.onclick = async () => { try { await navigator.clipboard.writeText(line); copy.textContent = "Copied"; } catch { const t = el("textarea", "", line); t.readOnly = true; copy.replaceWith(t); t.select(); } setTimeout(() => (copy.textContent = "Copy receipt"), 2000); };
      again.onclick = () => { Q.forEach((q) => { q.disabled = false; q.className = ""; q.querySelectorAll("label").forEach((l) => l.classList.remove("key")); q.querySelector(".qwhy").hidden = true; }); f.reset(); name.value = store.get("drlee-name") || ""; name.disabled = false; go.hidden = false; out.hidden = true; mix(); count(); f.scrollIntoView({ block: "start" }); };
      bar.append(copy, again); out.replaceChildren(card, el("p", "", "To hand this in, take a screenshot of the card above, or copy the receipt and paste it. Scanning the square shows that it's real."), bar); out.hidden = false; out.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
    }
  });
})();
