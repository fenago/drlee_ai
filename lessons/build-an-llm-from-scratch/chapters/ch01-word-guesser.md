---
title: "How Does ChatGPT Work? Build a Word Guesser"
short_title: "How ChatGPT works"
description: "Every chatbot plays one game: guess the next word. Build the simplest version that works, train it on your own words, and see how large language models like ChatGPT come from the same idea."
promise:
  - "You'll know the one thing every language model does, and be able to explain it to anyone."
  - "You'll build a working language model by counting, by hand and then in Python."
  - "You'll train it on your own words and watch it write sentences nobody wrote."
  - "You'll see why it talks nonsense, and what the big models do about it."
---

# How Does ChatGPT Work? Build a Word Guesser

:::{epigraph}
The significant aspect is that the actual message is one selected from a set of possible messages.
-- Claude Shannon, *A Mathematical Theory of Communication*, 1948
:::

ChatGPT, Claude and Gemini seem to do a thousand different things. They answer questions, write code, tell jokes and explain tax law.

Underneath, every one of them does a single thing. It looks at the words so far and guesses the next one. Then it adds that word and guesses again, until it decides to stop.

That sounds too simple to be true. So in this lesson you'll build the smallest language model that works, using nothing but counting, and watch it write.

:::{figure} ../images/lm-loop.png
:label: fig-lm-loop
:kind: diagram
:alt: Four rows. Each row shows the words so far, the model's guesses for the next word as bars, and the word it adds. The sentence grows from "the" to "the dog sat on the".
:see: Each row is one turn of the loop. Read it from left to right. On the left are the words so far, in blue. In the middle are the model's guesses for the next word: the longer the purple bar, the likelier the word. On the right, in green, is the word it picked. That word joins the sentence in the next row.
:so: A language model writes by guessing one word, adding it, and guessing again. Its guesses here come from the counting you're about to do. ChatGPT's come from a far bigger model, but the loop is the same.
:width: 100%

These guesses are real. They come from the 20-word text in the next section.
:::

## Where the guesses come from

A model has to learn its guesses from somewhere. Ours learns from a very small piece of text:

```text
the cat sat on the mat . the dog sat on the rug . the cat saw the dog .
```

To learn from it, it does one thing. It walks through the text a pair of words at a time, each word with the word right after it, and keeps a count: after this word, that word came next, so many times. Each full stop counts as a word too. That's how it knows where a sentence ends.

:::{figure} ../images/lm-count.png
:label: fig-lm-count
:kind: animation
:alt: The 20 words of the training text in a row. Two neighboring words are highlighted at each step, and a table fills up with which word came after which, with counts. Beside it, bars show what came after the word "the".
:see: The row of words at the top is the whole training text. At each step, the word in blue and the word in green are the pair being counted. The table below shows everything it has learned so far. The bars on the right are the same numbers for one word, "the", drawn as a picture.
:do: Press **Next step** to count one pair at a time, or **Play it all** to watch the whole text. Use **Back** to go over a step again.
:so: The model is nothing but this table of counts. It never stores sentences, only which word followed which, and how often.
:width: 100%

The table of counts is the whole model.
:::

Look at the last row of the animation. After "the", it saw four different words, six times in all. That gives it the chance of each one, with a single division:

:::{algebra}
:caption: The chance of a word is how often it came next, divided by how often anything came next.
[in 2|times "cat" came after "the"] ÷ [sum 6|times anything came after "the"] = [out 2 in 6|the chance it picks "cat"]
:::

So when it's writing and reaches "the", it picks "cat" 2 times in 6, "dog" 2 times in 6, and "mat" and "rug" 1 time in 6 each.

## Count the pairs in Python

Here is the same counting as a short program. `text.split()` cuts the text into words. `zip(words, words[1:])` lines each word up with the word after it, so the loop sees one pair at a time, just like the animation.

Press **Run**. Then change the text in the first line, keep the spaces around each full stop, and run it again.

```{code-block} python
:class: run
:caption: Count which word comes after which
text = "the cat sat on the mat . the dog sat on the rug . the cat saw the dog ."
words = text.split()

counts = {}
for first, after in zip(words, words[1:]):
    counts.setdefault(first, {})
    counts[first][after] = counts[first].get(after, 0) + 1

print(counts["the"])
print(counts["sat"])
print(counts["cat"])
```

```text
{'cat': 2, 'mat': 1, 'dog': 2, 'rug': 1}
{'on': 2}
{'sat': 1, 'saw': 1}
```

