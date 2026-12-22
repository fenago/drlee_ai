---
title: "Run a Local LLM: Gemma 4 on Your Own Computer"
short_title: "Run an LLM locally"
description: "A whole AI model can live on your computer: no account, no monthly bill, nothing uploaded. See what a model really is, work out whether one fits on your machine, and have your first private conversation."
promise:
  - "You'll know where your words go when you use a chatbot, and how to keep them at home."
  - "You'll see what a model really is: one big file of numbers."
  - "You'll work out, with simple arithmetic, whether a model fits on your own computer."
  - "You'll have the exact commands to start your first private conversation."
---

# Run a Local LLM: Gemma 4 on Your Own Computer

:::{epigraph}
Privacy is the power to selectively reveal oneself to the world.
-- Eric Hughes, *A Cypherpunk's Manifesto*, 1993
:::

Think about what you typed into a free chatbot last week. A tax question with real numbers? A note about a health worry? Part of a work contract? Every time, you handed it to somebody else's computer.

It doesn't have to work that way. Open models, ones whose makers publish them for anyone to download, can run entirely on your own machine. There's no account and no bill, and your words stay with you.

In this lesson you'll see what a model really is, work out whether one fits on your computer, and get the exact steps for your first private conversation.

## Where your words go

:::{figure} ../images/pl-where.png
:label: fig-pl-where
:kind: diagram
:alt: Two rows. In the top row, a question travels across the internet to a company's computer, shown in red, and the answer comes back. In the bottom row, the same question goes into your own computer's memory, shown in purple, and the answer comes out in green without leaving.
:see: Each row is one trip a question takes, read from left to right. The blue box is your question. The middle box is where the work happens: red for someone else's computer, purple for your own. The green box is the answer.
:so: The model does the same job in both rows. The only thing that changes is whose computer it runs on, and that decides who gets to read your words.
:width: 100%

The same question, two different trips.
:::

So the first step isn't technical. **Make your list.** Before installing anything, write down the things you'd never paste into a public chatbot: family finances, medical notes, client files, your journal. That list is the reason to build this, and it's what you'll point your private AI at later in the masterclass.

## A model is a file of numbers

"Downloading an AI" sounds mysterious. It isn't. A language model is a file, and that file holds one thing: numbers. Billions of them. When the model answers you, your computer is doing arithmetic with those numbers, very fast.

:::{figure} ../images/pl-file.png
:label: fig-pl-file
:kind: diagram
:alt: A row of eight decimal numbers, followed by a dashed box saying "and billions more". Below it, a table of five Gemma 4 models on Ollama with how many numbers each holds and its download size.
:see: The blue boxes are eight numbers, made up to show what's inside a model. The table lists the five models in the Gemma 4 family, as Ollama lists them: how many numbers each one holds, and how big its download is. The highlighted row is the one you'll run first.
:so: A bigger model holds more numbers, so its file is bigger. More numbers usually means a smarter model, and also more memory to run it.
:width: 100%

Sizes as listed on ollama.com. People call these numbers "parameters", so "12b" means about 12 billion parameters. The "e" in e2b and e4b means "effective", explained below.
:::

To run a model, your computer has to hold the whole file in its memory at once. So the one question that matters is: **how big is the file?**

## How big is the file?

Each number takes up some space. At full size, a model stores each number in 16 bits. A byte is 8 bits, so that's 2 bytes per number. A billion numbers at 2 bytes each is 2 billion bytes, which is 2 gigabytes (GB).

So the arithmetic is short. Multiply how many billion numbers by how many bytes each, and you get gigabytes. Then allow some extra, because while the model talks it needs working space too. This lesson uses a rough allowance of one fifth more. It's a rule of thumb, not a measurement: the real amount depends on the model and on how long your conversation gets.

:::{algebra}
:caption: Billions of numbers, times bytes for each number, gives gigabytes. Add a fifth for room to work. Rough, but close enough to decide.
[in 12|billion numbers] × [w 0.5|bytes each, at 4 bits] = [sum 6|GB of numbers] × [plain 1.2|room to work] = [out 7.2|GB, roughly]
:::

