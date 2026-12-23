// A whiteboard for drawing an idea from memory. Everything stays in this browser until the reader saves a picture.
(() => {
  const INK = window.BOARD_INK || [["#1b57b8", "what goes in"], ["#d96a0b", "weights"], ["#6b3fa0", "the total"], ["#17703f", "the answer"], ["#16233a", "anything else"]], TOOLS = [["pen", "Pen"], ["arrow", "Arrow"], ["circle", "Circle"], ["box", "Box"], ["text", "Words"], ["erase", "Eraser"]];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, btn = (x, c) => { const b = el("button", c, x); b.type = "button"; return b; };
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window, or full */ } } };
  const tip = (g, [x1, y1], [x2, y2]) => { const a = Math.atan2(y2 - y1, x2 - x1); g.beginPath(); g.moveTo(x2, y2); for (const d of [0.45, -0.45]) g.lineTo(x2 - Math.cos(a + d) * 34, y2 - Math.sin(a + d) * 34); g.closePath(); g.fill(); };
  function paint(g, o) {
    g.strokeStyle = g.fillStyle = o.c; g.lineWidth = 7; g.lineCap = g.lineJoin = "round";
    if (o.t === "pen") { g.beginPath(); o.p.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); if (o.p.length === 1) g.lineTo(o.p[0][0] + 0.1, o.p[0][1]); g.stroke(); }
    if (o.t === "arrow") { const a = Math.atan2(o.b[1] - o.a[1], o.b[0] - o.a[0]); g.beginPath(); g.moveTo(...o.a); g.lineTo(o.b[0] - Math.cos(a) * 20, o.b[1] - Math.sin(a) * 20); g.stroke(); tip(g, o.a, o.b); }
    if (o.t === "circle") { g.beginPath(); g.ellipse((o.a[0] + o.b[0]) / 2, (o.a[1] + o.b[1]) / 2, Math.abs(o.b[0] - o.a[0]) / 2, Math.abs(o.b[1] - o.a[1]) / 2, 0, 0, 7); g.stroke(); }
    if (o.t === "box") { g.beginPath(); g.roundRect(Math.min(o.a[0], o.b[0]), Math.min(o.a[1], o.b[1]), Math.abs(o.b[0] - o.a[0]), Math.abs(o.b[1] - o.a[1]), 18); g.stroke(); }
    if (o.t === "text") { g.font = `700 ${o.z ?? 44}px Inter, system-ui, sans-serif`; g.textBaseline = "middle"; g.fillText(o.s, o.a[0], o.a[1]); o.w = g.measureText(o.s).width; }
  }
  const near = (o, [x, y]) => { const R = 34, seg = ([a, b], [c, d]) => { const L = (c - a) ** 2 + (d - b) ** 2, t = L ? Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / L)) : 0; return Math.hypot(x - a - t * (c - a), y - b - t * (d - b)) < R; };
    if (o.t === "pen") return o.p.some((q, i) => seg(q, o.p[i + 1] ?? q)); if (o.t === "arrow") return seg(o.a, o.b); if (o.t === "text") return x > o.a[0] - R && x < o.a[0] + (o.w ?? 200) + R && Math.abs(y - o.a[1]) < 40;
    const [l, r] = [o.a[0], o.b[0]].sort((p, q) => p - q), [t, b] = [o.a[1], o.b[1]].sort((p, q) => p - q); return x > l - R && x < r + R && y > t - R && y < b + R && !(x > l + R && x < r - R && y > t + R && y < b - R); };

  document.querySelectorAll(".board").forEach((B) => {
    const T = JSON.parse(B.querySelector("script").textContent), key = "drlee-board-" + B.dataset.id, H = innerWidth < 640 ? 1250 : 620, W = 1000, saved = store.get(key);
    const S = T.map((_, i) => saved?.[i] ?? { o: [], say: "", ticks: [], seen: false, h: H });
    let k = 0, tool = "pen", ink = 4, live = null, undo = [];
    const tabs = el("div", "btabs"), ask = el("div", "bask"), bar = el("div", "bbar"), pal = el("div", "bpal"), hold = el("div", "bhold"), cv = el("canvas"), g = cv.getContext("2d"), say = el("label", "bsay"), ta = el("textarea"), act = el("div", "bact"), note = el("p", "bnote"), back = el("div", "bback");
    note.setAttribute("role", "status"); cv.setAttribute("aria-label", "Whiteboard. Draw here. If you can't draw, describe your picture in the box below."); ta.rows = 2; ta.maxLength = 400; say.append("Now say it in a sentence or two, as if a friend asked", ta); hold.append(cv);
    const keep = () => store.set(key, S), draw = () => { const s = S[k]; if (cv.height !== s.h) cv.height = s.h; g.fillStyle = "#fff"; g.fillRect(0, 0, W, s.h); s.o.forEach((o) => paint(g, o)); if (live) paint(g, live); und.disabled = !undo.length; };
    cv.width = W; cv.height = H;
    T.forEach((t, i) => { const b = btn(`${i + 1}. ${t.title}`); b.onclick = () => go(i); tabs.append(b); });
    TOOLS.forEach(([id, n]) => { const b = btn(n); b.onclick = () => { tool = id; mark(); }; b.dataset.tool = id; bar.append(b); });
    const und = btn("Undo"), clr = btn("Clear"); bar.append(und, clr);
    const change = () => { undo.push(JSON.stringify(S[k].o)); if (undo.length > 60) undo.shift(); };
    und.onclick = () => { if (undo.length) { S[k].o = JSON.parse(undo.pop()); keep(); draw(); } }; clr.onclick = () => { if (S[k].o.length) { change(); S[k].o = []; keep(); draw(); } };
    INK.forEach(([c, n], i) => { const b = btn(n); b.style.setProperty("--c", c); b.onclick = () => { ink = i; if (tool === "erase") tool = "pen"; mark(); }; pal.append(b); });
    const mark = () => { bar.querySelectorAll("[data-tool]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tool === tool)); [...pal.children].forEach((b, i) => b.setAttribute("aria-pressed", i === ink)); cv.style.cursor = tool === "erase" ? "cell" : tool === "text" ? "text" : "crosshair"; };
    const at = (e) => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * W), Math.round((e.clientY - r.top) / r.height * S[k].h)]; };
    const rub = (p) => { const i = S[k].o.findLastIndex((o) => near(o, p)); if (i >= 0) { change(); S[k].o.splice(i, 1); keep(); draw(); } };
    const write = (p, e) => { hold.querySelector("input")?.blur(); const n = el("input"), r = cv.getBoundingClientRect(); n.maxLength = 40; n.placeholder = "Type, then Enter"; n.setAttribute("aria-label", "Words to put on the board"); n.style.cssText = `left:${Math.min(e.clientX - r.left, r.width - 190)}px;top:${Math.max(0, e.clientY - r.top - 24)}px;color:${INK[ink][0]}`; let done = false; const c = INK[ink][0], board = k;
      const end = (ok) => { if (done) return; done = true; if (ok && n.value.trim() && board === k) { change(); S[k].o.push({ t: "text", c, a: p, s: n.value.trim(), z: S[k].h > 1000 ? 66 : 44 }); keep(); } n.remove(); draw(); }; n.onkeydown = (x) => { if (x.key === "Enter") end(true); if (x.key === "Escape") end(false); }; n.onblur = () => end(true); hold.append(n); n.focus(); };
    cv.addEventListener("pointerdown", (e) => { if (e.button) return; e.preventDefault(); const p = at(e); if (tool === "text") return write(p, e); cv.setPointerCapture(e.pointerId); if (tool === "erase") { live = null; cv.dataset.rub = 1; return rub(p); } live = tool === "pen" ? { t: "pen", c: INK[ink][0], p: [p] } : { t: tool, c: INK[ink][0], a: p, b: p }; draw(); });
    cv.addEventListener("pointermove", (e) => { if (cv.dataset.rub) return rub(at(e)); if (!live) return; if (live.t === "pen") live.p.push(at(e)); else live.b = at(e); draw(); });
    const up = () => { delete cv.dataset.rub; if (!live) return; const o = live; live = null; if (o.t === "pen" || Math.hypot(o.b[0] - o.a[0], o.b[1] - o.a[1]) > 24) { change(); S[k].o.push(o); keep(); } draw(); }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    ta.oninput = () => { S[k].say = ta.value; keep(); };
    const chk = btn("Check my drawing", "main"), sav = btn("Save my drawings as a picture"); act.append(chk, sav);
    chk.onclick = () => { if (!S[k].o.length) { note.textContent = "Draw something first. A rough sketch is fine."; return; } S[k].seen = true; note.textContent = ""; keep(); show(); back.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); };
    function show() {
      back.replaceChildren(); back.hidden = !S[k].seen; if (!S[k].seen) return; const t = T[k], L = el("div", "bcheck"), n = el("p", "bcount"), count = () => { const c = S[k].ticks.filter(Boolean).length; n.textContent = c === t.check.length ? "All of them. You've got this one." : `${c} of ${t.check.length}. Add whatever is missing to your drawing. That's where the learning happens.`; };
      L.append(el("h4", "", "Look at your drawing. Tick what's in it.")); t.check.forEach((x, i) => { const l = el("label"), c = el("input"); c.type = "checkbox"; c.checked = !!S[k].ticks[i]; c.onchange = () => { S[k].ticks[i] = c.checked; keep(); count(); }; l.append(c, el("span", "", x)); L.append(l); }); count(); L.append(n); back.append(L);
      const src = document.getElementById(t.compare); if (src) { const c = src.cloneNode(true); c.removeAttribute("id"); c.querySelectorAll("script,h3,.kind,.see,.do,.so,figcaption,.player").forEach((x) => x.remove()); c.className = "teach model"; const d = el("details"); d.append(el("summary", "", "Show me the picture from the chapter"), c); back.append(d); }
    }
    function go(i) { hold.querySelector("input")?.blur(); k = i; undo = []; [...tabs.children].forEach((b, j) => b.setAttribute("aria-pressed", j === i)); ask.replaceChildren(el("p", "", T[i].ask)); ta.value = S[i].say; note.textContent = ""; draw(); show(); }
    const who = el("label", "bwho"), nm = el("input"); nm.maxLength = 60; nm.required = true; nm.autocomplete = "name"; try { nm.value = localStorage.getItem("drlee-name") || ""; } catch { /* fine */ } who.append("Your name (required)", nm);
    sav.onclick = () => {
      const D = T.map((t, i) => [t, S[i]]).filter(([, s]) => s.o.length); if (!D.length) { note.textContent = "Draw something first. A rough sketch is fine."; return; } if (!nm.value.trim()) { note.textContent = "Your name is required. Type it above, then save."; nm.focus(); return; } try { localStorage.setItem("drlee-name", nm.value.trim()); } catch { /* fine */ }
      const x = el("canvas"), q = x.getContext("2d"), wrap = (s) => { q.font = "500 30px Inter, system-ui, sans-serif"; const out = []; let l = ""; for (const w of s.split(/\s+/)) { if (q.measureText(l + " " + w).width > 940 && l) { out.push(l); l = w; } else l = l ? l + " " + w : w; } return l ? [...out, l] : out; }, P = D.map(([t, s]) => ({ t, s, L: wrap(s.say.trim()) })), tall = 150 + P.reduce((h, p) => h + 80 + p.s.h + 60 + p.L.length * 42 + 60, 0);
      x.width = 1080; x.height = tall; q.fillStyle = "#eef3fb"; q.fillRect(0, 0, 1080, tall); q.fillStyle = "#14305f"; q.textBaseline = "alphabetic"; q.font = "800 44px Inter, system-ui, sans-serif"; q.fillText(nm.value.trim(), 40, 70); q.font = "600 26px Inter, system-ui, sans-serif"; q.fillText(`${B.dataset.title}. ${new Date().toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}`, 40, 112); let y = 150;
      P.forEach(({ t, s, L }) => { q.fillStyle = "#16233a"; q.textBaseline = "alphabetic"; q.font = "800 34px Inter, system-ui, sans-serif"; q.fillText(t.title, 40, y + 50); y += 80; q.save(); q.translate(40, y); q.fillStyle = "#fff"; q.fillRect(0, 0, W, s.h); q.beginPath(); q.rect(0, 0, W, s.h); q.clip(); s.o.forEach((o) => paint(q, o)); q.restore(); y += s.h + 46; q.fillStyle = "#16233a"; q.textBaseline = "alphabetic"; q.font = "500 30px Inter, system-ui, sans-serif"; L.forEach((l) => { q.fillText(l, 40, y); y += 42; }); q.font = "600 24px Inter, system-ui, sans-serif"; q.fillStyle = "#4d5b70"; q.fillText(s.seen ? `Found in my own drawing: ${s.ticks.filter(Boolean).length} of ${t.check.length}` : "Not checked yet", 40, y); y += 74; });
      x.toBlob((b) => { const a = el("a"); a.href = URL.createObjectURL(b); a.download = `${nm.value.trim().replace(/[^\p{L}\p{N}]+/gu, "-")}-${B.dataset.id}.png`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); const m = P.length; note.textContent = m === T.length ? "Saved. It's in your downloads." : `Saved with ${m} of ${T.length} drawings. You can draw the rest and save it again.`; });
    };
    B.append(tabs, ask, bar, pal, hold, say, act, note, back, who); who.after(sav); mark(); go(0); document.fonts?.ready.then(draw);
  });
})();