Look for the first line of the output. It's the bars from the animation, written as numbers: after "the", cat twice, mat once, dog twice, rug once.

## Make it write

Now it can guess. The only question left is how to pick from its guesses. It doesn't take the top one every time. It draws at random, giving each word a chance that matches its count.

:::{figure} ../images/lm-pick.png
:label: fig-lm-pick
:kind: interactive
:alt: Six cards in a row, two saying cat, two saying dog, one saying mat and one saying rug. A button draws one at random.
:see: These are the six cards it holds for "the", one for each time a word followed "the" in the text. Green cards are possible next words.
:do: Press **Draw a card** a few times. Then press **Draw 600 cards** to see how the picks add up.
:so: A single pick is random, which is why the same question can get different answers. Over many picks, each word comes up as often as its count says.
:width: 100%

Picking at random, in proportion to the counts.
:::

In Python, `random.choices` draws one card like that: it takes the words and their counts, and picks one. The program below starts every sentence with "the" and keeps picking until it draws a full stop. `random.seed(7)` makes the random picks come out the same every time you run it, so your output matches the page. Take that line out to get new sentences.

```{code-block} python
:class: run
:caption: Make it write four sentences
import random
random.seed(7)   # the same "random" picks every run, so your result matches the page

text = "the cat sat on the mat . the dog sat on the rug . the cat saw the dog ."
words = text.split()
counts = {}
for first, after in zip(words, words[1:]):
    counts.setdefault(first, {})
    counts[first][after] = counts[first].get(after, 0) + 1

def next_word(word):
    options = counts[word]                      # e.g. {"cat": 2, "mat": 1, "dog": 2, "rug": 1}
    return random.choices(list(options), weights=list(options.values()))[0]

for _ in range(4):
    word, sentence = "the", ["the"]
    while word != "." and len(sentence) < 15:
        word = next_word(word)
        sentence.append(word)
    print(" ".join(sentence))
```

```text
the cat sat on the dog sat on the cat sat on the mat .
the cat sat on the dog sat on the rug .
the cat sat on the cat saw the mat .
the cat sat on the mat .
```

Look at the third sentence. "The cat saw the mat" is nowhere in the text it learned from. Nobody wrote it. It came out of the counts. That's the first time you've seen a machine say something new, and it's the same reason a chatbot can answer a question nobody has asked before.

Now look at the first two. "The cat sat on the dog sat on the cat" is nonsense. Hold on to that. It's the most important thing in this lesson, and we'll come back to it.

::::{exercise} Your turn: always pick the top guess
What if it never drew at random, and always took the word with the biggest count? Finish `most_likely` so it returns that word. `options` holds every word that came after `word`, with its count. Press **Check my code** to test it.

```{code-block} python
:class: run
:name: lm-most-likely
text = "the cat sat on the mat . the dog sat on the rug . the cat saw the dog ."
words = text.split()
counts = {}
for first, after in zip(words, words[1:]):
    counts.setdefault(first, {})
    counts[first][after] = counts[first].get(after, 0) + 1

def most_likely(word):
    options = counts[word]      # every word that came after it, with its count
    return "?"                  # change this line

print(most_likely("sat"), most_likely("on"), most_likely("."))
```

:::{dropdown} Stuck? A hint
`max(options)` finds the biggest word in alphabetical order, which isn't what you want. `max(options, key=options.get)` finds the word with the biggest count.
:::
::::

## Teach it your own words

So far it has learned from 20 words somebody chose for it. Now give it your own. Paste in something you wrote, a recipe, an email, the lyrics of a song, and it will learn that instead, right here in the page.

:::{figure} ../images/lm-yours.png
:label: fig-lm-yours
:kind: interactive
:alt: A box of training text, filled with nursery rhymes, and a button to write a sentence. Below it, the sentence it wrote, and bars showing the guesses it chose one word from.
:see: The box at the top is what it learns from. It starts with a few nursery rhymes. Below it is the sentence it wrote. Click any word in that sentence to see the guesses it chose that word from, the same kind of bars as before.
:do: Press **Write a sentence** a few times. Then press **Clear it for my own text**, paste some writing of your own, and write again. Last, switch **It looks back** to **2 words** and compare.
:so: The same counting works on any text. What it writes sounds like whatever it read. Looking back two words makes it more sensible, and with this little text, it mostly just copies.
:width: 100%

Your words, your model. Every word it writes, you can trace back to a count.
:::

This is the first real lesson about language models, and it holds for the biggest ones. **A model can only sound like what it learned from.** Teach it rhymes and it writes rhymes. Teach it your emails and it writes like you. Different text, different voice.

