"""Open a model up, take out one layer at a time, and measure what you lost."""
import numpy as np

# ---- CHANGE ME ----
LAYERS = 10          # how many layers does the patient have?
WORTH_KEEPING = .01  # a layer earns its place if losing it costs more than this
# -------------------

rng = np.random.default_rng(3)
def patients(n):
    """Dots in two tangled spirals. The job: say which spiral each dot belongs to."""
    side = rng.integers(0, 2, n)
    r = np.sqrt(rng.random(n)) * 3
    a = r * 3.2 + side * np.pi
    return np.c_[r * np.cos(a), r * np.sin(a)] / 2 + rng.normal(size=(n, 2)) * .05, side

X, Y = patients(1500)
Xt, Yt = patients(1500)
H = 8
P = {"in": rng.normal(size=(2, H)), "out": np.zeros((H, 1))}
for i in range(LAYERS):
    P[f"a{i}"], P[f"c{i}"], P[f"b{i}"] = rng.normal(size=(H, H)) / 6, rng.normal(size=H) * .5, np.zeros((H, H))
m, v = {k: 0 * p for k, p in P.items()}, {k: 0 * p for k, p in P.items()}

def run(X, skip=()):
    """Each layer adds a little to what came before, so you can skip one and the rest still works."""
    x, trace = X @ P["in"], []
    for i in range(LAYERS):
        if i in skip:
            trace.append(None)
            continue
        h = np.tanh(x @ P[f"a{i}"] + P[f"c{i}"])
        trace.append((x, h))
        x = x + h @ P[f"b{i}"]
    return x, trace, 1 / (1 + np.exp(-np.clip((x @ P["out"]).ravel(), -30, 30)))

print("Training the patient. Give it a few seconds...")
for s in range(1, 2001):
    pick = rng.integers(0, len(X), 256)
    gone = set(np.flatnonzero(rng.random(LAYERS) < 0))      # try .1: a layer sits out now and then
    x, trace, p = run(X[pick], gone)
    g = ((p - Y[pick]) / 256)[:, None]
    G = {"out": x.T @ g}
    back = g @ P["out"].T
    for i in reversed(range(LAYERS)):
        if trace[i] is None:
            continue
        xi, h = trace[i]
        d = (back @ P[f"b{i}"].T) * (1 - h * h)
        G[f"b{i}"], G[f"a{i}"], G[f"c{i}"] = h.T @ back, xi.T @ d, d.sum(0)
        back = back + d @ P[f"a{i}"].T
    G["in"] = X[pick].T @ back
    for k, gr in G.items():
        m[k] = .9 * m[k] + .1 * gr
        v[k] = .99 * v[k] + .01 * gr * gr
        P[k] -= .004 * m[k] / (np.sqrt(v[k]) + 1e-7)

def score(skip=()):
    return ((run(Xt, skip)[2] > .5) == Yt).mean()

whole = score()
print(f"\nHealthy: {whole:.1%} right with all {LAYERS} layers\n\nTake out one at a time:")
for i in range(LAYERS):
    lost = whole - score({i})
    print(f"  without layer {i + 1:>2}  lost {max(0, lost):>5.1%}  {'#' * round(max(0, lost) * 80)}")

gone = set()
while len(gone) < LAYERS - 1:
    i = max((j for j in range(LAYERS) if j not in gone), key=lambda j: score(gone | {j}))
    if whole - score(gone | {i}) > WORTH_KEEPING:
        break
    gone.add(i)
print(f"\nThe operation: we removed {len(gone)} of {LAYERS} layers.")
print(f"Before {whole:.1%}   After {score(gone):.1%}")
end = run(Xt, gone)[2] > .5
for side, name in ((0, "first"), (1, "second")):
    print(f"  Was it fair? The {name} spiral: {(end == Yt)[Yt == side].mean():.1%} right")
