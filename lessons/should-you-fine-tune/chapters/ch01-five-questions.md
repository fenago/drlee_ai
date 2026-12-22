---
title: "Should You Fine-Tune a Model? Five Questions Before You Rent a GPU"
short_title: "Should you fine-tune?"
description: "Many people training models needed a better prompt, not a better model. Watch a tiny model learn from examples, break it, fix it, and answer five questions about your own project."
promise:
  - "You'll know the three ways to change what a model does, and which one to try first."
  - "You'll tell a missing fact from a missing habit, and know which one fine-tuning fixes."
  - "You'll watch a tiny model learn from examples, copy a mistake, and get fixed by an example you write."
  - "You'll answer five questions about your own project and know whether it's worth the weekend."
---

# Should You Fine-Tune a Model? Five Questions Before You Rent a GPU

:::{epigraph}
The first principle is that you must not fool yourself—and you are the easiest person to fool.
-- Richard P. Feynman, *Cargo Cult Science*, 1974
:::

Fine-tuning means taking a model that already knows a lot and training it a little more on your own examples, so it does one job your way. Done well, a small tuned model can do one narrow job as well as a big general one, on hardware you own.

Done for the wrong reason, it's a weekend and a GPU bill spent fixing a problem a better sentence would have fixed.

So this lesson does two things. First, it shows you what fine-tuning actually changes, with a model small enough to see all the way through. Then it gives you five questions to answer before you start.

## Three ways to change what a model does

When a model isn't doing what you want, you have three tools. They cost very different amounts.

:::{figure} ../images/ft-three.png
:label: fig-ft-three
:kind: diagram
:alt: Three cards side by side. One, write a better prompt: changes the words you send. Two, let it look things up: changes what it reads before it answers. Three, fine-tune it: changes the model itself.
:see: Each card is one tool. The colored bar on top names it, and the grey line under the title says what it costs. Read what each one changes, what it's best for, and the example at the bottom.
:so: A prompt changes what you say to the model. Looking things up changes what it reads. Only fine-tuning changes the model itself, and it's the most expensive of the three.
:width: 100%

Try them from left to right.
:::

The middle card is the one people skip. **Fine-tuning teaches habits, not facts.** If the model doesn't know your prices, training it on your price list is the wrong move. Prices change, and you'd have to train again every time. It's better to fetch the price list when the question comes in. That's called retrieval, or RAG.

Here's the difference in practice. Sort each problem into the tool that fits it best.

:::{figure} ../images/ft-sort.png
:label: fig-ft-sort
:kind: interactive
:alt: Six problems with a model, each with three buttons: Prompt, Look it up, Fine-tune. The first one is already answered.
:see: Each grey card is one problem someone has with a model. The first one is answered for you. Under each card, a colored note says whether your pick fits, and why.
:do: Press **Prompt**, **Look it up** or **Fine-tune** for each problem. Change your mind as often as you like.
:so: Facts that change go to "Look it up". Things you can simply ask for go to "Prompt". A habit that the prompt can't hold, or that has to run small and private, goes to "Fine-tune".
:width: 100%

Six problems, three tools.
:::

## What fine-tuning looks like, in miniature

A real fine-tune is hard to watch. It nudges a huge set of numbers inside a neural network, and you can't see any one of them mean anything.

So here's a stand-in you can see all the way through: a ticket sorter that learns from examples. It's not a neural network. It just counts words. But it learns the way a tuned model does, from examples a person sorted, and it has the same strengths and the same weaknesses. Everything you see it do, a real fine-tune does too.

The job: sort customer tickets into **billing**, **login** or **shipping**.

:::{figure} ../images/ft-train.png
:label: fig-ft-train
:kind: animation
:alt: Nine short support tickets in a row. One at a time, a ticket is highlighted, its common words are crossed out, and its other words are added to a table under its kind. At the end, a new ticket is scored against the table.
:see: The row at the top holds all nine training examples. At each step, the one in blue is being learned. On the left is that example, with the common words crossed out. On the right is the table it builds: for each kind of ticket, the words its examples used, and how many times.
:do: Press **Next step** to learn one example at a time, or **Play it all** to watch them all. Use **Back** to go over a step again.
:so: Training is just this: reading sorted examples and remembering what each kind tends to look like. On the last step, it sorts a ticket it never saw by adding up those counts.
:width: 100%

Nine examples are the whole training set.
:::

On the last step it sorted "I was charged for a refund I never got". Here's the sum it did for billing:

:::{algebra}
:caption: A kind's score is how often its examples used each of the ticket's words, added up. The biggest score wins.
[w 1|times "charged" was in a billing example] + [w 1|times "refund" was] + [w 0|times "never" was] = [sum 2|the billing score]
:::

Login scored 1, because "never" was in a login example. Shipping scored 0. So billing wins.

## The sorter in Python

Here is the same sorter as a short program. `words` cuts a ticket into words and drops the common ones. The loop does the training, counting the words under each kind. `sort_ticket` adds up the scores and returns the biggest.

Press **Run**. Then change the two tickets at the bottom and run it again.

```{code-block} python
:class: run
:caption: Train a ticket sorter on nine examples
examples = [
    ("I was charged twice this month", "billing"),
    ("Please refund my last payment", "billing"),
    ("My card was billed the wrong amount", "billing"),
    ("I can't log in to my account", "login"),
    ("The password reset email never came", "login"),
    ("My account is locked after too many tries", "login"),
    ("My package hasn't arrived yet", "shipping"),
    ("The tracking number doesn't work", "shipping"),
    ("The box came damaged and late", "shipping"),
]
common = {"i", "my", "the", "a", "to", "was", "is", "and", "this", "it", "in", "of", "after", "too", "yet", "please", "can't", "doesn't", "hasn't"}

def words(text):
    return [w.strip(".,!?") for w in text.lower().split() if w.strip(".,!?") not in common]

# Training: for each kind of ticket, count the words its examples use.
counts = {}
for text, kind in examples:
    counts.setdefault(kind, {})
    for w in words(text):
        counts[kind][w] = counts[kind].get(w, 0) + 1

def sort_ticket(text):
    scores = {kind: sum(c.get(w, 0) for w in words(text)) for kind, c in counts.items()}
    return max(scores, key=scores.get), scores

print(sort_ticket("I was charged for a refund I never got"))
print(sort_ticket("My password doesn't work"))
```

```text
('billing', {'billing': 2, 'login': 1, 'shipping': 0})
('login', {'billing': 0, 'login': 1, 'shipping': 1})
```

Look at the second line. "My password doesn't work" came out as login, which is right, but only just. "Work" was in a shipping example, so shipping scored 1 too, and login won the tie only because it comes first. The model has nine examples. That isn't much to go on.

## Can you tell if it worked?

You can't judge a model by trying it on a ticket or two and liking what you see. One good answer is easy to fall for. That's the first principle in the quote at the top of this lesson.

The fix is simple. Before you train, set aside some examples the model never sees, with the right answers. After training, score it on them. Here are six.

```{code-block} python
:class: run
:caption: Score it on tickets it never trained on, then train it with one mistake
common = {"i", "my", "the", "a", "to", "was", "is", "and", "this", "it", "in", "of", "after", "too", "yet", "please", "can't", "doesn't", "hasn't", "where"}

def words(text):
    return [w.strip(".,!?") for w in text.lower().split() if w.strip(".,!?") not in common]

def train(examples):
    counts = {}
    for text, kind in examples:
        counts.setdefault(kind, {})
        for w in words(text):
            counts[kind][w] = counts[kind].get(w, 0) + 1
    return counts

def sort_ticket(counts, text):
    scores = {kind: sum(c.get(w, 0) for w in words(text)) for kind, c in counts.items()}
    return max(scores, key=scores.get)

examples = [
    ("I was charged twice this month", "billing"),
    ("Please refund my last payment", "billing"),
    ("My card was billed the wrong amount", "billing"),
    ("I can't log in to my account", "login"),
    ("The password reset email never came", "login"),
    ("My account is locked after too many tries", "login"),
    ("My package hasn't arrived yet", "shipping"),
    ("The tracking number doesn't work", "shipping"),
    ("The box came damaged and late", "shipping"),
]
# Tickets it never trains on, with the right answers, kept aside for the test.
tests = [
    ("I was billed twice", "billing"),
    ("Refund the payment please", "billing"),
    ("I forgot my password", "login"),
    ("My account email is wrong", "login"),
    ("The package came late", "shipping"),
    ("Where is my order", "shipping"),
]

def test(counts):
    right = 0
    for text, answer in tests:
        guess = sort_ticket(counts, text)
        right += guess == answer
        print(f"  {'right' if guess == answer else 'WRONG'}  {text!r} -> {guess}")
    print(f"  {right} of {len(tests)} right")

print("Trained on good examples:")
test(train(examples))

sloppy = [(t, "billing" if t.startswith("My account") else k) for t, k in examples]
print("Trained with one example labeled wrong:")
test(train(sloppy))
```