Here is the same arithmetic in Python, for the five models in the table, at 16 bits and at 4 bits. Press **Run** to see it.

```{code-block} python
:class: run
:caption: The size of each model's numbers, at two precisions
# Five real models, as listed on ollama.com: name and billions of numbers inside
models = [("gemma4:e2b", 4.65), ("gemma4:e4b", 7.52), ("gemma4:12b", 11.9), ("gemma4:26b", 25.2), ("gemma4:31b", 30.7)]

for name, billions in models:
    full = billions * 2       # 16 bits = 2 bytes for each number
    small = billions * 0.5    # 4 bits = half a byte for each number
    print(f"{name:11} {full:5.1f} GB at 16 bits   {small:5.1f} GB at 4 bits")
```

```text
gemma4:e2b    9.3 GB at 16 bits     2.3 GB at 4 bits
gemma4:e4b   15.0 GB at 16 bits     3.8 GB at 4 bits
gemma4:12b   23.8 GB at 16 bits     6.0 GB at 4 bits
gemma4:26b   50.4 GB at 16 bits    12.6 GB at 4 bits
gemma4:31b   61.4 GB at 16 bits    15.3 GB at 4 bits
```

Look at the two columns. At 4 bits, every model is a quarter of its 16-bit size. The real downloads in the table come out bigger than the 4-bit column, because some parts are kept at more bits and every Gemma 4 file carries a part for reading images. So treat the arithmetic as a floor, not the final word.

Two of the names need a word. The "e" in **e2b** and **e4b** means "effective": e2b does the work of a model with about 2 billion numbers, but its file holds all 4.65 billion, plus parts for reading images and hearing audio. Memory follows the file, not the name. And **26b** is a "mixture of experts": only 3.8 billion of its numbers do work for each word, which makes it fast for its size. But all 25.2 billion still have to sit in memory, so it is fast, not small. A model that needs a big workstation at full size can fit on a laptop. That shrinking has a name: **quantization**.

## Squeezing a model down

Quantization means rounding. Instead of letting each number be almost anything, you let it be one of a small set of values. With 4 bits there are 16 possible values, because 2 × 2 × 2 × 2 = 16. Each number gets moved to the nearest one.

:::{figure} ../images/pl-squeeze.png
:label: fig-pl-squeeze
:kind: animation
:alt: A number line with 16 orange marks. Eight blue dots, one for each number, move one at a time to the nearest mark and turn green. Below, a row of eight boxes shows each number before and after rounding.
:see: The line runs from the smallest of the eight numbers to the largest. The orange marks are the 16 values a 4-bit number may take. Each blue dot is one number. When it's rounded, it drops onto the nearest mark and turns green. The boxes below show its value before and after.
:do: Press **Next step** to round one number at a time, or **Play it all** to watch them all.
:so: Every number moves a little, but none moves far. That small loss of detail buys a file four times smaller.
:width: 100%

One row of numbers out of billions, rounded to 4 bits.
:::

You can do the same squeeze in Python, at 8, 4 and 2 bits, and see how much each one costs. The fewer bits, the fewer values to choose from, and the bigger the error.

```{code-block} python
:class: run
:caption: Round eight numbers to fewer and fewer bits
weights = [0.82, -0.41, 0.07, -0.93, 0.55, 0.30, -0.12, 0.66]   # made up, to show the idea

def squeeze(numbers, bits):
    levels = 2 ** bits                      # how many different values it may store
    lo, hi = min(numbers), max(numbers)
    step = (hi - lo) / (levels - 1)         # the gap between two neighboring values
    return [lo + round((x - lo) / step) * step for x in numbers]

for bits in (8, 4, 2):
    kept = squeeze(weights, bits)
    worst = max(abs(a - b) for a, b in zip(weights, kept))
    print(f"{bits} bits, {2 ** bits:3} values:", " ".join(f"{x:5.2f}" for x in kept), f"  worst error {worst:.3f}")
```

