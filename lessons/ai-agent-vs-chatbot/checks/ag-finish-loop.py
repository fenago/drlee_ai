assert callable(globals().get("run_agent")), "Keep the name run_agent, so the check can find it."
_calls = []
def _world(friday):
    _cal = {"Friday": f"Friday 7pm is {friday}", "Saturday": "Saturday 7pm is free"}
    return {
        "check_calendar": lambda day: (_calls.append(("check_calendar", day)), _cal[day])[1],
        "book_table": lambda when: (_calls.append(("book_table", when)), f"Booked a table for 2, {when}")[1],
    }
_a, _s = run_agent("Book dinner for two this weekend", _world("free"))
assert _calls, 'The tools never ran, so result is still "?". Change that line so it runs the tool the model picked: tools[action](detail).'
assert not (_a.startswith("All set: ") and "Booked" not in _a), f'It finished too early and said "{_a}". What went into notes wasn\'t what the tool gave back. Under the look comment, append result: notes.append(result).'
assert not (len(_calls) >= 5 and all(c[0] == "check_calendar" for c in _calls)), f"It acts but never looks. It checked the calendar {len(_calls)} times, because notes stayed empty, so every turn looked like the first one. Under the look comment, add notes.append(result)."
assert _a == "All set: Booked a table for 2, Friday 7pm", f'When Friday is free, it should check once, book Friday and finish. It said "{_a}" after using {[c[0] for c in _calls]}. Do not write the answer in yourself: let the loop find it from what the tools say.'
_calls.clear()
_a, _s = run_agent("Book dinner for two this weekend", _world("full"))
assert _a == "All set: Booked a table for 2, Saturday 7pm", f'When Friday is full, it should read that, check Saturday and book it. It said "{_a}" after using {[c[0] for c in _calls]}. Make sure the loop uses the tools it was given, not a calendar of its own.'
well_done = "Think, act, look, and it works on worlds it hadn't seen. When Friday was full, it read the result, changed its plan and booked Saturday. Nobody told it to. That's what the look step is for."