```text
Trained on good examples:
  right  'I was billed twice' -> billing
  right  'Refund the payment please' -> billing
  right  'I forgot my password' -> login
  right  'My account email is wrong' -> login
  right  'The package came late' -> shipping
  WRONG  'Where is my order' -> billing
  5 of 6 right
Trained with one example labeled wrong:
  right  'I was billed twice' -> billing
  right  'Refund the payment please' -> billing
  right  'I forgot my password' -> login
  WRONG  'My account email is wrong' -> billing
  right  'The package came late' -> shipping
  WRONG  'Where is my order' -> billing
  4 of 6 right
```

Two things happened there.

First, "Where is my order" is wrong. None of its words appear in any example, so every kind scores 0 and it falls back to the first one. The examples never covered that kind of ticket.

Second, look at the line that builds `sloppy`. It changes the label on one example, "My account is locked after too many tries", from login to billing. That's one mistake in nine examples, the kind a tired person makes. The model believed it completely, and it got a test ticket wrong because of it. **A model copies your examples, mistakes included.**

Without the test, you'd never have known.

::::{exercise} Your turn: score it with one number
"5 of 6 right" is easy to read. A single number is easier to compare, before and after. Finish `accuracy` so it returns the fraction of tests the sorter gets right: 5 of 6 should come out as 0.8333. Press **Check my code** to test it.

```{code-block} python
:class: run
:name: ft-accuracy
common = {"i", "my", "the", "a", "to", "was", "is", "and", "this", "it", "in", "of", "after", "too", "yet", "please", "can't", "doesn't", "hasn't", "where"}

def words(text):
    return [w.strip(".,!?") for w in text.lower().split() if w.strip(".,!?") not in common]

examples = [
    ("I was charged twice this month", "billing"),
    ("Please refund my last payment", "billing"),
    ("My card was billed the wrong amount", "billing"),
    ("I can't log in to my account", "login"),
    ("The password reset email never came", "login"),
    ("My account is locked after too many tries", "login"),
    ("My package hasn't arrived yet", "shipping"),
    ("The tracking number doesn't work", "shipping"),
    ("The box came damaged and late", "shipping"),
]
counts = {}
for text, kind in examples:
    counts.setdefault(kind, {})
    for w in words(text):
        counts[kind][w] = counts[kind].get(w, 0) + 1

def sort_ticket(text):
    scores = {kind: sum(c.get(w, 0) for w in words(text)) for kind, c in counts.items()}
    return max(scores, key=scores.get)

tests = [
    ("I was billed twice", "billing"),
    ("Refund the payment please", "billing"),
    ("I forgot my password", "login"),
    ("My account email is wrong", "login"),
    ("The package came late", "shipping"),
    ("Where is my order", "shipping"),
]

def accuracy(tests):
    right = 0
    for text, answer in tests:
        guess = sort_ticket(text)
        # add one to right when the guess matches the answer
    return 0                    # change this line

print(accuracy(tests))
```

:::{dropdown} Stuck? A hint
Inside the loop, add one to `right` when the guess is right: `if guess == answer: right += 1`. After the loop, return `right / len(tests)`. Use `/`, not `//`, which rounds down to 0.
:::
::::

## Fix it with an example of your own

Now you can see the whole cycle: train, test, find the problem, fix the examples, test again. Here it is live. The examples on the left are what it learns from. The test on the right is scored again every time you change something.

:::{figure} ../images/ft-test.png
:label: fig-ft-test
:kind: interactive
:alt: On the left, the nine training examples, each with a menu for its kind, and a box to add an example of your own. On the right, the six test tickets, each marked right or WRONG, a score of 5 of 6 right, and an explanation of how it sorted the selected test ticket.
:see: On the left are the nine examples it learns from, each with its kind in a menu. On the right is the test it never trains on: the big number is the score, and each ticket says right or WRONG. The box at the bottom right explains the ticket you selected, with its scores as bars.
:do: First, change the kind of one example on the left to a wrong one, and watch the score. Press **Start over**. Then type an example of your own that would teach it about "Where is my order", choose **shipping**, and press **Add it**.
:so: One wrong label lowers the score. One good example you wrote raises it. Fine-tuning is mostly this: better examples, checked against a test.
:width: 100%

You wrote the example that fixed it.
:::

This is most of the work in a real fine-tune too. The training run is the short part. The examples are where the weekend goes. **They have to be right, and they have to cover the tickets that will actually come in.**

## The five questions

Now you know what fine-tuning changes, and what it needs. Before you rent a GPU, answer these, in order.