## Why it talks nonsense

Our model has one big weakness. When it picks a word, it only looks at the single word before. It has forgotten everything else in the sentence.

:::{figure} ../images/lm-memory.png
:label: fig-lm-memory
:kind: diagram
:alt: Two panels for the sentence "the cat sat on the". On the left, looking back one word, the guesses are cat, dog, mat and rug. On the right, looking back two words, only mat and rug remain.
:see: Both panels are trying to finish the same sentence, "the cat sat on the". The blue box shows the words each one looks at. The bars are its guesses for the next word.
:so: Looking back one word, it can't tell that a cat already sat. Looking back two words, the silly guesses disappear. The further back a model can look, the more sense it makes.
:width: 100%

The same 20 words, counted two ways.
:::

So why not look back ten words? Try it in your head. Ten words in a row almost never repeat in a small text, so there would be nothing to count. The model would just copy. You saw the start of that when you switched to two words.

That's the problem nearly 80 years of language models have been solving: **how to look a long way back without needing to have seen those exact words before.** Claude Shannon built a model like ours by hand in 1948, using a book. Today's models answer the question with neural networks that learn which earlier words matter, and a method called attention that lets them look back over thousands of words at once.

## From here to ChatGPT

What changes on the way to ChatGPT:

- **Pieces of words instead of words.** Real models split text into tokens, which are often parts of words, so they can handle words they've never seen.
- **A neural network instead of a table.** It learns patterns, like "after a name, a verb often comes", instead of exact counts, so it can make good guesses about word combinations it has never seen.
- **A very long memory.** With attention, it looks back over a whole conversation, not one word.
- **An enormous amount of text.** Instead of 20 words, trillions of words from books and the web.

What stays exactly the same:

- It writes one token at a time, by guessing the next one.
- It draws from its guesses with some randomness.
- It can only sound like what it learned from.

Once you've built the small one, the big one stops being magic. It becomes a short list of upgrades, each one fixing a weakness you've already seen.

## Check yourself

Five questions. They're graded as soon as you press the button, with a reason under each answer.

::::{quiz}
:id: learn-build-an-llm-from-scratch
:title: How ChatGPT works, free lesson
1. What is the one job a language model like ChatGPT does, over and over?
- [ ] It searches the internet for a sentence that answers you
- [x] It guesses the next word, adds it, and guesses again
- [ ] It looks up your question in a list of stored answers
- [ ] It writes a whole paragraph at once, then checks it
> Everything it writes comes out one word (one token) at a time, from that loop.
2. After "the", our model saw cat twice, dog twice, mat once and rug once. How often does it pick "rug" after "the"?
- [ ] Never, because rug has the smallest count
- [ ] 1 time in 4, because there are four different words
- [x] 1 time in 6
- [ ] Every time, because rug came last
> Rug came next 1 time out of the 6 times anything followed "the". 1 ÷ 6.
3. Why can the same question get two different answers from a chatbot?
- [ ] It forgets what it learned between questions
- [x] It draws each word at random, in proportion to its guesses
- [ ] Someone changes its settings between questions
- [ ] It's looking at different web pages each time
> Like drawing a card, each pick is random. Likely words come up often, but not every time.
4. Our model wrote "the cat sat on the dog sat on the cat". What causes that kind of nonsense?
- [ ] It doesn't know enough words
- [ ] The counts are wrong
- [x] It only looks back one word, so it forgets the rest of the sentence
- [ ] It picks the most likely word every time
> When it reaches "the", it can't see that a cat has already sat. Looking further back is what fixes this.
5. You train the word guesser on your grandmother's recipes. What will it write?
- [ ] Facts about cooking that it found online
- [x] Sentences that sound like her recipes, some of them new
- [ ] Only exact sentences copied from the recipes
- [ ] Nothing, because recipes have numbers in them
> A model can only sound like what it learned from. With one word of memory, it mixes what it read into new sentences.
::::

## What you now know

- A language model guesses the next word, adds it, and guesses again. That loop is how every chatbot writes.
- The simplest model is a table of counts: after this word, that word came next, so many times.
- The chance of a word is its count divided by the total. It picks at random in proportion to those chances.
- It can only sound like what it learned from.
- Looking back one word makes nonsense. Looking further back makes sense, and the hard part is doing that without having seen the exact words before. That's what neural networks and attention are for.

In the masterclass, you keep going from this file until you have a working GPT-style model of your own: a tokenizer, embeddings, attention, training on a rented GPU, and finally a chat with a model you built from an empty file.
