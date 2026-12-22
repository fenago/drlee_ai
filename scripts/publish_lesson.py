"""Copy a lesson built by the masterclass chapter builder onto the site at /learn/<slug>.

  publish.py LESSON_DIR BUILT_SITE REAL_SITE slug course "Course name" "Page title"

The builder writes a book chapter. This turns it into a free lesson: its own address, byline,
ending and quiz entry. It never touches lib/books.json, so no masterclass gets a chapter link.
"""
import json, os, re, shutil, sys

lesson, built, site, slug, course, cname, ptitle = sys.argv[1:8]
book = f"learn-{slug}"
src = open(f"{built}/public/books/{book}/chapter-1.html").read()
url = f"https://drlee.ai/learn/{slug}"
old = f"https://drlee.ai/books/{book}/chapter-1"
assert old in src, "the builder's address is missing; the template changed"

h = src.replace(old, url)
h = re.sub(r"<title>.*?</title>", f"<title>{ptitle} | DrLee.ai</title>", h, count=1)
h = h.replace(f"https://drlee.ai/books/{book}/img/cover.jpg", "https://drlee.ai/opengraph-image")
h = re.sub(r'<img src="img/cover.jpg" alt="[^"]*">', f'<img src="/covers/{course}.webp" alt="Cover of the {cname} masterclass">', h, count=1)
h = re.sub(r"Chapter 1 of <i>(.*?)</i>, by (.*?)\. Free to read\.", r"A free lesson from the masterclass <i>\1</i>, by \2. Hands-on, about 20 minutes.", h, count=1)
h = h.replace("The promise of this chapter", "The promise of this lesson")
h = h.replace("Want to know when a new chapter is out? I'll email you. It's free.", "Want the next free lesson? I'll email you when it's out. It's free.")
h = h.replace("(chapter end)", "(lesson end)").replace("{where:'chapter end'}", "{where:'lesson end'}")
h = h.replace("I'll write when the next one is ready.", "I'll write when the next lesson is ready.")

# Light, dark or match my device. Same saved choice and default as the rest of drlee.ai (lib/theme.ts).
# The lesson's visuals use fixed light colors, so dark mode turns the body's colors around,
# and turns pictures back so they keep their own colors. The navy top bar and header stay as they are.
theme_js = ("<script>(function(){var d=document.documentElement,q=matchMedia('(prefers-color-scheme: dark)');"
    "function paint(m){var k=m==='dark'||(m!=='light'&&q.matches);d.dataset.theme=k?'dark':'light';d.dataset.mode=m;"
    "document.querySelectorAll('.mode button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.m===m)})}"
    "function saved(){try{return localStorage.getItem('drlee-mode')||'dark'}catch(e){return 'dark'}}"
    "window.setMode=function(m){try{localStorage.setItem('drlee-mode',m)}catch(e){}paint(m)};"
    "paint(saved());q.addEventListener('change',function(){paint(d.dataset.mode)});"
    "addEventListener('DOMContentLoaded',function(){paint(d.dataset.mode)})})();</script>")
theme_css = ("<style>:root[data-theme=dark]{color-scheme:light!important}"
    ":root[data-theme=dark] body{background:#0f0f0f}"
    ":root[data-theme=dark] :is(main,dialog){background:#fff;filter:invert(.94) hue-rotate(180deg)}"
    ":root[data-theme=dark] :is(main,dialog) :is(img,video,picture,iframe,.keep){filter:invert(1) hue-rotate(180deg)}"
    ".mode{display:flex;gap:2px;background:rgba(255,255,255,.12);border-radius:12px;padding:3px}"
    ".mode button{all:unset;cursor:pointer;display:grid;place-items:center;width:40px;height:38px;border-radius:9px;color:#cfdaf0}"
    ".mode button[aria-pressed=true]{background:#fff;color:#0b244f}.mode button:focus-visible{outline:2px solid #f28c28}"
    ".mode svg{width:18px;height:18px}nav>div{width:100%;box-sizing:border-box}nav .navr{display:flex;align-items:center;gap:14px;margin:0 0 0 auto;padding:0;max-width:none}nav .mode{margin:0;max-width:none}nav .navr a{white-space:nowrap}"
    "@media(max-width:480px){nav>div{padding:8px 14px;gap:8px}nav img{height:30px}nav .navr{gap:8px}nav .navr a{font-size:13px}.mode button{width:32px;height:34px}}"
    "header .hero{display:block;text-decoration:none;color:#dbe6fb;max-width:440px;margin-left:auto}"
    "header .hero img{max-width:100%;width:100%;border-radius:14px;box-shadow:0 18px 40px rgba(0,0,0,.35);background:#fff}"
    "header .hero span{display:block;font:600 14px Inter,sans-serif;margin-top:10px;color:#dbe6fb}"
    ":root[data-theme=dark] header .hero .hl,:root:not([data-theme=dark]) header .hero .hd{display:none}</style>")
