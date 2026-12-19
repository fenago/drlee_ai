"""Same work, same answer, a fraction of the time: feed the machine in the order it likes."""
import time
import numpy as np

# ---- CHANGE ME ----
SIZE = 4000    # a grid this wide and this tall. Try 2000 or 6000.
# -------------------

grid = np.random.default_rng(0).random((SIZE, SIZE))
small = grid[:400, :400].tolist()

def clock(f, again=3):
    best = 1e9
    for _ in range(again):
        t = time.perf_counter()
        out = f()
        best = min(best, time.perf_counter() - t)
    return out, best

def one_at_a_time():
    total = 0.0
    for row in small:
        for x in row:
            total += x
    return total

def down_the_columns():     # hop to a far away shelf for every single number
    return sum(float(grid[:, c].sum()) for c in range(SIZE))

def along_the_rows():       # take the next one on the shelf
    return sum(float(grid[r].sum()) for r in range(SIZE))

print(f"Adding up {SIZE * SIZE:,} numbers\n")
_, t0 = clock(one_at_a_time, 1)
t0 *= SIZE * SIZE / (400 * 400)   # timed on a small piece, then scaled up
a, t1 = clock(down_the_columns)
b, t2 = clock(along_the_rows)
assert np.isclose(a, b), "The answers should match!"
for name, t in (("One at a time (estimated)", t0), ("In bulk, wrong order", t1), ("In bulk, right order", t2)):
    print(f"  {name:<27} {'#' * max(1, round(36 * t / t0)):<36} {t * 1000:>8,.1f} ms")
print(f"\nDoing it in bulk: {t0 / t1:.0f} times faster.")
print(f"Then just changing the order: {t1 / t2:.1f} times faster again. Same numbers, same answer.")
print("\nThis ran on a plain processor. In the masterclass you do it on a real GPU, where the gap gets a lot wider.")
