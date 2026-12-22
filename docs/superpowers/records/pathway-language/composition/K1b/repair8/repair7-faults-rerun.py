"""PLAN repair 8: rerun the unchanged Repair 7 fault campaign (K1b/repair7/faults.py) against the repaired checker.
Repair 8 adds GRP_NUM = r"(?:0[1-9]|[1-9][0-9]+)", which repeats two of Repair 7's text anchors (F02, F03:
'(?:0[1-9]|'; F04, F06: '|[1-9][0-9]+)'), so the historical harness stops with "target occurs 2 times" before
running anything. This wrapper executes the historical harness source unchanged, except that each anchor which no
longer occurs exactly once is qualified with the XD_ID line's own context ('XD-7([a-e])-' before or '")' after),
applied identically to the replacement text. Every fault, mutation and intended control is otherwise the same.
usage: python3 -I repair7-faults-rerun.py docs/superpowers/records/pathway-language"""
import os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, "..", "repair7", "faults.py"), encoding="utf-8").read()
chk = open(os.path.join(HERE, "..", "check-batches.py"), encoding="utf-8").read()
head, tail = src.split("BAD = (", 1)
ns = {"__name__": "r7"}
exec(head, ns)
fixed = []
for name, subs, control in ns["FAULTS"]:
    out = []
    for old, new in subs:
        if chk.count(old) != 1:
            if old.startswith("(?:"):
                old, new = "XD-7([a-e])-" + old, "XD-7([a-e])-" + new
            elif old.startswith("|"):
                old, new = old + '")', new + '")'
            assert chk.count(old) == 1, (name, old)
            print(f"anchor qualified: {name}: {old!r}")
        out.append((old, new))
    fixed.append((name, out, control))
ns["FAULTS"] = fixed
exec("BAD = (" + tail.replace("faults (repair 7)", "faults (repair 7, rerun by repair 8)"), ns)
