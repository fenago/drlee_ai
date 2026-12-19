"""Runs every sample lab and says which ones work."""
import subprocess, sys
from pathlib import Path

bad = 0
for lab in sorted(Path(__file__).parent.glob("labs/*/lab.py")):
    r = subprocess.run([sys.executable, lab], capture_output=True, text=True, timeout=120)
    bad += r.returncode != 0
    print("ok " if r.returncode == 0 else "BAD", lab.parent.name, r.stderr.strip().splitlines()[-1:] or "")
sys.exit(bad)