```text
8 bits, 256 values:  0.82 -0.41  0.07 -0.93  0.55  0.30 -0.12  0.66   worst error 0.002
4 bits,  16 values:  0.82 -0.46  0.12 -0.93  0.59  0.35 -0.11  0.70   worst error 0.053
2 bits,   4 values:  0.82 -0.35  0.24 -0.93  0.82  0.24 -0.35  0.82   worst error 0.270
```

At 8 bits you can barely see a change. At 4 bits the numbers drift a little. At 2 bits, 0.55 and 0.82 have become the same number, and a model that loses that much detail gets noticeably worse. The standard Gemma 4 downloads on Ollama are 4-bit, the middle row.

## Will it fit on your computer?

Now put it together. Find out how much memory your computer has. On a Mac, open the Apple menu and choose **About This Mac**. On Windows, open **Settings**, then **System**, then **About**, and look for installed RAM. Then try it here.

:::{figure} ../images/pl-fit.png
:label: fig-pl-fit
:kind: interactive
:alt: Buttons to pick one of five Gemma 4 models, a slider for any model size, buttons for 16, 8 or 4 bits, and buttons or a box for your computer's memory. Below, the arithmetic in colored boxes, and a bar comparing what the model needs with the memory it can use.
:see: The colored boxes are the same arithmetic as above: blue is how many numbers, orange is bytes for each, purple is the size of the numbers, green is what it needs with room to work. The purple bar is what the model needs. The dashed line is about three quarters of your memory, since your computer needs the rest for everything else.
:do: Start with **gemma4:e4b** at 16 bits, then switch to 4 bits. Then type your own computer's memory into the box and find the biggest model that fits.
:so: The bits matter as much as the model. The same model can be far too big at 16 bits and fit easily at 4. On your own machine, this tells you which model to download first.
:width: 100%

The quarter held back for your other programs, like the fifth added for room to work, is a rough allowance. Treat a close call as a no.
:::

One thing changes the picture. On a Mac with Apple silicon, the graphics chip shares the computer's main memory, so the whole memory counts. On a PC with a separate graphics card, a model runs fastest when it fits in the card's own memory. If it doesn't, Ollama can split the model between the card and the main memory, and run more slowly.

::::{exercise} Your turn: work out the memory a model needs
Finish `memory_needed` so it gives the rough memory, in GB, for a model with `billions` billion numbers stored at `bits` bits each. Right now it treats bits as if they were bytes. Fix the line marked **change this line**, then press **Check my code**.

```{code-block} python
:class: run
:name: pl-memory
def memory_needed(billions, bits):
    gigabytes = billions * bits      # change this line
    return gigabytes * 1.2           # a fifth more, room to work

print(memory_needed(12, 4))    # should be about 7.2
print(memory_needed(4, 16))    # should be about 9.6
```

:::{dropdown} Stuck? A hint
A byte is 8 bits. So the bytes for each number are `bits / 8`: 16 bits is 2 bytes, 4 bits is half a byte. Multiply `billions` by that.
:::
::::

## Your first private conversation

Everything so far ran in this page. The next steps run **on your own computer**, not in this page. You'll use Ollama, a free program for Mac, Windows and Linux that downloads open models and runs them for you. LM Studio is another popular one.

**1. Install Ollama.** On a Mac or Windows, download it from ollama.com/download and install it like any other app. On Linux, the download page gives one command for your terminal:

```bash
curl -fsSL https://ollama.com/install.sh | sh
```

**2. Start a chat.** Open a terminal (Terminal on a Mac, PowerShell on Windows) and type:

```bash
ollama run gemma4
```

The first time, this downloads the model, gemma4:e4b, 6.6 GB, and then opens a chat. Type a question and press Return.

:::{figure} ../images/pl-run.png
:label: fig-pl-run
:kind: animation
:alt: Four boxes: ollama.com, your disk, your memory and your screen. Step by step, the model file moves from ollama.com to your disk, then into memory, then a question and answer pass between memory and your screen while ollama.com fades out.
:see: The four boxes are the places the model and your words pass through. Purple is where something is coming from, green is where it's going. The orange strip shows what's moving at each step. A faded, dashed box isn't being used.
:do: Press **Next step** to follow one command from start to finish.
:so: The internet is used once, to download the file. After that, every question and answer stays inside your own computer.
:width: 100%

