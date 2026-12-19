"""Skim first, then look closely: the idea that lets DeepSeek read very long documents for less."""
import re
import numpy as np

# ---- CHANGE ME: hide your own fact, then ask for it ----
SECRET = "the spare key to the boat is taped under the blue cooler"
QUESTION = "where is the spare key to the boat"
PAGES = 200
# --------------------------------------------------------

rng = np.random.default_rng(5)
FILLER = """meeting budget weather coffee report window lunch garden ticket printer schedule chair invoice
parking holiday paper market bridge summer shipping kitchen music traffic phone corner yellow simple early late""".split()
doc = list(rng.choice(FILLER, PAGES * 250))
spot = int(len(doc) * .71)
doc[spot:spot] = SECRET.split()

meaning = {}
def vec(word):
    """Give every word its own direction. Words that match point the same way."""
    if word not in meaning:
        meaning[word] = rng.normal(size=256) / 16
    return meaning[word]

small = set("the to is of a in on and my where what who".split())
def words(s):
    return [w for w in re.findall(r"\w+", s.lower()) if w not in small]

D = np.array([vec(w) for w in doc])
Q = np.array([vec(w) for w in words(QUESTION)])

# The old way: every question word looks at every word in the document.
everything = len(Q) * len(D)

# The new way. First, squeeze every stretch of 32 words into one short note. The stretches overlap,
# so nothing important gets cut in half.
LONG, STEP, KEEP = 32, 16, 8
starts = np.arange(0, len(D) - LONG, STEP)
running = np.r_[np.zeros((1, D.shape[1])), D.cumsum(0)]
notes = running[starts + LONG] - running[starts]
# Skim the notes and keep the 8 most promising stretches...
picked = np.argsort(-(Q @ notes.T).sum(0))[:KEEP]
# ...then read only those closely.
best = max(picked, key=lambda b: (Q @ D[starts[b]:starts[b] + LONG].T).max(1).sum())
at = starts[best]
looked = len(Q) * (len(notes) + KEEP * LONG)

passage = " ".join(doc[max(0, at - 6):at + LONG + 6])
found = all(w in passage for w in words(SECRET))
print(f"The document: {len(doc):,} words, about {PAGES} pages")
print(f"The question: {QUESTION}?\n")
print(f"Reading everything  {'#' * 40} {everything:,} looks")
print(f"Skim, then look     {'#' * max(1, round(40 * looked / everything)):<40} {looked:,} looks")
print(f"\nThat's {everything / looked:.0f} times less work. Did it still find it? {'Yes.' if found else 'No! Try a bigger KEEP.'}")
print(f"\nFrom page {at // 250 + 1}:\n  ...{passage}...")
