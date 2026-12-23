// The path through the book: one neuron, up to your own small language model.
// One file draws it everywhere. The book page and class page use it as a module (components/site/Journey.tsx).
// A chapter uses it as a script: <div id="jn"></div><script src="data/journey.js"></script><script>JN.draw("#jn", 5)</script>
// where 5 is the chapter number. The stage that chapter belongs to is marked, and the stages before it are filled in.
(function () {
  const B = "#1b57b8", O = "#f07f1b", P = "#6b3fa0", G = "#17703f", K = "#16233a", L = "#b9c6da";
  const dot = (x, y, r, c, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill || "#fff"}" stroke="${c}" stroke-width="3"/>`;
  const line = (x1, y1, x2, y2, c, w) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w || 2.5}" stroke-linecap="round" fill="none"/>`;
  const word = (x, y, t, c, s) => `<text x="${x}" y="${y}" font-size="${s || 17}" font-weight="750" fill="${c || K}" font-family="Inter,Mona Sans,system-ui,sans-serif">${t}</text>`;
  const arrow = (x1, y, x2, c) => line(x1, y, x2 - 3, y, c, 3) + `<path d="M${x2 - 8} ${y - 6}L${x2} ${y}L${x2 - 8} ${y + 6}" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

  // Every picture is 120 by 90.
  function neuron() {
    return [18, 45, 72].map((y, i) => line(24, y, 62, 45, O, [2.5, 6, 3.5][i]) + dot(18, y, 7, B, "#dfeafa")).join("") + arrow(80, 45, 112, G) + dot(66, 45, 16, P, "#f3edfa");
  }
  // The error curve, with the prediction stepping down to the bottom.
  function learns() {
    const y = (x) => 76 - 0.0235 * (x - 60) * (x - 60);
    let d = "";
    for (let x = 8; x <= 112; x += 4) d += (d ? "L" : "M") + x + " " + y(x).toFixed(1);
    const at = [14, 29, 41, 50, 60];
    return `<path d="${d}" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>` +
      at.slice(1).map((x, i) => line(at[i], y(at[i]) - 7, x, y(x) - 7, O, 2.5)).join("") +
      at.map((x, i) => `<circle cx="${x}" cy="${(y(x) - 7).toFixed(1)}" r="${i === 4 ? 8 : 5}" fill="${i === 4 ? G : O}"/>`).join("");
  }
  function deep() {
    const cols = [[14, 3, B, "#dfeafa"], [45, 4, P, "#f3edfa"], [76, 4, P, "#f3edfa"], [107, 2, G, "#e4f5ea"]];
    const ys = (n) => Array.from({ length: n }, (_, i) => 45 + (i - (n - 1) / 2) * 21);
    let s = "";
    for (let c = 0; c < 3; c++) ys(cols[c][1]).forEach((a) => ys(cols[c + 1][1]).forEach((b) => (s += line(cols[c][0], a, cols[c + 1][0], b, "#f5b277", 1.4))));
    return s + cols.map(([x, n, c, f]) => ys(n).map((y) => dot(x, y, 6.5, c, f)).join("")).join("");
  }
  // A handwritten 7 made of pixels, with the small window a convolution slides across it.
  function sees() {
    const rows = ["........", ".######.", ".....##.", "....##..", "...##...", "...#....", "..##....", "........"];
    let s = `<rect x="18" y="5" width="80" height="80" rx="4" fill="#0f1d38"/>`;
    rows.forEach((r, j) => r.split("").forEach((v, i) => { if (v === "#") s += `<rect x="${18 + i * 10}" y="${5 + j * 10}" width="10" height="10" fill="#fff"/>`; }));
    return s + `<rect x="58" y="15" width="30" height="30" rx="3" fill="${O}" fill-opacity=".28" stroke="${O}" stroke-width="4"/>`;
  }
  // Words as points: the ones that mean similar things sit close together.
  function words() {
    return `<ellipse cx="38" cy="29" rx="34" ry="25" fill="#dfeafa"/><ellipse cx="82" cy="66" rx="34" ry="21" fill="#fff0de"/>` +
      word(19, 27, "cat", B) + word(34, 45, "dog", B) + word(53, 66, "bus", "#b4560a") + word(76, 81, "train", "#b4560a");
  }
  // The same cell at every word, handing what it remembers to the next one.
  function remembers() {
    return [20, 60, 100].map((x, i) => `<rect x="${x - 13}" y="16" width="26" height="30" rx="7" fill="#f3edfa" stroke="${P}" stroke-width="3"/>` +
      line(x, 62, x, 49, B, 3) + (i < 2 ? arrow(x + 14, 31, x + 26, O) : "")).join("") +
      word(6, 80, "the", B, 16) + word(47, 80, "cat", B, 16) + word(88, 80, "sat", B, 16);
  }
  // A page the model is writing, one word at a time.
  function writes() {
    return `<rect x="10" y="5" width="100" height="80" rx="9" fill="#fff" stroke="${K}" stroke-width="3"/>` + word(20, 28, "Once upon", K, 15.5) + word(20, 50, "a time", K, 15.5) + word(20, 72, "there", G, 15.5) +
      `<rect class="jn-cur" x="66" y="58" width="9" height="17" fill="${O}"/>`;
  }

  const stages = [
    { name: "One neuron", about: "It makes a prediction", from: 1, to: 2, pic: neuron },
    { name: "A network that learns", about: "It corrects its own weights", from: 3, to: 4, pic: learns },
    { name: "A deep network", about: "Layers and backpropagation", from: 5, to: 6, pic: deep },
    { name: "One that sees", about: "It reads your handwriting", from: 7, to: 9, pic: sees },
    { name: "One that understands words", about: "NLP and word embeddings", from: 10, to: 10, pic: words },
    { name: "One that remembers", about: "It uses what came before", from: 11, to: 14, pic: remembers },
    { name: "Your own language model", about: "Small, and all yours", from: 15, to: 16, pic: writes },
  ];
  const css = `.jn{--a:var(--jn-accent,#f07f1b);--t:var(--jn-text,currentColor);--m:var(--jn-mute,currentColor);--r:var(--jn-line,#b9c6da);container-type:inline-size;font-family:inherit;color:var(--t)}
.jn ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:10px}
.jn li{margin:0;min-width:0;display:flex;flex-direction:column}
.jn svg{display:block;width:100%;height:auto;box-sizing:border-box;background:#fff;border:2px solid var(--r);border-radius:14px;padding:8%}
.jn .jn-rail{position:relative;height:16px;margin:12px 0 10px}
.jn .jn-rail::before{content:"";position:absolute;top:6px;left:0;right:-10px;height:4px;background:var(--r)}
.jn li:last-child .jn-rail::before{right:50%}.jn li:first-child .jn-rail::before{left:50%}
.jn .jn-rail::after{content:"";position:absolute;left:calc(50% - 8px);top:0;width:16px;height:16px;border-radius:50%;background:var(--r)}
.jn b{display:block;font-size:17px;line-height:1.2;font-weight:750;text-align:center;text-wrap:balance}
.jn small{display:block;font-size:15px;line-height:1.3;margin-top:5px;color:var(--m);text-align:center;text-wrap:balance}
.jn .jn-ch{font-weight:650}
.jn .done .jn-rail::before,.jn .done .jn-rail::after,.jn .here .jn-rail::after{background:var(--a)}
.jn .here svg{border-color:var(--a);box-shadow:0 0 0 2px var(--a)}
.jn .here:not(:first-child) .jn-rail::before{background:linear-gradient(90deg,var(--a) 50%,var(--r) 50%)}.jn .here .jn-rail::after{box-shadow:0 0 0 5px color-mix(in srgb,var(--a) 30%,transparent)}
.jn.at li:not(.here):not(.done) svg{opacity:.55}
.jn .jn-you{color:var(--a);font-weight:750;font-size:15px;text-align:center;margin-bottom:6px;font-style:normal;display:block}
.jn.at .jn-you{min-height:20px}
.jn .jn-now{display:none}
@media(prefers-reduced-motion:no-preference){.jn-cur{animation:jn-cur 1.1s steps(1) infinite}}@keyframes jn-cur{50%{opacity:0}}
@container(max-width:760px){
.jn:not(.at) ol{grid-template-columns:1fr;gap:0}
.jn:not(.at) li{display:grid;grid-template-columns:104px 1fr;column-gap:18px;align-items:center;padding:9px 0;position:relative}
.jn:not(.at) li:not(:last-child)::after{content:"";position:absolute;left:50px;top:calc(100% - 9px);height:18px;width:4px;background:var(--r)}
.jn:not(.at) .jn-rail{display:none}.jn:not(.at) b,.jn:not(.at) small{text-align:left}.jn:not(.at) b{font-size:19px}
.jn.at ol{gap:5px}.jn.at li>div:last-child,.jn.at li>.jn-you{display:none}.jn.at svg{border-radius:8px;border-width:1.5px;padding:5%}.jn.at .jn-rail::before{right:-5px}.jn.at li:last-child .jn-rail::before{right:50%}
.jn.at .jn-now{display:block;margin:4px 0 0;font-size:17px;line-height:1.4}.jn.at .jn-now b{display:inline;text-align:left;color:inherit}}`;

  const chapters = (s) => (s.from === s.to ? `Chapter ${s.from}` : `Chapters ${s.from} ${s.to - s.from > 1 ? "to" : "and"} ${s.to}`);
  /** The whole picture as HTML. Give a chapter number to mark where the reader is, or nothing to show the full path. */
  function html(chapter) {
    const here = chapter ? stages.findIndex((s) => chapter >= s.from && chapter <= s.to) : -1;
    const at = here >= 0;
    return `<div class="jn${at ? " at" : ""}"><style>${css}</style><ol>` + stages.map((s, i) =>
      `<li class="${at && i < here ? "done" : i === here ? "here" : ""}"${i === here ? ' aria-current="step"' : ""}>` +
      (at ? `<i class="jn-you">${i === here ? "You are here" : ""}</i>` : "") +
      `<svg viewBox="0 0 120 90" aria-hidden="true">${s.pic()}</svg><div class="jn-rail"></div>` +
      `<div><b>${s.name}</b>${at ? "" : `<small>${s.about}</small>`}<small class="jn-ch">${chapters(s)}</small></div></li>`).join("") + `</ol>` +
      (at ? `<p class="jn-now">You are here: <b>${stages[here].name}</b>, ${chapters(stages[here]).toLowerCase()}. Next: ${here < 6 ? stages[here + 1].name.toLowerCase() : "a language model at full scale"}.</p>` : "") + `</div>`;
  }
  const JN = { stages: stages.map(({ name, about, from, to }) => ({ name, about, from, to })), html, draw: (el, chapter) => { (typeof el === "string" ? document.querySelector(el) : el).innerHTML = html(chapter); } };
  if (typeof module !== "undefined" && module.exports) module.exports = JN;
  else window.JN = JN;
})();
