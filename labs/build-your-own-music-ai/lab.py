"""A tiny composer: it studies a few tunes, writes a new one, and plays it for you."""
import random, wave
from collections import Counter, defaultdict
from pathlib import Path
import numpy as np

here = Path(__file__).parent
# ---- CHANGE ME ----
MEMORY = 3        # how many notes back it listens. Try 1, then 6.
BARS = 16         # how long a song to write
SPEED = 112       # beats per minute
SEED = 7          # change this for a different song
CHORDS = ["C", "Am", "F", "G"]
# -------------------

RATE = 22050
STEPS = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
def pitch(note):
    """C4 is the middle of the piano. Each step up the keyboard is the same jump in speed."""
    return 440 * 2 ** ((STEPS[note[0]] + 12 * int(note[1]) - 57) / 12)

# tunes.txt: one tune per line. C4:1 means play C4 for one beat.
tunes = [l.split() for l in (here / "tunes.txt").read_text().splitlines() if l.strip() and l[0] != "#"]
brain = defaultdict(Counter)
for tune in tunes:
    line = ["start"] * MEMORY + tune
    for i in range(MEMORY, len(line)):
        for n in range(MEMORY + 1):
            brain[tuple(line[i - n:i])][line[i]] += 1
print(f"It studied {len(tunes)} tunes and {sum(map(len, tunes))} notes.")

random.seed(SEED)
def next_note(past):
    """Lean on the longest memory that has more than one idea, so it writes instead of copying."""
    for n in range(MEMORY, -1, -1):
        options = brain.get(tuple(past[len(past) - n:]))
        if options and (len(options) > 1 or n == 0 or random.random() < .5):
            return random.choices(*zip(*options.items()))[0]

def write(beats):
    past, left = ["start"] * MEMORY, beats
    while left > 0:
        note = next_note(past)
        name, length = note.split(":")
        length = min(float(length), left)
        past.append(note)
        left -= length
        yield name, length

verse, chorus = list(write(16)), list(write(16))
song = (verse + chorus) * (BARS // 8)
print("\nThe first line it wrote:\n  " + "  ".join(n for n, _ in verse))

def tone(freq, seconds, loud, bright):
    """A string, more or less: one main wave, quieter ones on top, fading out."""
    t = np.arange(int(RATE * seconds)) / RATE
    sound = sum(np.sin(2 * np.pi * freq * k * t) * bright ** (k - 1) for k in range(1, 7))
    return loud * sound * np.exp(-2.2 * t) * np.minimum(1, t * 120) * np.minimum(1, (seconds - t) * 60)

beat = 60 / SPEED
total = sum(l for _, l in song)
audio = np.zeros(int(RATE * (total * beat + 2)))
def add(at, sound):
    i = int(at * beat * RATE)
    audio[i:i + len(sound)] += sound

at = 0
for name, length in song:
    if name != "rest":
        add(at, tone(pitch(name), length * beat * 1.6, .30, .45))
    at += length
SHAPES = {"C": "C3 E3 G3", "Am": "A2 C3 E3", "F": "F2 A2 C3", "G": "G2 B2 D3", "Dm": "D3 F3 A3", "Em": "E3 G3 B3"}
for bar in range(int(total // 4)):
    notes = SHAPES[CHORDS[bar % len(CHORDS)]].split()
    for b in range(4):
        add(bar * 4 + b, tone(pitch(notes[[0, 2, 1, 2][b]]), beat * 1.8, .16, .3))

audio = np.r_[audio, np.zeros(RATE)]
for delay, level in ((.19, .25), (.37, .13)):          # a little room around it
    d = int(delay * RATE)
    audio[d:] += audio[:-d] * level
audio = np.int16(audio / np.abs(audio).max() * 30000)
with wave.open(str(here / "my_song.wav"), "wb") as f:
    f.setnchannels(1), f.setsampwidth(2), f.setframerate(RATE)
    f.writeframes(audio.tobytes())
print(f"\nDone: a {len(audio) / RATE:.0f}-second song with a verse and a chorus. Click my_song.wav on the left to hear it.")
