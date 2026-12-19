"""Watch noise turn into knowing: a small neural network learns a picture, one nudge at a time."""
from pathlib import Path
import numpy as np

# CHANGE ME: open picture.txt and draw something else with # and spaces
rows = Path(__file__).with_name("picture.txt").read_text().splitlines()
wide = max(map(len, rows))
want = np.array([[c == "#" for c in r.ljust(wide)] for r in rows], float)
high = len(rows)

# The network sees only a position (across, down) and has to say: ink or no ink?
y, x = np.mgrid[-1:1:high * 1j, -1:1:wide * 1j]
X = np.c_[x.ravel(), y.ravel()]
Y = want.ravel()[:, None]

rng = np.random.default_rng(1)
sizes = [2, 48, 48, 1]
W = [rng.normal(size=(a, b)) * (3.0 if a == 2 else 1 / np.sqrt(a)) for a, b in zip(sizes, sizes[1:])]
B = [rng.normal(size=(1, b)) for b in sizes[1:]]
m = [np.zeros_like(p) for p in W + B]
v = [np.zeros_like(p) for p in W + B]

def think(X):
    layers = [X]
    for i, (w, b) in enumerate(zip(W, B)):
        z = layers[-1] @ w + b
        layers.append(np.tanh(z) if i < 2 else 1 / (1 + np.exp(-z)))
    return layers

def show(step):
    guess = think(X)[-1].reshape(high, wide)
    score = ((guess > .5) == (want > .5)).mean()
    print(f"\nAfter {step} nudges, {score:.0%} right")
    for r in guess:
        print("   " + "".join(" .:+#"[min(4, int(p * 5))] for p in r))

for step in range(1501):
    if step in (0, 60, 300, 1500):
        show(step)
    L = think(X)
    blame = (L[-1] - Y) / len(X)                       # how wrong was it?
    gw, gb = [None] * 3, [None] * 3
    for i in (2, 1, 0):                                # send the blame backward
        gw[i], gb[i] = L[i].T @ blame, blame.sum(0, keepdims=True)
        blame = (blame @ W[i].T) * (1 - L[i] ** 2)
    for k, (p, g) in enumerate(zip(W + B, gw + gb)):   # nudge every dial a little
        m[k] = .9 * m[k] + .1 * g
        v[k] = .99 * v[k] + .01 * g * g
        p -= .01 * (m[k] / (1 - .9 ** (step + 1))) / (np.sqrt(v[k] / (1 - .99 ** (step + 1))) + 1e-8)

print(f"\n{sum(p.size for p in W + B):,} dials, and you watched every one of them learn.")
