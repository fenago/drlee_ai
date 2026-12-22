assert callable(globals().get("next_things")), "Keep the name next_things, so the check can find it."
_got = next_things("Machine 4")
assert _got is not None, "next_things returned nothing at all. Make sure the last line of it says return, followed by the list you built."
_got = list(_got)
assert not (_got == [] and "Machine 4" in list(next_things("August") or [])), 'It walks backwards: from "August" it went to "Machine 4". A link (a, link, b) starts at a. Check a == thing, and keep b.'
assert _got != [], 'It still returns an empty list for "Machine 4". Go through links, and for each link that starts at thing, keep the thing at its other end.'
assert not any(isinstance(x, tuple) for x in _got), "It returned whole facts, like ('Machine 4', 'is serviced in', 'July'). Return just the thing at the end of each one: the third item, b."
assert "Machine 4" not in _got, 'It returned "Machine 4" itself. Each link is (a, link, b), and a is where it starts. Keep b, the end, not a.'
assert len(_got) != 1, f'It found only "{_got[0]}". Machine 4 has three links. Collect every match in a list instead of returning at the first one.'
assert sorted(_got) == ["August", "July", "July crew"], f'From "Machine 4" the things one step on are August, July and July crew. It returned {_got}. Keep only the links whose first item, a, equals thing.'
assert list(next_things("July crew")) == ["F-220"], f'From "July crew" there is one step, to "F-220". It returned {next_things("July crew")}.'
assert list(next_things("summer heat")) == [], 'No link starts at "summer heat", so next_things("summer heat") should be an empty list.'
links = [("Ada", "wrote notes on", "the engine"), ("Ada", "worked with", "Babbage"), ("Babbage", "designed", "the engine")]
_r = next_things("Ada")
assert sorted(_r) == ["Babbage", "the engine"], f'It works on our facts, but not on new ones. With new links, from "Ada" it should find Babbage and the engine. It said {_r}. Read the list called links inside next_things, instead of typing the answers in.'
well_done = 'Right every time, even on facts it had never seen: from "Ada" it finds Babbage and the engine. That one small function is the step at the heart of a graph walk. Call it again on what it returns, and you walk two steps, then three.'
