"""Who does it sound like? Measure a stock model on your own writing, then make it yours."""
from collections import Counter, defaultdict
from pathlib import Path
import math, random

here = Path(__file__).parent
stock = (here / "everybody.txt").read_text().lower()
# CHANGE ME: replace yours.txt with your own writing, one thought per line
mine = [l for l in (here / "yours.txt").read_text().lower().splitlines() if l.strip()]
test, lessons = mine[::4], [l for i, l in enumerate(mine) if i % 4]   # never grade on what you taught
N = 4

def learn(model, text, weight=1):
    text = " " * N + text + "\n"
    for i in range(N, len(text)):
        for n in range(N + 1):
            model[text[i - n:i]][text[i]] += weight

def chance(model, past, c):
    """Trust long memories first, and fall back to shorter ones."""
    p = 1 / 60
    for n in range(N + 1):
        seen = model[past[len(past) - n:]] if past[len(past) - n:] in model else None
        if seen:
            t = sum(seen.values())
            p = (seen[c] + 2 * p) / (t + 2)
    return p

def surprise(model, lines):
    bits = [-math.log2(chance(model, (" " * N + l)[i:i + N], l[i])) for l in lines for i in range(len(l))]
    return sum(bits) / len(bits)

def write(model, start, n=70):
    random.seed(8)
    s = " " * N + start
    for _ in range(n):
        k = next(s[len(s) - j:] for j in range(N, -1, -1) if s[len(s) - j:] in model)
        c = random.choices(*zip(*model[k].items()))[0]
        if c == "\n":
            break
        s += c
    return s.strip()

model = defaultdict(Counter)
for line in stock.splitlines():
    learn(model, line)
a = surprise(model, test)
print(f"The stock model writes:\n  {write(model, 'the ')}")
for line in lessons:
    learn(model, line, 4)
b = surprise(model, test)
print(f"\nYours writes:\n  {write(model, 'the ')}")
print(f"\nHow surprised is it by {len(test)} lines of yours it has never seen? Lower is better.")
print(f"  Stock  {'#' * round(a * 8):<44} {a:.2f}")
print(f"  Yours  {'#' * round(b * 8):<44} {b:.2f}")
print("\nThat number is your proof. The test came first, so nobody can say you imagined it.")
