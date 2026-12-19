"""Find the picture in the static: start with pure noise and pull a picture out of it."""
from pathlib import Path
import numpy as np

# CHANGE ME: open picture.txt and draw your own with # and spaces
rows = Path(__file__).with_name("picture.txt").read_text().splitlines()
high, wide = len(rows), max(map(len, rows))
ink = np.array([(c, r) for r, row in enumerate(rows) for c, ch in enumerate(row) if ch == "#"], float)
scale = np.array([wide / 2, high / 2])
data = ink / scale - 1                       # every bit of ink is a dot between -1 and 1

rng = np.random.default_rng(1)
DOTS, STEPS = 1500, 60
noise = np.geomspace(2.0, .01, STEPS + 1)    # from heavy static down to almost none

def clean(x, amount):
    """Given a noisy dot, where did it most likely come from? A real image model learns this with
    billions of dials. Ours can look straight at the one picture it was trained on."""
    d = ((x[:, None] - data[None]) ** 2).sum(-1) / (2 * amount ** 2)
    w = np.exp(-(d - d.min(1, keepdims=True)))
    return (w / w.sum(1, keepdims=True)) @ data

def show(x, label):
    at = np.round((x + 1) * scale).astype(int)
    grid = np.zeros((high, wide), int)
    ok = (at >= 0).all(1) & (at[:, 0] < wide) & (at[:, 1] < high)
    np.add.at(grid, (at[ok, 1], at[ok, 0]), 1)
    print(f"\n{label}")
    for r in grid:
        print("   " + "".join(" .+#"[min(3, (n + 1) // 2)] for n in r))

x = rng.normal(size=(DOTS, 2)) * noise[0]
show(x, "Pure static")
for i in range(STEPS):
    guess = clean(x, noise[i])
    x = guess + (x - guess) * noise[i + 1] / noise[i]   # take a little of the static away
    if i in (19, 29, STEPS - 1):
        show(x, "Done" if i == STEPS - 1 else f"Step {i + 1} of {STEPS}")
print("\nNobody told any dot where to go. Each one just moved toward what looked less like noise.")
