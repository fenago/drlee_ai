---
title: "What Is GraphRAG? Why Plain Search Misses the Answer"
short_title: "What is GraphRAG"
description: "Search finds pages with the right words and still misses answers that sit between documents. Watch it fail, turn pages into a graph of facts, and walk it to the answer."
promise:
  - "You'll see exactly why plain search misses answers that are split across several pages."
  - "You'll turn pages into a knowledge graph by hand: two things and the link between them, again and again."
  - "You'll walk a graph step by step to an answer no single page gives, with proof for every step."
  - "You'll know when GraphRAG is worth it, and when good plain search is enough."
---

# What Is GraphRAG? Why Plain Search Misses the Answer

:::{epigraph}
Often, the information has been recorded, it just cannot be found.
-- Tim Berners-Lee, *Information Management: A Proposal*, 1989
:::

Your organization already knows the answer to most of its hardest questions. The trouble is that the answer is split across several pages, written by people who never met.

Ask a normal search box, or a chatbot hooked up to your files, and it does its best. It finds pages with the right words and hands them over. That works for "what's our refund policy?" It fails for "why does this machine break down every August?"

In this lesson you'll watch it fail on eight short pages, then fix it the way GraphRAG does: turn the pages into facts, join the facts into a map, and walk the map to the answer.

:::{figure} ../images/gr-pieces.png
:label: fig-gr-pieces
:kind: diagram
:alt: A question at the top, "Why does machine 4 break down every August?", and eight short pages below it. Four pages are outlined and numbered as pieces 1 to 4 of the answer. The other four are faded.
:see: These are eight pages out of the thousands a real company has. Each one is a single sentence, to keep things small. The four outlined pages each hold one piece of the answer, with that piece marked in orange. The faded pages are about other things.
:so: The answer exists, but it's spread over four pages, and no page says it. Finding it means putting pieces together, not finding one page.
:width: 100%

Made-up pages, small enough to read in a minute. Real pages are longer, and the problem is the same.
:::

## Watch plain search try

Plain search does something simple. It takes the words in your question, leaves out small words like "why" and "the", and scores every page by how many of those words it shares. The best few pages go to the model, and the model answers from them. That's RAG: retrieval-augmented generation. Look things up first, then generate an answer from what you found.

:::{figure} ../images/gr-search.png
:label: fig-gr-search
:kind: interactive
:alt: A question box above eight page cards, ranked by how many words each shares with the question. Shared words are marked. The top three cards are outlined as the pages the model reads.
:see: The box at the top is your question. Below it are all eight pages, ranked. Words a page shares with your question are marked in orange, and the purple line under each page gives its score. The three outlined pages at the top are all the model gets to read.
:do: Look at where the maker notice landed. Then press the other questions, or type your own, and watch the ranking change.
:so: Plain search ranks pages by shared words. The page with the cause shares no words with the question, so it comes last, and the model never sees it. Search works best when you already know the words of the answer.
:width: 100%

The best page for the question is the worst page for the search.
:::

Here is the same scoring in Python. `words` turns a page into a set of lowercase words, without the small ones. `&` keeps only the words two sets share, and `len` counts them.

```{code-block} python
:class: run
:caption: Score every page against the question
import re

docs = {
    "repair log": "Machine 4 broke down in August 2022, 2023 and 2024.",
    "service log": "Machine 4 is serviced every July by the July crew.",
    "crew notes": "The July crew installs filter F-220 on every visit.",
    "maker notice": "Filter F-220 was recalled in 2021. It clogs in summer heat.",
    "holiday notice": "The plant closes for two weeks in August.",
    "machine 7 manual": "Machine 7 needs new oil every 500 hours.",
    "parts order": "We ordered 40 filters F-110 for machine 7.",
    "safety memo": "Wear gloves when you change a filter.",
}
small = {"why", "does", "do", "the", "a", "in", "is", "what", "which", "when",
         "and", "of", "for", "on", "by", "to"}

def words(text):
    return set(re.findall(r"[a-z0-9-]+", text.lower())) - small

question = "Why does machine 4 break down every August?"
scores = {name: len(words(question) & words(text)) for name, text in docs.items()}

for name in sorted(scores, key=scores.get, reverse=True):
    print(scores[name], name)
```

```text
4 repair log
3 service log
2 machine 7 manual
1 crew notes
1 holiday notice
1 parts order
0 maker notice
0 safety memo
```

Look at the last two lines. The maker notice, the only page that explains anything, scores zero. Change the question in the program to "What is wrong with filter F-220?" and run it again. Now it ranks near the top, because you used the words it contains. But you could only ask that way if you already knew the answer.

## Turn pages into facts

GraphRAG starts long before anyone asks a question. It reads every page and writes down what the page says as facts, all in the same shape: a thing, a link, another thing. "The July crew installs filter F-220" becomes **July crew**, *installs*, **F-220**.

Then it joins the facts. Whenever two facts share a thing, they meet at that thing. The result is a map of dots and lines called a knowledge graph.

