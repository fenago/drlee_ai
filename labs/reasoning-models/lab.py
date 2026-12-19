"""One careless guesser, many tries: why thinking longer works, and when it stops helping."""
import random
from collections import Counter

random.seed(2)
# ---- CHANGE ME ----
SLIP = .22       # how often it slips on each small step (try .05 and .5)
QUESTIONS = 400
# -------------------

def careless(numbers):
    """Adds step by step, and now and then it slips, the way a tired person does."""
    total = 0
    for n in numbers:
        total += n
        if random.random() < SLIP:
            total += random.choice([-10, -1, 1, 10])
    return total

def ask(numbers, tries):
    """Try it several times and keep the answer that keeps coming back."""
    answers = Counter(careless(numbers) for _ in range(tries))
    return answers.most_common(1)[0][0], answers

one = [38, 47, 16, 25]
print("Question:", " + ".join(map(str, one)))
answer, seen = ask(one, 15)
for a, n in seen.most_common():
    print(f"  {a:>4}  {'#' * n}")
print(f"It settles on {answer}. The right answer is {sum(one)}.\n")

print(f"Now {QUESTIONS} questions. How often is it right?")
tests = [[random.randint(10, 60) for _ in range(4)] for _ in range(QUESTIONS)]
for tries in (1, 3, 5, 15, 45):
    score = sum(ask(t, tries)[0] == sum(t) for t in tests) / QUESTIONS
    print(f"  {tries:>2} tries  {'#' * round(score * 40):<40} {score:.0%}   cost: {tries}x")
print("\nSame guesser every time. Nobody made it smarter. It got room to think, and you got the bill.")
