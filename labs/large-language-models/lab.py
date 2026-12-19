"""Build a tiny language model and hear it learn to speak."""
from pathlib import Path
import numpy as np

# CHANGE ME: put your own writing in my_words.txt. More is better.
text = " ".join(Path(__file__).with_name("my_words.txt").read_text().lower().split())
letters = sorted(set(text))
number = {c: i for i, c in enumerate(letters)}
data = np.array([number[c] for c in text])
LOOK_BACK, MEANING, HIDDEN, V = 8, 12, 160, len(letters)

rng = np.random.default_rng(0)
E = rng.normal(size=(V, MEANING)) * .3                        # every letter gets a meaning
W = rng.normal(size=(LOOK_BACK * MEANING, HIDDEN)) / 10
U = rng.normal(size=(HIDDEN, V)) / 13
b = np.zeros(HIDDEN)
P = [E, W, U, b]
m, v = [np.zeros_like(p) for p in P], [np.zeros_like(p) for p in P]

def softmax(z):
    z = np.exp(z - z.max(-1, keepdims=True))
    return z / z.sum(-1, keepdims=True)

def speak(start="the ", n=110):
    out = [number.get(c, 0) for c in start.rjust(LOOK_BACK)]
    r = np.random.default_rng(3)
    for _ in range(n):
        h = np.tanh(E[out[-LOOK_BACK:]].ravel() @ W + b)
        out.append(r.choice(V, p=softmax(h @ U * 1.4)))       # guess the next letter
    return "".join(letters[i] for i in out).strip()

print(f"It has read {len(text):,} letters and has {sum(p.size for p in P):,} dials.")
STEPS = 4000
for s in range(STEPS + 1):
    if s in (0, 200, 1000, STEPS):
        print(f"\nAfter {s} lessons:\n  {speak()}")
    i = rng.integers(LOOK_BACK, len(data), 64)
    ctx = data[i[:, None] - np.arange(LOOK_BACK, 0, -1)]
    e = E[ctx].reshape(64, -1)
    h = np.tanh(e @ W + b)
    p = softmax(h @ U)
    p[np.arange(64), data[i]] -= 1                            # how surprised was it?
    p /= 64
    dh = (p @ U.T) * (1 - h * h)
    gE = np.zeros_like(E)
    np.add.at(gE, ctx, (dh @ W.T).reshape(64, LOOK_BACK, MEANING))
    rate = .003 * (1 - .8 * s / STEPS)
    for k, g in enumerate([gE, e.T @ dh, h.T @ p, dh.sum(0)]):
        m[k] = .9 * m[k] + .1 * g
        v[k] = .999 * v[k] + .001 * g * g
        P[k] -= rate * (m[k] / (1 - .9 ** (s + 1))) / (np.sqrt(v[k] / (1 - .999 ** (s + 1))) + 1e-8)

print("\nThat's the same game ChatGPT plays. Yours is small, and you can read every line of it.")
