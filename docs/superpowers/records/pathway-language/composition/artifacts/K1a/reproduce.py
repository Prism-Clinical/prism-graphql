#!/usr/bin/env python3
"""K1a method repair (2026-12-17): reproduce the two limitations confirmed in
the K1b.3 blocker review, against the records checker given on the command line
(default: the checker beside this pack). Standard library only.

  python3 -I reproduce.py [CHECKER]

F1  A requirement that exists under one structural reading only cannot be
    recorded: (a) every allowed reading logic is satisfiable (enumeration
    under a stated convention; the general argument is an induction, see the
    K1a artifact); (b) checker controls on a temporary copy of the UTI records.
F2  Necessary versus sufficient conditions: eight neutral statements encoded
    under PROTOCOL r2 rules, compared by their structured fields only.

Every document built here declares `k1-records/2`, so the output is the same
before and after the r3 amendment (r2 documents are validated by r2 rules).
"""
import copy
import itertools
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
PACK = HERE.parents[0]
CHECKER = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else PACK / "K1" / "check-records.py"
UTI = PACK / "K1" / "records" / "UTI_Pregnancy_Care_Pathway.json"


def ev(expr, env):
    return eval(re.sub(r"\bc(\d+)\b", lambda m: f"env['c{m.group(1)}']", expr), {"env": env})


def enumeration():
    """Convention (same as the blocker review's): binary trees whose leaves are
    an ordered sequence of k distinct variables drawn from c1..c4, each leaf
    possibly negated (negation pushed to the leaves), each internal node `and`
    or `or`. Each tree is evaluated on all 16 assignments."""
    def shapes(leaves):
        if len(leaves) == 1:
            yield leaves[0]
            return
        for i in range(1, len(leaves)):
            for left in shapes(leaves[:i]):
                for right in shapes(leaves[i:]):
                    for op in ("and", "or"):
                        yield f"({left} {op} {right})"
    totals, sat_fail, falsify_fail = {}, 0, 0
    names = ["c1", "c2", "c3", "c4"]
    envs = [dict(zip(names, bits)) for bits in itertools.product([False, True], repeat=4)]
    for k in range(1, 5):
        n = 0
        for seq in itertools.permutations(names, k):
            for signs in itertools.product(["", "not "], repeat=k):
                for f in shapes([s + v for s, v in zip(signs, seq)]):
                    n += 1
                    vals = [ev(f, e) for e in envs]
                    sat_fail += not any(vals)
                    falsify_fail += all(vals)
        totals[k] = n
    return totals, sat_fail, falsify_fail


def run_checker(doc, tmp):
    p = Path(tmp) / "copy.json"
    p.write_text(json.dumps(doc, ensure_ascii=False))
    o = subprocess.run([sys.executable, "-I", str(CHECKER), str(p)], capture_output=True, text=True)
    return o.returncode, sorted(set(re.findall(r"^(E-[A-Z-]+) ", o.stdout, re.M)))


def f1_controls():
    base = json.loads(UTI.read_text("utf-8"))
    rows = []

    def r135(d):
        return next(r for r in d["requirements"] if r["id"] == "UTI-R135")

    def mut(name, fn, meaning):
        d = copy.deepcopy(base)
        fn(d)
        with tempfile.TemporaryDirectory() as tmp:
            code, codes = run_checker(d, tmp)
        rows.append((name, code, codes, meaning))

    mut("unmodified copy (control)", lambda d: None, "R135 narrow reading `c1`: asserts a TMP-SMX requirement")
    mut("narrow reading without logic", lambda d: r135(d)["ambiguities"][0]["readings"][1].pop("logic"),
        "rejected: every structural reading must carry logic")
    mut("narrow reading `c1 and not c1`",
        lambda d: r135(d)["ambiguities"][0]["readings"][1].update(logic="c1 and not c1"),
        "rejected: a condition at most once per logic")
    mut("relabelled instructed, cue null",
        lambda d: r135(d).update(modality="instructed", modalityCue=None),
        "accepted, but still asserts a TMP-SMX instruction under the narrow reading")

    def drop(d):
        d["requirements"] = [r for r in d["requirements"] if r["id"] != "UTI-R135"]
    mut("R135 deleted", drop, "accepted, but the broad reading's TMP-SMX restriction is lost")
    return rows


