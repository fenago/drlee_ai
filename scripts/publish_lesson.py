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

T = f"{site}/netlify.toml"; toml = open(T).read()   # Netlify serves the page itself; next.config.js only covers local runs
if f'from = "/learn/{slug}"' not in toml:
    open(T, "a").write(f'\n[[redirects]]\n  from = "/learn/{slug}"\n  to = "/learn-pages/{slug}.html"\n  status = 200\n  force = true\n')

Q = f"{site}/lib/quizzes.json"
q = json.load(open(Q)); q.update(json.load(open(f"{built}/lib/quizzes.json"))); json.dump(q, open(Q, "w"), indent=2, ensure_ascii=False); open(Q, "a").write("\n")
print("wrote", f"{out}/{slug}.html", len(h), "bytes")
