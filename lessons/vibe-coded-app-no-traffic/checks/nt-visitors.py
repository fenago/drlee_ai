assert callable(globals().get("visitors_needed")), "Keep the name visitors_needed, so the check can find it."
_r = visitors_needed(20, 0.40, 0.05)
assert isinstance(_r, (int, float)) and not isinstance(_r, bool), f"visitors_needed should give back a number, but it gave {_r!r}. Use return, not print."
assert abs(_r - 0.4) > 0.001, "It says 0.4 visitors. You multiplied, which goes forward from visitors to members. To go backward, divide: customers / (stay * join)."
assert abs(_r - 50) > 0.01, "It says 50. That uses stay but forgets join. Divide by both: customers / (stay * join)."
assert abs(_r - 400) > 0.01, "It says 400. That uses join but forgets stay. Divide by both: customers / (stay * join)."
assert abs(_r - 2.5) > 0.01, "It says 2.5. Python divides first, then multiplies. Put brackets around stay * join."
assert abs(_r - 1000) < 1, f"For 20 members, with 40 in 100 staying and 5 in 100 of those joining, it should be 1,000. It says {_r}."
_s = visitors_needed(100, 0.80, 0.05)
assert abs(_s - 2500) < 1, f"It works for the first example, but not for 100 members with 80 in 100 staying. That should be 2,500, and it says {_s}. Use the names customers, stay and join, not numbers you typed in."
well_done = "That's the sum behind every traffic goal: start with the people you want and work back to the visits. Notice that doubling how many stay halves the visitors you need."
