assert callable(globals().get("most_likely")), "Keep the name most_likely, so the check can find it."
_got = [most_likely(w) for w in ("sat", "on", ".")]
assert _got != ["?", "?", "?"], 'It still says ? for every word. Change the line that says return "?" so it returns a word from options.'
assert not isinstance(_got[0], dict), "It returned all the options. Return just one word: the one with the biggest count."
assert _got[0] == "on", f'After "sat", the only word that ever came next is "on", but it said "{_got[0]}". Return the word in options with the biggest count.'
assert _got[1] == "the" and _got[2] == "the", f'After "on" and after ".", the word that came next most often is "the". It said "{_got[1]}" and "{_got[2]}".'
counts = {"rain": {"stops": 1, "falls": 3, "again": 2}}
_r = most_likely("rain")
assert _r != "stops", 'max(options) on its own picks the word that comes last in the alphabet, not the one with the biggest count. Tell max to compare the counts: max(options, key=options.get).'
assert _r == "falls", f'It works on our text, but not on new counts. After "rain": stops 1, falls 3, again 2. It said "{_r}". Make it read the counts in options instead of a word you typed in.'
well_done = 'Right every time, even on counts it had never seen: after "rain" it picks "falls", the biggest count. Notice what a model like this does, though. It says the same sentence every single time. That\'s why real chatbots draw at random instead, like the cards.'
