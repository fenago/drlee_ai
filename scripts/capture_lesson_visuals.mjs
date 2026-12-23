// Captures each lesson's main visual in light and dark (the header picture and the /learn thumbnail),
// and a 1200x630 share image, into lessons/<slug>/assets/. What to capture is in lessons/<slug>/hero.json:
//   fig: the widget's id, setup: script run on it first (f is the widget), select: the parts to show,
//   share: the two title lines for the share image, alt and cta: the header picture's text and link.
//
//   npm i --no-save puppeteer-core
//   node scripts/capture_lesson_visuals.mjs [base URL, default https://drlee.ai] [slug ...]
//
// Then rerun scripts/publish_lesson.py for each lesson, which copies the pictures onto the page.
import fs from "fs";
import os from "os";
import path from "path";
import puppeteer from "puppeteer-core";

const base = process.argv[2] || "https://drlee.ai";
const only = process.argv.slice(3);
const slugs = (only.length ? only : fs.readdirSync("lessons")).filter(s => fs.existsSync(`lessons/${s}/hero.json`));
const chrome = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
// The same dark mode scripts/publish_lesson.py puts on the page.
const DARK = ":root[data-theme=dark]{color-scheme:light!important}:root[data-theme=dark] :is(main,dialog){background:#fff;filter:invert(.94) hue-rotate(180deg)}:root[data-theme=dark] :is(main,dialog) :is(img,video,picture,iframe,.keep){filter:invert(1) hue-rotate(180deg)}";
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "lesson-visuals-"));

const B = await puppeteer.launch({ executablePath: chrome, headless: "new", args: process.env.CHROME_ARGS?.split(" ") ?? [] });
for (const slug of slugs) {
  const h = JSON.parse(fs.readFileSync(`lessons/${slug}/hero.json`, "utf8"));
  const page = base.includes("localhost") ? `${base}/learn-pages/${slug}.html` : `${base}/learn/${slug}`;
  for (const theme of ["light", "dark"]) {
    const p = await B.newPage();
    await p.setViewport({ width: 820, height: 1400, deviceScaleFactor: 2 });
    await p.goto(page, { waitUntil: "networkidle0" });
    await new Promise(r => setTimeout(r, 1200));
    const clip = await p.evaluate((h, theme, DARK) => {
      const s = document.createElement("style"); s.textContent = DARK; document.head.append(s);
      document.documentElement.dataset.theme = theme;
      const f = document.getElementById(h.fig); new Function("f", h.setup || "")(f);
      const els = [...f.querySelectorAll(h.select)];
      // Hide everything in the widget that isn't a chosen part, so no neighbor shows at the edges.
      const keep = new Set(); els.forEach(e => { for (let a = e; a && a !== f; a = a.parentElement) keep.add(a); });
      els.forEach(e => { for (let a = e; a && a !== f; a = a.parentElement) [...a.parentElement.children].forEach(c => { if (!keep.has(c)) c.style.visibility = "hidden"; }); });
      f.scrollIntoView();
      const rs = els.map(e => e.getBoundingClientRect());
      const x = Math.min(...rs.map(r => r.left)) - 14, y = Math.min(...rs.map(r => r.top)) - 14;
      return { x: x + scrollX, y: y + scrollY, width: Math.max(...rs.map(r => r.right)) + 14 - x, height: Math.max(...rs.map(r => r.bottom)) + 14 - y };
    }, h, theme, DARK);
    await new Promise(r => setTimeout(r, 500));
    await p.screenshot({ path: `lessons/${slug}/assets/hero-${theme}.webp`, type: "webp", quality: 88, clip, captureBeyondViewport: true });
    await p.screenshot({ path: `${tmp}/${slug}-${theme}.png`, clip, captureBeyondViewport: true });
    await p.close();
  }
  const p = await B.newPage();
  await p.setViewport({ width: 1200, height: 630 });
  const img = "data:image/png;base64," + fs.readFileSync(`${tmp}/${slug}-light.png`).toString("base64");
  const [t1, t2] = h.share;
  await p.setContent(`<html><body style="margin:0;width:1200px;height:630px;background:#0b244f;display:flex;align-items:center;gap:40px;padding:0 56px;box-sizing:border-box;font-family:Inter,Helvetica,Arial,sans-serif;color:#fff;overflow:hidden">
    <div style="flex:0 0 470px"><div style="font-weight:700;font-size:20px;color:#f6a04d;letter-spacing:.02em;margin-bottom:18px">FREE INTERACTIVE LESSON</div>
    <div style="font-weight:800;font-size:54px;line-height:1.08;margin-bottom:18px">${t1}</div><div style="font-weight:500;font-size:26px;line-height:1.35;color:#dbe6fb">${t2}</div>
    <div style="font-weight:600;font-size:22px;margin-top:34px;opacity:.9">drlee.ai/learn</div></div>
    <div style="flex:1;height:540px;display:flex;align-items:center;justify-content:center"><img src="${img}" style="max-width:100%;max-height:540px;border-radius:16px;box-shadow:0 20px 50px rgba(0,0,0,.4);background:#fff"></div></body></html>`, { waitUntil: "load" });
  await p.screenshot({ path: `lessons/${slug}/assets/share.png` });
  await p.close();
  console.log("captured", slug);
}
await B.close();
