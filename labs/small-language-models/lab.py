"""The upset: a tiny specialist against a bigger know-it-all, on one job."""
import math, re
from collections import Counter
from pathlib import Path

here = Path(__file__).parent
def load(name):
    """Each line looks like this:  answer | question"""
    return [[p.strip() for p in l.split("|")] for l in (here / name).read_text().splitlines() if "|" in l]

# CHANGE ME: swap field.txt and test.txt for your own field. Any job with a few answers works.
field, test, general = load("field.txt"), load("test.txt"), load("general.txt")

def words(s):
    return [w.rstrip("s") for w in re.findall(r"[a-z]+", s.lower()) if len(w) > 2]

def train(rows):
    """Count which words show up with which answer. That's the whole model."""
    model = {}
    for a, q in rows:
        model.setdefault(a, Counter()).update(words(q))
    return model

def ask(model, q):
    vocab = len({w for c in model.values() for w in c})
    def score(a):
        c = model[a]
        return sum(math.log((c[w] + .3) / (sum(c.values()) + .3 * vocab)) for w in words(q))
    return max(model, key=score)

def size(model):
    return sum(len(c) for c in model.values())

generalist, specialist = train(general), train(field)
print(f"{'Question':<52} {'Generalist':<12} Specialist")
wins = [0, 0]
for right, q in test:
    g, s = ask(generalist, q), ask(specialist, q)
    wins[0] += g == right
    wins[1] += s == right
    print(f"{q[:50]:<52} {g + (' *' if g == right else ''):<12} {s + (' *' if s == right else '')}")
print(f"\nGeneralist  {'#' * wins[0] * 3:<36} {wins[0]} of {len(test)} right, {size(generalist)} facts inside")
print(f"Specialist  {'#' * wins[1] * 3:<36} {wins[1]} of {len(test)} right, {size(specialist)} facts inside")
print("\nSmaller, and better at the one job you care about. It only had to learn your field.")
