"""Remember, don't recompute: the trick behind every fast AI."""
import time
import numpy as np

# ---- CHANGE ME ----
WORDS = 400      # how long is the answer? Try 800.
SIZE = 192       # how big is the model?
# -------------------

rng = np.random.default_rng(0)
Wq, Wk, Wv = (rng.normal(size=(SIZE, SIZE)) / np.sqrt(SIZE) for _ in range(3))

def attend(q, K, V):
    s = K @ q / np.sqrt(SIZE)
    s = np.exp(s - s.max())
    return (s / s.sum()) @ V

def next_word(x):
    return np.tanh(x) + .1

def forgetful():
    """For every new word, go back and work out every old word again."""
    x, seen = np.ones(SIZE), []
    for _ in range(WORDS):
        seen.append(x)
        S = np.array(seen)
        x = next_word(attend(x @ Wq, S @ Wk, S @ Wv))
    return x

def remembers():
    """Work each word out once, and keep the notes."""
    x = np.ones(SIZE)
    K, V = np.empty((WORDS, SIZE)), np.empty((WORDS, SIZE))
    for i in range(WORDS):
        K[i], V[i] = x @ Wk, x @ Wv
        x = next_word(attend(x @ Wq, K[:i + 1], V[:i + 1]))
    return x

def clock(f):
    t = time.perf_counter()
    out = f()
    return out, time.perf_counter() - t

remembers()  # warm up
a, slow = clock(forgetful)
b, fast = clock(remembers)
assert np.allclose(a, b), "The answers should match!"
print(f"Writing {WORDS} words, one at a time\n")
print(f"Forgetful  {'#' * 40} {slow * 1000:,.0f} ms")
print(f"Remembers  {'#' * max(1, round(40 * fast / slow)):<40} {fast * 1000:,.0f} ms")
print(f"\n{slow / fast:.0f} times faster, and the answer is the same.")
print(f"The price: {2 * WORDS * SIZE * 8 / 1e6:.1f} MB of notes, and it grows with every word. The rest of the masterclass is about shrinking that.")