# --- F2: eight neutral statements under r2 rules -------------------------------------------
# Each entry: statement, then the r2 encoding a careful analyst must produce:
# (modality, cue, [(role, negated)], derived patterns). r2 §6.1: "When the source
# says 'no X', record `not X` with X as an exclusion"; "only if" X -> prerequisite;
# §4: imperative -> instructed; "permitted"/"acceptable" -> permitted.
F2 = [
    (1, "Perform A only if X is present.", ("instructed", None, [("prerequisite", False)], ["required-prerequisites"])),
    (2, "If X is present, perform A.", ("instructed", None, [("indication", False)], [])),
    (3, "A is permitted if X is present.", ("permitted", "permitted", [("indication", False)], [])),
    (4, "Perform A only if X is absent.", ("instructed", None, [("exclusion", True)], ["exclusions-contraindications"])),
    (5, "If X is absent, perform A.", ("instructed", None, [("exclusion", True)], ["exclusions-contraindications"])),
    (6, "A is permitted if X is absent.", ("permitted", "permitted", [("exclusion", True)], ["exclusions-contraindications"])),
    (7, "Do not perform A if X is present.", ("prohibited", "Do not", [("exclusion", False)], ["exclusions-contraindications"])),
    (8, "(the source states no requirement concerning A)", None),
    ("E", "A is acceptable only if no X.", ("permitted", "acceptable", [("exclusion", True)], ["exclusions-contraindications"])),
]


def signature(enc):
    """Everything the structured record says, apart from wording and citations."""
    if enc is None:
        return None
    modality, cue, conds, pats = enc
    return (modality, cue is not None, tuple(conds), tuple(pats))


def uti_rows():
    d = json.loads(UTI.read_text("utf-8"))
    by = {r["id"]: r for r in d["requirements"]}
    out = []
    for rid in ("UTI-R038", "UTI-R043", "UTI-R044", "UTI-R069", "UTI-R135", "UTI-R136"):
        r = by[rid]
        lg = r.get("logic") or " | ".join(x["logic"] for a in r.get("ambiguities", []) for x in a["readings"]
                                          if x.get("logic"))
        roles = ", ".join(f"{c['id']} {c['role']}" for c in r["conditions"])
        out.append((rid, r["modality"], r["modalityCue"], r["source"]["excerpt"], roles, lg))
    return out


def main():
    print(f"checker: {CHECKER}")
    totals, s, f = enumeration()
    print("\n## F1(a) enumeration (convention: ordered distinct leaves from c1..c4, leaf negation, and/or nodes)")
    print("leaves -> trees:", totals, "total", sum(totals.values()))
    print(f"unsatisfiable: {s}; tautologies: {f}")
    print("\n## F1(b) checker on temporary copies of the UTI records")
    print("| Candidate | Exit | Codes | Meaning |\n|---|---|---|---|")
    for name, code, codes, meaning in f1_controls():
        print(f"| {name} | {code} | {', '.join(codes) or 'pass'} | {meaning} |")
    print("\n## F2 neutral statements encoded under r2 (structured fields only)")
    print("| # | Statement | Modality | Cue? | Conditions (role, negated) | Patterns |\n|---|---|---|---|---|---|")
    for n, text, enc in F2:
        if enc is None:
            print(f"| {n} | {text} | — | — | no record | — |")
        else:
            m, cue, conds, pats = enc
            print(f"| {n} | {text} | {m} | {cue or '—'} | {conds} | {', '.join(pats) or '—'} |")
    sig = {}
    for n, _, enc in F2:
        sig.setdefault(signature(enc), []).append(n)
    print("\nStatements with identical structured encodings (collapsed):",
          [v for v in sig.values() if len(v) > 1])
    print("\n## UTI records using 'only if' wording (current, r2)")
    print("| Record | Modality | Cue | Excerpt | Conditions | Logic |\n|---|---|---|---|---|---|")
    for row in uti_rows():
        print("| " + " | ".join(str(x) for x in row) + " |")
    return 0


if __name__ == "__main__":
    sys.exit(main())