One command, from the download to your first answer.
:::

**3. Leave, and look around.** These are the commands you'll use most:

```text
/bye                   leave the chat
ollama ls              list the models on your computer
ollama ps              show which model is loaded, and how big it is
ollama run gemma4:e2b  start a smaller model, for a computer with less memory
ollama rm gemma4:e2b   delete a model you no longer want
```

`ollama ps` is worth a look. It shows how much memory the running model really takes, so you can compare it with your estimate from the box above.

**4. Prove it.** Turn off your Wi-Fi and ask another question. It still answers. One caution: Ollama also offers cloud models, which run on its servers instead of yours, such as `gemma4:cloud` and `gemma4:31b-cloud`. Anything with "cloud" in its name sends your words away. The Gemma 4 models in this lesson are downloaded and run on your own computer.

## What to expect

A small model on a laptop won't match the biggest models in the cloud. Those run on machines with far more memory than yours. But a small model is good at a lot of everyday work: summarizing, drafting, explaining, and answering questions about text you give it. And it's yours: your machine, your files, your rules.

## Check yourself

Five questions. They're graded as soon as you press the button, with a reason under each answer.

::::{quiz}
:id: learn-run-an-llm-locally
:title: Run an LLM locally, free lesson
1. When you chat with a model running on your own computer, where does your question go?
- [ ] To the company that made the model, so it can answer
- [x] Into your own computer's memory, and nowhere else
- [ ] To Ollama's servers, which pass it to the model
- [ ] Across the internet, but in a scrambled form
> The model is a file on your own disk. Your computer loads it into memory and does the work itself, which is why it keeps answering with the Wi-Fi off.
2. A model holds 8 billion numbers, each stored in 16 bits. Roughly how much space do the numbers take?
- [ ] 8 GB
- [x] 16 GB
- [ ] 128 GB
- [ ] 1 GB
> 16 bits is 2 bytes. 8 billion numbers at 2 bytes each is 16 billion bytes, about 16 GB, before any room to work.
3. What does quantizing a model to 4 bits do?
- [ ] It deletes three quarters of the numbers
- [ ] It makes the model learn again from less text
- [x] It rounds every number to one of 16 values, so the file is a quarter of its 16-bit size
- [ ] It squeezes the file like a zip file, and unsqueezes it when you chat
> Every number is kept, but each one is moved to the nearest of 16 allowed values. Each needs only 4 bits instead of 16, so the file is four times smaller, at the cost of a little detail.
4. Your laptop has 16 GB of memory. By this lesson's rough rule, which is the biggest Gemma 4 model whose 4-bit version fits?
- [ ] gemma4:26b
- [x] gemma4:12b
- [ ] gemma4:e2b
- [ ] None of them
> gemma4:12b at 4 bits is about 6 GB of numbers, about 7.1 GB with room to work, and about 9.6 GB with its real 8 GB download: under the 12 GB you can spare. gemma4:26b needs about 15 GB, more than you can spare. Only 3.8 billion of its numbers work on each word, but all 25.2 billion must be in memory.
5. Which part of `ollama run gemma4` needs the internet?
- [ ] Every question you ask
- [ ] Every answer it writes
- [ ] Nothing, ever, not even the first time
- [x] Only the first download of the model file
> Once the file is on your disk, loading it and chatting happen on your computer. That's why you can unplug and keep talking.
::::

## What you now know

- **A cloud chatbot runs on someone else's computer.** A local model runs on yours, so your words never leave it.
- **A model is a file of numbers**, billions of them, and your computer has to hold the whole file in memory to run it.
- **The size is simple arithmetic:** billions of numbers times bytes for each number gives gigabytes. Add some room to work.
- **Quantization rounds the numbers** to fewer bits. At 4 bits a model is a quarter of its 16-bit size, which is how good models fit on ordinary laptops.
- **One command starts a private chat:** `ollama run gemma4`. After the first download, it needs no internet at all.

This was the first step. In the masterclass you go from that first chat to a real private lab: picking the right model for your machine, giving it a chat window of your own, letting it read your own folders, and setting it up for your household or office. No coding required.