:::{figure} ../images/ft-path.png
:label: fig-ft-path
:kind: diagram
:alt: Five numbered questions in a column, joined by arrows. Next to each is what to do if the answer is no. At the bottom, a green box says yes to all five means it's probably worth the weekend.
:see: Each numbered row is one question, in blue. Next to it, in the white box, is what to do instead if your answer is no. The arrows mean "if yes, go on to the next one".
:so: Each question is a gate. A no at any gate means there's a cheaper or wiser thing to do first.
:width: 100%

Answer them in order.
:::

1. **Have you really tried the prompt?** Clear instructions and three or four examples of exactly what you want, right in the prompt. If that gets you there, stop.
2. **Is it missing a habit, or knowledge?** Facts belong in retrieval. Fine-tuning is for a tone, a format, a way of sorting, a judgment call made the same way every time.
3. **Do you have good examples?** Real inputs and the answers you wanted, approved by someone who knows the job. You saw what one bad one does.
4. **Can you tell if it worked?** A test set it never trains on, and a score you decided on before training. You just wrote that score.
5. **Does it need to be small, fast, cheap or private?** This is where fine-tuning shines. A small open model, tuned on your job, can run on your own hardware, answer quickly, and keep your data in-house. If none of that matters, a big model with a good prompt may be all you need.

Now answer them for something you actually want a model to do.

:::{figure} ../images/ft-five.png
:label: fig-ft-five
:kind: interactive
:alt: The five questions, each with two buttons, filled in for the ticket sorter. Below them, a verdict box that says it's probably worth the weekend.
:see: The five questions, each with two answers. It starts filled in for the ticket sorter from this lesson. The box at the bottom is the verdict, and it changes with every answer. Greyed-out questions don't matter yet, because an earlier answer already decided.
:do: Change an answer and read the verdict. Then press **Clear it for my own project** and answer for a job you want a model to be great at.
:so: Most projects stop at question 1 or 2, and that's good news: a better prompt or a lookup is far cheaper. The ones that get through all five are worth the weekend.
:width: 100%

Your project, your verdict.
:::

## Check yourself

Five questions. They're graded as soon as you press the button, with a reason under each answer.

::::{quiz}
:id: learn-should-you-fine-tune
:title: Should you fine-tune? Free lesson
1. Your chatbot doesn't know your store's current prices. What should you try?
- [ ] Fine-tune it on your price list
- [x] Let it look up the price list at question time
- [ ] Train a bigger model from scratch
- [ ] Ask it to guess and correct it when it's wrong
> Prices are facts, and they change. Fetch them when the question comes in. Fine-tuned facts go stale the day they change.
2. What does fine-tuning change that a better prompt doesn't?
- [ ] The words you send with each question
- [ ] The documents it reads before answering
- [x] The model itself, so the habit is part of it
- [ ] Nothing. They do exactly the same thing
> A prompt changes what you say to the model, and lookup changes what it reads. Only fine-tuning changes the model.
3. One of your nine training examples has the wrong label. What happens?
- [ ] The model spots it and ignores it
- [x] The model learns the mistake, and can get new tickets wrong because of it
- [ ] Nothing, because one example out of nine is too few to matter
- [ ] Training stops with an error
> It believes every example completely. In the lesson, one wrong label dropped the test from 5 of 6 right to 4 of 6.
4. Why set aside test examples the model never trains on?
- [ ] To make training faster
- [ ] So you have spare examples if some get lost
- [x] So you can measure whether it worked, instead of judging by one good answer
- [ ] Because a model can only train on a few examples at a time
> A model can look good on the examples it learned from. Tickets it has never seen show how it will do on real ones.
5. Your sorter gets "Where is my order" wrong because no example used those words. What's the best fix?
- [ ] Rent a bigger GPU and train for longer
- [ ] Remove that ticket from the test
- [x] Add good examples like it to the training set, then test again
- [ ] Switch to a different kind of model
> The examples never covered that kind of ticket. Better examples, checked against the test, are most of the work.
::::

## What you now know

- There are three ways to change what a model does: a better prompt, looking things up, and fine-tuning. Try them in that order.
- Fine-tuning teaches habits, not facts. Facts that change belong in a lookup.
- A tuned model learns from your examples and copies them, mistakes included. The examples are most of the work.
- You can't tell if it worked by feel. Set aside a test it never trains on, and score it before and after.
- Fine-tuning shines when the job has to run small, fast, cheap or private.

In the masterclass you take a general open model and, in one weekend on a rented GPU, turn it into an expert at a job you choose. You write two hundred good examples, train a small add-on called a LoRA adapter, prove it worked with a blind test against the model you started with, and bring it home to run on your own machine.