:::{figure} ../images/gr-build.png
:label: fig-gr-build
:kind: animation
:alt: A page with one sentence marked, the fact it becomes, and below them a graph of boxes and labeled arrows that grows by one arrow at each step.
:see: At each step, the top left shows one page with the words it reads marked. The top right shows the fact it writes down. Blue words are things, and orange words are the link. Below, the graph grows: things become blue boxes and links become orange arrows. The newest one is green.
:do: Press **Next step** to read one fact at a time, or **Play it all** to watch the whole graph build. Use **Back** to look at a step again.
:so: A knowledge graph is nothing but facts that share things. Facts from different pages join up wherever they mention the same thing, so connections appear that no single page wrote down.
:width: 100%

Seven facts from five pages, joined into one picture.
:::

We wrote these seven facts by hand. In a real GraphRAG system, a language model reads each page and writes them, the same way you'd ask it to summarize. That's the expensive part. It happens once, before any questions, and every fact keeps a note of the page it came from.

## Walk the graph to the answer

Now ask the question again. This time nothing looks for the question's words in the pages. It finds the thing the question is about, Machine 4, and follows the links out from it, one step at a time.

:::{figure} ../images/gr-walk.png
:label: fig-gr-walk
:kind: animation
:alt: The knowledge graph with a path lighting up in green, one step at a time, from Machine 4 to the July crew, to filter F-220, to summer heat. Below it, a list of the facts gathered so far and the page each came from.
:see: The graph is the one you just built. Green boxes and arrows are the ones the walk has reached. The list at the bottom is what it has gathered, each fact with the page it came from.
:do: Press **Next step** to take one step at a time, or **Play it all**.
:so: Three steps from Machine 4 reach the page plain search ranked last. The walk gets there because the July crew connects the two, not because the words match. And every step points back to a page you can check.
:width: 100%

Three steps, three pages, one answer.
:::

Here is the walk in Python. `links` holds the seven facts, each with its page. `walk` starts from one thing. On each step it looks at the things it reached on the step before, follows every link that starts there, and remembers the facts on the way.

```{code-block} python
:class: run
:caption: Walk three steps out from Machine 4
links = [
    ("Machine 4", "broke down in", "August", "repair log"),
    ("Machine 4", "is serviced in", "July", "service log"),
    ("Machine 4", "is serviced by", "July crew", "service log"),
    ("July crew", "installs", "F-220", "crew notes"),
    ("F-220", "was recalled in", "2021", "maker notice"),
    ("F-220", "clogs in", "summer heat", "maker notice"),
    ("Plant", "closes in", "August", "holiday notice"),
]

def walk(start, steps):
    paths = {start: []}          # every thing reached, and the facts on the way
    edge = [start]               # the things reached on the last step
    for _ in range(steps):
        new = []
        for here in edge:
            for a, link, b, page in links:
                if a == here and b not in paths:
                    paths[b] = paths[here] + [(a, link, b, page)]
                    new.append(b)
        edge = new
    return paths

for thing, path in walk("Machine 4", 3).items():
    if path:
        print(len(path), "away:", " -> ".join(["Machine 4"] + [b for a, link, b, page in path]))

print()
print("Why summer heat matters, with proof:")
for a, link, b, page in walk("Machine 4", 3)["summer heat"]:
    print(f"  {a} {link} {b}   (from the {page})")
```

```text
1 away: Machine 4 -> August
1 away: Machine 4 -> July
1 away: Machine 4 -> July crew
2 away: Machine 4 -> July crew -> F-220
3 away: Machine 4 -> July crew -> F-220 -> 2021
3 away: Machine 4 -> July crew -> F-220 -> summer heat

Why summer heat matters, with proof:
  Machine 4 is serviced by July crew   (from the service log)
  July crew installs F-220   (from the crew notes)
  F-220 clogs in summer heat   (from the maker notice)
```

The last three lines are the whole point. Each is a fact, and each names its page. A model that answers from these can say why machine 4 likely fails in August and show you where every piece came from.

::::{exercise} Your turn: write one step of the walk
The heart of a walk is one small question: from this thing, where can I go next? Finish `next_things` so it returns every thing one step on from `thing`. Each link is `(a, link, b)`, and a link starts at `a` and ends at `b`. Press **Check my code** to test it.

```{code-block} python
:class: run
:name: gr-next-things
links = [
    ("Machine 4", "broke down in", "August"),
    ("Machine 4", "is serviced in", "July"),
    ("Machine 4", "is serviced by", "July crew"),
    ("July crew", "installs", "F-220"),
    ("F-220", "was recalled in", "2021"),
    ("F-220", "clogs in", "summer heat"),
]

def next_things(thing):
    found = []
    # for each (a, link, b) in links: if a is thing, add b to found
    return found

one = next_things("Machine 4")
print("1 step from Machine 4:", one)
for here in one:
    print("  then from", here, "->", next_things(here))
```

:::{dropdown} Stuck? A hint
Loop over the links and unpack each one: `for a, link, b in links:`. Inside, `if a == thing:` then `found.append(b)`. If you see `'NoneType' object is not iterable`, the function has lost its last line, `return found`.
:::
::::

## Ask the graph your own question

