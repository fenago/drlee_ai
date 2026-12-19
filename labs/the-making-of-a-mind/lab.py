"""A tiny mind: it remembers what worked, and gets better every day it's used."""
import json, random
from pathlib import Path

# ---- CHANGE ME: what your app can suggest, and what this person secretly likes ----
IDEAS = ["run", "swim", "stretch", "bike", "rest"]
PERSON = {  # the chance they say yes. Your app can't see this. It has to learn it.
    "good sleep": {"run": .55, "swim": .50, "stretch": .25, "bike": .85, "rest": .10},
    "bad sleep": {"run": .10, "swim": .75, "stretch": .60, "bike": .20, "rest": .50},
}
# -----------------------------------------------------------------------------------

random.seed(4)
memory = {day: {i: [1, 1] for i in IDEAS} for day in PERSON}  # [yes, no] for each idea
right = []

def suggest(day):
    """Guess how good each idea is. Less evidence means a wilder guess, and that's curiosity."""
    return max(IDEAS, key=lambda i: random.betavariate(*memory[day][i]))

def best(day):
    return max(IDEAS, key=lambda i: memory[day][i][0] / sum(memory[day][i]))

for n in range(1, 366):
    day = random.choice(list(PERSON))
    idea = suggest(day)
    yes = random.random() < PERSON[day][idea]
    memory[day][idea][0 if yes else 1] += 1  # every use leaves a mark
    right.append(yes)
    if n in (1, 30, 365):
        print(f"\nDay {n}")
        for d in PERSON:
            y, no = memory[d][best(d)]
            print(f"  After {d:<10} it would say: {best(d):<8} (yes {y - 1}, no {no - 1})")

first, last = sum(right[:30]) / 30, sum(right[-30:]) / 30
print(f"\nFirst 30 days, they said yes {first:.0%} of the time.")
print(f"Last 30 days, they said yes  {last:.0%} of the time.")
print("Nobody changed the code. It changed its mind.")
Path(__file__).with_name("memory.json").write_text(json.dumps(memory, indent=2))
print("\nOpen memory.json to read its mind.")
