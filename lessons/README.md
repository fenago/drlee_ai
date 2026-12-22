# Interactive free lessons

Each folder here is the source of one lesson at `/learn/<slug>`. The page in `public/learn/` is built from it, so change the source and rebuild, never the HTML.

A lesson is written like a masterclass chapter, with Dr. Lee's masterclass chapter builder (the `masterclass-chapter-builder` skill): diagrams, step-through animations, widgets, Python that runs in the page, and a quiz that grades itself.

To rebuild one, from the site folder:

```bash
python3 <skill>/scripts/build_chapter.py lessons/<slug> --site /tmp/lesson-build --slug learn-<slug> --course <course> --publish 1
python3 scripts/publish_lesson.py lessons/<slug> /tmp/lesson-build . <slug> <course> "<Masterclass name>" "<Page title>"
```

The first command checks the code and writes a chapter page into a scratch folder. The second turns it into a lesson: its own address, byline and ending, and its quiz answers in `lib/quizzes.json`. It never adds a chapter link to a masterclass page.

Then add or update its entry in `lib/learn.ts` (title, description, minutes), which lists it on /learn and on its course page. Its page is `public/learn/<slug>.html`, which Netlify serves at `/learn/<slug>` (`next.config.js` does the same locally); its files are in `public/learn-pages/<slug>/`, and the sitemap lists it.