h = h.replace("</head>", theme_js + theme_css + "</head>", 1)
icon = lambda d: f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'
modes = [("light", "Light", '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
         ("system", "Match my device", '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'),
         ("dark", "Dark", '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>')]
toggle = '<div class="mode" role="group" aria-label="Theme">' + "".join(
    f'<button type="button" data-m="{m}" aria-label="{t}" title="{t}" onclick="setMode(\'{m}\')">{icon(d)}</button>' for m, t, d in modes) + "</div>"
h, n = re.subn(r'(<nav><div><a href="/">.*?</a>)(<a href="/courses/[^"]+">See the masterclass</a>)', r'\1<div class="navr">\2' + toggle.replace("\\", "\\\\") + "</div>", h, count=1)
assert n == 1, "the top bar moved; the template changed"

# The header shows a picture of the lesson's own best visual, in light and dark, linked to the live one.
hero = json.load(open(f"{lesson}/hero.json")) if os.path.exists(f"{lesson}/hero.json") else None
if hero:
    pic = (f'<a class="hero" href="#{hero["fig"]}"><img class="hl" src="/learn-pages/{slug}/hero-light.webp" alt="{hero["alt"]}">'
           f'<img class="hd" src="/learn-pages/{slug}/hero-dark.webp" alt="{hero["alt"]}"><span>{hero["cta"]} &darr;</span></a>')
    h, n = re.subn(r'<img src="/covers/[^"]+" alt="[^"]*">', pic, h, count=1)
    assert n == 1
    h = h.replace("https://drlee.ai/opengraph-image", f"https://drlee.ai/learn-pages/{slug}/share.png")

samples = open(f"{site}/lib/samples.ts").read()
lab = f'<a href="/courses/{course}#sample" style="background:transparent;color:#fff;border:2px solid #fff;margin-left:8px">Try its free lab</a>' if f'"{course}"' in samples else ""
end = (f'<section class="next"><h2>Build the rest of it</h2><p>In <i>{cname}</i> you keep going from this file until the whole thing is yours.</p>'
       f'<a href="/courses/{course}">See the masterclass</a>{lab}'
       f'<p style="margin-top:24px"><a href="/learn" style="background:none;color:#fff;padding:0;text-decoration:underline">More free lessons</a></p>')
h, n = re.subn(r'<section class="next">.*?(?=<form id="list">)', end, h, count=1, flags=re.S)
assert n == 1, "the page ending moved; the template changed"

desc = re.search(r'<meta name="description" content="([^"]*)"', h)[1]
ld = json.dumps({"@context": "https://schema.org", "@type": "LearningResource", "name": ptitle, "description": desc, "url": url,
                 "learningResourceType": "Interactive lesson", "isAccessibleForFree": True, "inLanguage": "en",
                 "author": {"@type": "Person", "name": "Dr. Ernesto Lee"},
                 "isPartOf": {"@type": "Course", "name": cname, "url": f"https://drlee.ai/courses/{course}"}})
h = h.replace("</head>", f'<script type="application/ld+json">{ld}</script></head>', 1)
for left in ("Chapter 1", "chapter-1", "/books/" + book):
    assert left not in h, f"left over from the chapter page: {left}"

out = f"{site}/public/learn-pages"
os.makedirs(f"{out}/{slug}", exist_ok=True)
open(f"{out}/{slug}.html", "w").write(h)
for f in os.listdir(f"{lesson}/assets"):
    shutil.copy(f"{lesson}/assets/{f}", f"{out}/{slug}/")
shutil.copy(f"{built}/notebooks/{book}-ch01.ipynb", f"{site}/notebooks/")

Q = f"{site}/lib/quizzes.json"
q = json.load(open(Q)); q.update(json.load(open(f"{built}/lib/quizzes.json"))); json.dump(q, open(Q, "w"), indent=2, ensure_ascii=False); open(Q, "a").write("\n")
print("wrote", f"{out}/{slug}.html", len(h), "bytes")
