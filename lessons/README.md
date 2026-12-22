# Interactive free lessons

Each folder here is the source of one lesson at `/learn/<slug>`. The page in `public/learn-pages/` is built from it, so change the source and rebuild, never the HTML.

A lesson is written like a masterclass chapter, with Dr. Lee's masterclass chapter builder (the `masterclass-chapter-builder` skill): diagrams, step-through animations, widgets, Python that runs in the page, and a quiz that grades itself.

To rebuild one, from the site folder:

```bash
python3 <skill>/scripts/build_chapter.py lessons/<slug> --site /tmp/lesson-build --slug learn-<slug> --course <course> --publish 1
python3 scripts/publish_lesson.py lessons/<slug> /tmp/lesson-build . <slug> <course> "<Masterclass name>" "<Page title>"
```

The first command checks the code and writes a chapter page into a scratch folder. The second turns it into a lesson: its own address, byline and ending, and its quiz answers in `lib/quizzes.json`. It never adds a chapter link to a masterclass page.

Also set `interactive: true` on the lesson in `lib/learn.ts`. That is what makes `middleware.ts` serve the page at `/learn/<slug>`, instead of the app's plain text version. The sitemap lists every page in `public/learn-pages`.
