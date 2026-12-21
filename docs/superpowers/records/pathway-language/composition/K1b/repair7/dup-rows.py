"""Reviewer control (K1b.7b review F1), PLAN repair 7 X1: in a scratch copy, duplicate the first inherited row of the
K1b.7b ledger n times as XD-7b-01..n. usage: python3 -I dup-rows.py <copy>/…/artifacts/K1b/K1b.7b.md 197"""
import sys
p, n = sys.argv[1], int(sys.argv[2])
L = open(p, encoding="utf-8").read().split("\n")
idx = [i for i, l in enumerate(L) if l.startswith("| XD-7a-")]
first = L[idx[0]]
assert first.startswith("| XD-7a-01 |"), first[:20]
new = [first.replace("XD-7a-01", f"XD-7b-{k:02d}").replace("K1b.7a", "K1b.7b").replace("| 223 |", "| 383 |")
       .replace("HDP-R132", "—") for k in range(1, n + 1)]
L[idx[-1] + 1:idx[-1] + 1] = new
open(p, "w", encoding="utf-8").write("\n".join(L))
