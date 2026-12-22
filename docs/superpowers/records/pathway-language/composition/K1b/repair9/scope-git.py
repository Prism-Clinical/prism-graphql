"""PLAN repair 9: the repaired --scope against real history (EXPECTATIONS.md E.3). Authorized digest writes by an
extraction and its repairs, the initial creation of the K1b.7 parts table and the Repair 8 allocation amendment must
all still give 0 errors. Read-only: it only runs `check-batches.py --scope <item> <base> <target>` in the repository
that holds this file.
usage: python3 -I scope-git.py"""
import os, subprocess, sys

CHK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "check-batches.py")
CASES = [
    ("K1b.7a extraction writes its region SHA-256", "K1b.7a", "6b88d30~1", "9159697"),
    ("K1b.7a repair 1 replaces it (b72d3698... -> db3a7cae...)", "K1b.7a", "41a476a~1", "f7815a7b"),
    ("K1b.7a repair 2 (verifier only, digest unchanged)", "K1b.7a", "aba87ac~1", "635fa04"),
    ("PLAN repair 3 creates the K1b.7 parts table (digests —)", "PLAN", "f2d19d4", "f6bcdb4"),
    ("PLAN repair 8 reallocates the four unexecuted blocks", "PLAN", "0f014d47", "b4a0f322"),
]
ok = True
for name, item, base, target in CASES:
    r = subprocess.run([sys.executable, *(["-I", "-O"] if sys.flags.optimize else ["-I"]), CHK, "--scope", item,
                        base, target], capture_output=True, text=True)
    last = (r.stdout.strip().splitlines() or [r.stderr.strip()])[-1]
    good = r.returncode == 0 and last == "scope: 0 error(s)"
    ok &= good
    print(("PASS" if good else "FAIL") + f": {name}: --scope {item} {base} {target} -> exit {r.returncode}, {last}")
    for l in r.stdout.splitlines():
        if l.startswith("ERROR"):
            print("    " + l)
print("scope history (repair 9):", "all cases passed" if ok else "FAILED")
sys.exit(0 if ok else 1)
