assert callable(globals().get("memory_needed")), "Keep the name memory_needed, so the check can find it."
_r = memory_needed(12, 4)
assert isinstance(_r, (int, float)) and not isinstance(_r, bool), f"memory_needed should give back a number of gigabytes, but it gave {_r!r}. Use return, not print."
assert abs(_r - 57.6) > 0.01, "It says 57.6 GB for 12 billion numbers at 4 bits. That's bits, not bytes. A byte is 8 bits, so divide the bits by 8: billions * bits / 8."
assert abs(_r - 460.8) > 0.01, "It says 460.8 GB. You multiplied by 8. A byte is 8 bits, so 4 bits is half a byte: divide by 8 instead."
assert abs(_r - 6) > 0.01, "It says 6 GB. That's the numbers alone. Keep the * 1.2 on the last line: the model needs room to work while it talks."
assert abs(_r - 7.2) < 0.01, f"For 12 billion numbers at 4 bits it should be about 7.2 GB (12 x 0.5 = 6, then 6 x 1.2 = 7.2), but it says {_r}."
_s = memory_needed(4, 16)
assert abs(_s - 2.4) > 0.01, "It gets 4 bits right, but at 16 bits it says 2.4 GB. It seems to use half a byte for every number, whatever the bits. Use bits / 8, so 16 bits gives 2 bytes."
assert abs(_s - 9.6) < 0.01, f"For 4 billion numbers at 16 bits it should be about 9.6 GB (4 x 2 = 8, then 8 x 1.2 = 9.6), but it says {_s}."
_t = memory_needed(27, 8)
assert abs(_t - 32.4) < 0.01, f"It works on the two examples, but not on new ones. 27 billion numbers at 8 bits is 27 GB, plus room, about 32.4 GB. It said {_t}. Use billions and bits, not numbers you typed in."
well_done = "Right for every size and every precision. Notice what the numbers say: the same 12-billion model needs about 29 GB at 16 bits and about 7 GB at 4 bits. Squeezing is what lets a good model live on an ordinary laptop."
