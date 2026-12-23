# Interactive free lessons

Each folder here is the source of one lesson at `/learn/<slug>`. The page in `public/learn-pages/` is built from it, so change the source and rebuild, never the HTML.

A lesson is written like a masterclass chapter, with Dr. Lee's masterclass chapter builder (the `masterclass-chapter-builder` skill): diagrams, step-through animations, widgets, Python that runs in the page, and a quiz that grades itself.

To rebuild one, from the site folder:

```bash
python3 <skill>/scripts/build_chapter.py lessons/<slug> --site /tmp/lesson-build --slug learn-<slug> --course <course> --publish 1
python3 scripts/publish_lesson.py lessons/<slug> /tmp/lesson-build . <slug> <course> "<Masterclass name>" "<Page title>"
```

The first command checks the code and writes a chapter page into a scratch folder. The second turns it into a lesson: its own address, byline and ending, and its quiz answers in `lib/quizzes.json`. It never adds a chapter link to a masterclass page.

Then add or update its entry in `lib/learn.ts` (title, description, minutes), which lists it on /learn and on its course page. Its page is `public/learn-pages/<slug>.html`, with its files in `public/learn-pages/<slug>/`; `app/learn/[slug]/route.ts` serves it at `/learn/<slug>`, and the sitemap lists it.

## Its picture and theme

Each lesson's header shows its own best visual, which is also its thumbnail on /learn and the picture people see when the link is shared. `lessons/<slug>/hero.json` says which widget to capture and how to set it up. With the page published once, run `node scripts/capture_lesson_visuals.mjs` (it writes `hero-light.webp`, `hero-dark.webp` and `share.png` into the lesson's `assets/`), then publish the lesson again.

The page's top bar has light, dark and match-my-device buttons. They share the saved choice with the rest of drlee.ai, so a visitor's pick follows them between pages.
