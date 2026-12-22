"""PLAN repair 9: rerun the unchanged Repair 8 fault campaign (K1b/repair8/faults.py) against the repaired checker.
Repair 9 (F1) makes id_block require the same prefix pattern at both block ends, so the parser now reads
  (?:{prefix})-R({REC_NUM})\\s*[–-]\\s*(?:{prefix})-R({REC_NUM})
instead of [A-Z0-9]+ before each end. Repair 8's F01 and F19 anchor on the old text of the second end
('[A-Z0-9]+-R({REC_NUM})'), which no longer occurs, so the historical harness stops ("target occurs 0 times")
before running anything. This wrapper executes the historical harness source unchanged, except that an anchor
which no longer occurs exactly once has '[A-Z0-9]+-R' replaced by '(?:{prefix})-R', identically in its replacement
text. Every fault, mutation intent and intended control is otherwise the same.
usage: python3 -I repair8-faults-rerun.py docs/superpowers/records/pathway-language"""
import os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, "..", "repair8", "faults.py"), encoding="utf-8").read()
chk = open(os.path.join(HERE, "..", "check-batches.py"), encoding="utf-8").read()
head, tail = src.split("BAD = (", 1)
ns = {"__name__": "r8"}
exec(head, ns)
fixed = []
for name, subs, control in ns["FAULTS"]:
    out = []
    for old, new in subs:
        if chk.count(old) != 1:
            old, new = old.replace("[A-Z0-9]+-R", "(?:{prefix})-R"), new.replace("[A-Z0-9]+-R", "(?:{prefix})-R")
            assert chk.count(old) == 1, (name, old)
            print(f"anchor adapted: {name}: {old!r}")
        out.append((old, new))
    fixed.append((name, out, control))
ns["FAULTS"] = fixed
exec("BAD = (" + tail.replace("faults (repair 8)", "faults (repair 8, rerun by repair 9)"), ns)