Now it's your graph. Pick where the walk starts and how far it may go. Then add a fact of your own, as if a new page had arrived, and see what the walk can reach.

:::{figure} ../images/gr-yours.png
:label: fig-gr-yours
:kind: interactive
:alt: A choice of where to start and how many steps to walk, a list of every path the walk finds, and a form to add a fact with three boxes for a thing, a link and another thing.
:see: At the top, choose where the walk starts and how many steps it may take. Below that is every thing it reaches, each with the path that got there and the pages behind it. Paths outlined in orange use a fact you added.
:do: Change the start and the steps first. Then press **Add this fact** to add "F-220 is replaced by F-330", walking from Machine 4 for 3 steps. Try the other ideas, or type a fact of your own.
:so: A new fact joins the graph wherever it shares a thing, and the walk can use it at once. One fact about a filter just told you something new about a machine it never mentions.
:width: 100%

Every new page can connect to everything already in the graph.
:::

That's what makes a graph worth building. Each new page doesn't only add what it says. It connects to everything the graph already knows.

## What GraphRAG adds

Put the two side by side. Plain search and GraphRAG both end the same way, with a model writing an answer from what was found. The difference is all in the finding.

:::{figure} ../images/gr-pipeline.png
:label: fig-gr-pipeline
:kind: diagram
:alt: Two rows of boxes. Plain search: question, then pages that share its words, then the answer. GraphRAG: once, pages become facts become a graph; then for each question, find the things it names, walk the links, and answer from the facts with their pages.
:see: Blue boxes are what goes in, orange boxes are the work, and green boxes are what comes out. Plain search does all of its work when the question arrives. GraphRAG does its biggest job once, before any question.
:so: GraphRAG changes the looking-up part of RAG. It matches things and follows links instead of matching words, and because every link came from a page, every answer comes with its proof.
:width: 100%

The model at the end is the same. What it gets to read is not.
:::

The name comes from a 2024 paper by a team at Microsoft Research, "From Local to Global: A Graph RAG Approach to Query-Focused Summarization". Their system goes one step further than this lesson. It groups closely related things in the graph and writes a summary of each group ahead of time, so it can answer questions about a whole collection at once, like "what are the main themes here?" Plain search has no single page to find for a question like that.

## When you need it, and when you don't

- **You need it when answers depend on connections.** Investigations, contracts that refer to each other, research, medical histories, company knowledge spread over years.
- **You don't need it when one page usually holds the whole answer.** Good plain search is cheaper, because building the graph means a model reading every page. Start with search, score it on your real questions, and add a graph where search falls short.

## Check yourself

Five questions. They're graded as soon as you press the button, with a reason under each answer.

::::{quiz}
:id: learn-what-is-graphrag
:title: What is GraphRAG, free lesson
1. Plain search ranked the maker notice last for "Why does machine 4 break down every August?" Why?
- [ ] The maker notice was too old to count
- [x] It shares no words with the question, and search ranks pages by shared words
- [ ] Search only reads the first page it finds
- [ ] The maker notice was about a different machine
> Search scores pages by the words they share with the question. The page with the cause uses none of them.
2. What is one fact in a knowledge graph?
- [ ] A whole page, stored as it is
- [ ] A list of the important words on a page
- [x] Two things and the link between them, like July crew, installs, F-220
- [ ] A score for how well a page matches a question
> Every fact has the same shape: a thing, a link, another thing. Facts that share a thing join up.
3. In a real GraphRAG system, who writes the facts, and when?
- [ ] The person asking, while they type the question
- [x] A language model reads every page and writes them, once, before any question
- [ ] Search writes them from the top three pages each time
- [ ] Nobody, because the pages already contain them as a list
> Building the graph is the expensive part, done once ahead of time. Then every question can use it.
4. Why can GraphRAG show where each part of its answer came from?
- [ ] It reads every page again for every question
- [ ] It copies the answer from a single page
- [x] Every fact was taken from a sentence in a page, and keeps a note of which one
- [ ] The model remembers where it learned things
> Each link in the walk points back to its page, so every step of the answer can be checked.
5. Most of your questions are answered by a single page, like "what's our refund policy?" What should you do first?
- [ ] Build a knowledge graph of every document right away
- [x] Use good plain search and score it on your real questions
- [ ] Ask the model without looking anything up
- [ ] Split every page into single words
> When one page holds the answer, plain search finds it and costs less. Add a graph where search falls short.
::::

## What you now know

- Plain search scores pages by the words they share with your question. It misses answers spread across several pages, especially pages that don't use the question's words.
- A knowledge graph is a set of facts in one shape: a thing, a link, another thing. Facts that share a thing join up, across pages.
- GraphRAG builds that graph once, with a model reading every page, and keeps the page behind every fact.
- To answer, it finds the things a question names and walks the links a few steps out. Every step comes with its proof.
- It's worth it when answers live in the connections. When one page holds the answer, good plain search is enough.

In the masterclass, you build this on a pile of documents you care about: score plain search first, design the graph, turn pages into facts with the sentence that proves each one, walk it several steps deep, and race it against plain search on the same thirty questions.
