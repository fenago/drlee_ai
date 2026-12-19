"""Teach an old model a new trick by adding one thin layer, and leaving the rest alone."""
import re
import numpy as np

# ---- CHANGE ME: your desks, and a few example messages for each ----
EXAMPLES = {
    "Billing": ["it charged me twice", "i need a refund", "wrong amount on my invoice", "cancel my subscription", "my card was declined",
                "why did the price go up", "the receipt is wrong", "double payment this month"],
    "Tech": ["i can't log in", "the app keeps crashing", "reset my password", "the page won't load", "error when i upload a file",
             "it freezes on my phone", "the screen is blank", "the update broke the app"],
    "Sales": ["do you have a team plan", "can i get a demo", "what does the pro plan include", "discount for schools",
              "we want to buy fifty seats", "which plan is right for us", "can someone call me about pricing", "quote for our company"],
}
TRY = ["i was charged two times for one invoice", "the app won't let me log in on my phone", "we need a quote for a team of forty"]
# --------------------------------------------------------------------

rng = np.random.default_rng(0)
DIALS = 256
def read(s):
    """Turn a message into numbers by the letter groups inside it."""
    x = np.zeros(DIALS)
    for w in re.findall(r"[a-z']+", s.lower()):
        w = f"<{w}>"
        for i in range(len(w) - 2):
            x[sum(ord(c) * k for c, k in zip(w[i:i + 3], (1, 31, 961))) % DIALS] += 1
    return x / (np.linalg.norm(x) + 1e-9)

desks = list(EXAMPLES)
X = np.array([read(s) for d in desks for s in EXAMPLES[d]])
Y = np.eye(len(desks))[[i for i, d in enumerate(desks) for _ in EXAMPLES[d]]]

BIG = rng.normal(size=(DIALS, DIALS)) / 16     # the model somebody else built. We never touch it.
head = rng.normal(size=(DIALS, len(desks))) / 16
before = BIG.copy()
RANK = 4
A = rng.normal(size=(DIALS, RANK)) / 16        # our thin layer: two skinny tables
B = np.zeros((RANK, DIALS))

def answer(X):
    h = np.tanh(X @ (BIG + A @ B) * 3)
    z = h @ head * 4
    z = np.exp(z - z.max(1, keepdims=True))
    return h, z / z.sum(1, keepdims=True)

def test(label):
    print(f"\n{label}")
    for s, p in zip(TRY, answer(np.array([read(s) for s in TRY]))[1]):
        print(f"  {desks[p.argmax()]:<8} {p.max():>4.0%} sure   \"{s}\"")

test("Before: the stock model is guessing")
for _ in range(600):
    h, p = answer(X)
    back = ((p - Y) @ head.T * 4 / len(X)) * (1 - h * h) * 3
    gA, gB = X.T @ (back @ B.T), A.T @ (X.T @ back)
    A -= 1.5 * gA
    B -= 1.5 * gB
test("After: same model, one thin layer added")
assert np.array_equal(BIG, before)
print(f"\nThe big model: {BIG.size:,} dials, and not one of them moved.")
print(f"Your layer: {A.size + B.size:,} dials. That's {(A.size + B.size) / BIG.size:.0%} of the size, and it's the only part you have to save.")
