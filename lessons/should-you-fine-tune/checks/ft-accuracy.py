assert callable(globals().get("accuracy")), "Keep the name accuracy, so the check can find it."
_a = accuracy(tests)
assert _a is not None, "It doesn't return anything. End the function with return, and the score after it."
assert not isinstance(_a, str), "It returned words. Return a number: how many it got right, divided by how many tests there are."
assert _a != 0, "It says 0. Either it still returns 0, or it divides with //, which rounds down to a whole number. Add one to right each time guess == answer, then return right / len(tests)."
assert _a != 5, "5 is how many it got right. A score means right out of how many, so divide: return right / len(tests)."
assert not (79 < _a < 88), "That's a percentage. Return a fraction between 0 and 1 instead: right / len(tests), with no * 100."
assert _a != 1 and _a != 6, 'It says every test is right, but "Where is my order" comes out as billing, which is wrong. Only add one when the guess matches the answer: if guess == answer.'
assert abs(_a - 5 / 6) < 1e-9, f"It should get 5 of the 6 tests right, which is 0.8333. It said {_a}. Count the right guesses, then divide by len(tests)."
_t2 = [("Refund please", "billing"), ("My order is late", "billing")]
_b = accuracy(_t2)
assert abs(_b - 1 / 6) > 1e-9, "It divides by 6 every time. A new list of tests can be any length, so divide by len(tests)."
assert abs(_b - 0.5) < 1e-9, f'It works on our six tests, but not on a new list of two, where it gets 1 right: it should say 0.5, and it said {_b}. Score the tests the function is given, not a number you typed in.'
well_done = "Right on both lists: 0.8333 on our six tests, and 0.5 on two it had never seen. That one number is your answer to question 4. Score it before you train, score it after, and believe the number, not the one good answer you happened to see."
