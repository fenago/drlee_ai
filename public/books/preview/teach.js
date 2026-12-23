// The teaching pieces. Nothing moves until the reader moves it.
const SRC = document.currentScript.src;
(async () => {
  const P = (await fetch(new URL("./patients.csv", SRC)).then((r) => r.text())).trim().split("\n").map((l) => l.split(",").map(Number));
  const NS = "http://www.w3.org/2000/svg", W = 760, H = 440, L = 62, R = 18, T = 18, B = 58;
  const X = (v) => L + ((v - 7) / 30) * (W - L - R), Y = (v) => H - B - (v / 30) * (H - B - T);
  const el = (t, a = {}, kids = []) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); [].concat(kids).forEach((c) => e.append(c)); return e; };
  function chart(box, label) {
    const s = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": label });
    s.append(el("rect", { x: L, y: T, width: W - L - R, height: H - T - B, fill: "#F6F8FC", rx: 8 }));
    const tx = (x, y, t, a = "middle", c = "ax") => s.append(el("text", { x, y, "text-anchor": a, class: c }, t));
    [10, 15, 20, 25, 30, 35].forEach((v) => tx(X(v), H - B + 24, v)); [0, 10, 20, 30].forEach((v) => tx(L - 10, Y(v) + 6, v, "end"));
    tx((L + W - R) / 2, H - 8, "Size of the largest cells", "middle", "ax big"); s.append(el("text", { x: 0, y: 0, transform: `translate(18 ${(T + H - B) / 2}) rotate(-90)`, "text-anchor": "middle", class: "ax big" }, "Dents in the outline"));
    const dots = P.map(([a, b, c]) => { const g = el("g", { transform: `translate(${X(a)} ${Y(b)})`, class: "pt" }); g.append(c ? el("path", { d: "M0 -6.5L6.5 0L0 6.5L-6.5 0z" }) : el("circle", { r: 4.8 })); s.append(g); return g; });
    box.querySelector(".stage").replaceChildren(s); return { s, dots };
  }
  const n = (f) => P.filter(f).length;

  // 1. One rule, one line
  document.querySelectorAll("[data-teach=cut]").forEach((box) => {
    const { s, dots } = chart(box, "569 patients. Across is cell size, up is dents. Cancers sit mostly to the upper right and healthy lumps to the lower left, and they overlap in the middle."), r = box.querySelector("input"), say = box.querySelector(".say");
    const shade = el("rect", { y: T, height: H - T - B, fill: "#D63B2B", opacity: .09 }), ln = el("line", { y1: T, y2: H - B, stroke: "#14305F", "stroke-width": 4 }), grip = el("g", {}, [el("rect", { x: -17, y: -24, width: 34, height: 48, rx: 10, fill: "#14305F" }), el("path", { d: "M-5 -8L-11 0L-5 8M5 -8L11 0L5 8", stroke: "#fff", "stroke-width": 3, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" })]);
    s.insertBefore(shade, dots[0]); s.append(ln, grip); grip.style.cursor = "ew-resize"; s.style.touchAction = "pan-y"; let touched = false;
    const draw = () => {
      const c = +r.value, x = X(c); shade.setAttribute("x", x); shade.setAttribute("width", W - R - x); ln.setAttribute("x1", x); ln.setAttribute("x2", x); grip.setAttribute("transform", `translate(${x} ${H - B - 40})`);
      dots.forEach((d, i) => { const [a, , y] = P[i], said = a > c; d.setAttribute("class", `pt ${y ? "ill" : "ok"}${said === !!y ? "" : " wrong"}`); });
      const miss = n((p) => p[0] <= c && p[2]), scare = n((p) => p[0] > c && !p[2]), right = P.length - miss - scare;
      box.querySelector("[data-k=cut]").textContent = c.toFixed(1); box.querySelector("[data-k=right]").textContent = `${right} of 569`; box.querySelector("[data-k=miss]").textContent = miss; box.querySelector("[data-k=scare]").textContent = scare;
      say.textContent = !touched ? "Drag the line left and right. Everyone to the right of it gets told it's cancer." : !miss ? `You caught every cancer. And you told ${scare} healthy people that they have it.` : !scare ? `No healthy person was scared. And ${miss} people with cancer were sent home.` : right >= 522 ? `This is as good as one line gets. ${miss} people with cancer still go home believing they're fine.` : "Better? Find the fewest mistakes. Then try to miss no cancers at all.";
    };
    r.addEventListener("input", () => { touched = true; draw(); });
    const move = (e) => { const b = s.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * W; r.value = Math.min(r.max, Math.max(r.min, 7 + ((x - L) / (W - L - R)) * 30)); touched = true; draw(); };
    grip.addEventListener("pointerdown", (e) => { e.preventDefault(); grip.setPointerCapture(e.pointerId); grip.onpointermove = move; }); grip.addEventListener("pointerup", () => (grip.onpointermove = null)); draw();
  });

  // 2. Cover the answers
  document.querySelectorAll("[data-teach=cover]").forEach((box) => {
    const { s, dots } = chart(box, "The same 569 patients with their diagnoses hidden. Two markers find two groups, and the groups match the real diagnoses for 536 of them.");
    const mk = [0, 1].map((i) => { const g = el("g", { class: "mk" }, [el("circle", { r: 19, fill: "#fff", stroke: i ? "#B4560A" : "#0B7A75", "stroke-width": 6 }), el("text", { y: 7, "text-anchor": "middle", class: "mkt", fill: i ? "#B4560A" : "#0B7A75" }, i ? "B" : "A")]); s.append(g); return g; });
    const near = (c) => P.map(([a, b]) => { const d = c.map(([u, v]) => ((a - u) / 5) ** 2 + ((b - v) / 6.5) ** 2); return d[1] < d[0] ? 1 : 0; });
    const mid = (g) => [0, 1].map((k) => { const q = P.filter((_, i) => g[i] === k); return [0, 1].map((j) => q.reduce((t, p) => t + p[j], 0) / q.length); });
    const C = [[[12, 24], [24, 3]]]; for (let i = 0; i < 12; i++) C.push(mid(near(C[i])));
    const G = C.map(near), moved = (a, b) => a.reduce((t, x, i) => t + (x !== b[i]), 0); let last = 1; while (moved(G[last], G[last - 1])) last++;
    const flip = P.filter((p, i) => G[last][i] === p[2]).length < 285, hit = P.map((p, i) => (flip ? 1 - G[last][i] : G[last][i]) === p[2]), good = hit.filter(Boolean).length;
    const steps = [
      ["The answers are covered.", "You know which of these people have cancer. The machine doesn't. All it gets is two numbers for each person, so to the machine, everyone looks the same.", null, -1],
      ["Drop two markers anywhere.", "The machine is told one thing only: find two groups. It starts with two markers in careless places. It has no idea what the groups might mean.", 0, -1],
      ["Everyone joins the closer marker.", "Each person goes to whichever marker is nearer. It's a poor split, because the markers are in poor places.", 0, 0],
      ["Each marker moves to the middle of its group.", "That's the learning step. The markers were in the wrong place, and the people in each group just told them where the middle is.", 1, 0],
      ["Everyone chooses again.", `The markers moved, so ${moved(G[1], G[0])} people are now closer to the other one. They switch.`, 1, 1],
      ["Move, choose, move, choose.", `After ${last} rounds nobody wants to switch. The machine is finished. It found two groups, and it can't tell you what they are.`, last, last],
      [`Now uncover the answers: ${good} of 569 match.`, `That's ${Math.round((good / 569) * 100)} percent. Nobody ever said the word cancer. The people circled in black are the ${569 - good} it put in the wrong group.`, last, "truth"],
    ];
    const [back, next] = ["back", "next"].map((k) => box.querySelector("." + k)), h = box.querySelector(".step b"), p = box.querySelector(".step span"), c = box.querySelector(".count"); let i = 0;
    const draw = () => {
      const [a, b, m, g] = steps[i]; h.textContent = a; p.textContent = b; c.textContent = `Step ${i + 1} of ${steps.length}`; back.disabled = !i; next.textContent = i === steps.length - 1 ? "Start over" : "Next";
      mk.forEach((x, k) => { x.style.opacity = m === null ? 0 : 1; const [u, v] = C[m ?? 0][k]; x.style.transform = `translate(${X(u)}px, ${Y(v)}px)`; });
      dots.forEach((d, j) => d.setAttribute("class", "pt " + (g === -1 ? "blank" : g === "truth" ? `${P[j][2] ? "ill" : "ok"}${hit[j] ? "" : " wrong"}` : G[g][j] ? "gb" : "ga")));
      box.querySelector(".key").style.visibility = g === "truth" ? "visible" : "hidden"; s.classList.toggle("same", g !== "truth");
    };
    back.addEventListener("click", () => { i--; draw(); }); next.addEventListener("click", () => { i = (i + 1) % steps.length; draw(); }); draw();
  });
})();
