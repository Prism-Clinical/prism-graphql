#!/usr/bin/env python3
"""K1a method repair: source-based semantic verification of the r3 neutral fixture.

  python3 -I semantic-controls.py [CHECKER]

The generic checker establishes structure, not meaning. This script holds the
meaning of each neutral source line (artifacts/K1a/r3-expectations.md §3.1),
written from the source wording, and compares the records with it through the
independent oracle in logic_oracle.py. That covers, per reading:
- requirement existence (present, absent, unconditional);
- truth-table equivalence of the actual expression (connective, grouping,
  negation scope);
- condition roles;
- modality and cue.

Since r3 repair round 2 (r3 review F3) the actual logic is parsed, never
rebuilt from roles.

The script has three parts:
1. An oracle self-test: the ten contrast pairs of the round-2 prompt, each
   with a distinguishing assignment or state; truth values written by hand;
   positive controls for formatting and equivalent expressions; and
   malformed expressions.
2. The unmodified fixture, which must pass both the checker and the semantic
   comparison.
3. Mutations. Each must be detected by the semantic comparison, with a
   problem naming the mutated record. The checker result is reported per
   mutation, so the table shows which layer detects what.

A checker run that crashes, or whose exit status, summary and diagnostics
disagree, fails the script. The checker module is used only to build the
fixture and run its command line; it is never the oracle. Standard library
only; no assert statements.
"""
import importlib.util
import json
import re
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHECKER = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else HERE.parent / "K1" / "check-records.py"
PR, CA, EX = "required-prerequisites", "conjunctions-alternatives", "exclusions-contraindications"


def _load(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


O = _load(HERE / "logic_oracle.py", "logic_oracle")
A, U = O.ABSENT, O.UNCONDITIONAL
CONCEPT = {"X present": "X", "Y": "Y", "Z": "Z", "W": "W", "group G": "G"}
PRE, IND, EXC = "prerequisite", "indication", "exclusion"

# From the source line: (excerpt, modality, cue, roles by concept, readings in order).
P_ = lambda **kw: kw
EXPECT = {
    "NEU-R001": ("Perform A only if X is present.", "instructed", None, P_(X=PRE), ["X"]),
    "NEU-R002": ("If X is present, perform A.", "instructed", None, P_(X=IND), ["X"]),
    "NEU-R003": ("A is permitted if X is present.", "permitted", "permitted", P_(X=IND), ["X"]),
    "NEU-R004": ("Perform A only if X is absent.", "instructed", None, P_(X=PRE), ["not X"]),
    "NEU-R005": ("If X is absent, perform A.", "instructed", None, P_(X=EXC), ["not X"]),
    "NEU-R006": ("A is permitted if X is absent.", "permitted", "permitted", P_(X=EXC), ["not X"]),
    "NEU-R007": ("Do not perform A if X is present.", "prohibited", "Do not", P_(X=EXC), ["X"]),
    "NEU-R008": ("Avoid A when X is present.", "discouraged", "Avoid", P_(X=EXC), ["X"]),
    "NEU-R009": ("If Y, perform A only if X.", "instructed", None, P_(Y=IND, X=PRE), ["Y and X"]),
    "NEU-R010": ("If Y, perform A only if no X.", "instructed", None, P_(Y=IND, X=PRE), ["Y and not X"]),
    "NEU-R011": ("If Y or Z, perform A only if X.", "instructed", None, P_(Y=IND, Z=IND, X=PRE), ["(Y or Z) and X"]),
    "NEU-R012": ("Perform A only if both X and Y.", "instructed", None, P_(X=PRE, Y=PRE), ["X and Y"]),
    "NEU-R013": ("Perform A only if either X or Y.", "instructed", None, P_(X=PRE, Y=PRE), ["X or Y"]),
    "NEU-R014": ("A is acceptable only if no X.", "permitted", "acceptable", P_(X=PRE), ["not X"]),
    "NEU-R015": ("Perform A only if X, unless W.", "instructed", None, P_(X=PRE, W=EXC), ["X and not W"]),
    "NEU-R016": ("Avoid A and B (use only if no X).", "discouraged", "Avoid", P_(G=IND), ["G"]),
    "NEU-R017": ("Avoid A and B (use only if no X).", "discouraged", "Avoid", P_(G=IND), ["G"]),
    "NEU-R018": ("Avoid A and B (use only if no X).", "instructed", None, P_(G=IND, X=PRE), ["G and not X"]),
    "NEU-R019": ("Avoid A and B (use only if no X).", "instructed", None, P_(G=IND, X=PRE), ["G and not X", A]),
    "NEU-R020": ("Give drug P", "instructed", None, {}, [U]),
    "NEU-R021": ("drug Q", "instructed", None, {}, [U]),
    "NEU-R022": ("(record the dose and the time)", "instructed", None, {}, [U]),
    "NEU-R023": ("(record the dose and the time)", "instructed", None, {}, [U]),
    "NEU-R024": ("(record the dose and the time)", "instructed", None, {}, [U, A]),
    "NEU-R025": ("(record the dose and the time)", "instructed", None, {}, [U, A]),
    "NEU-R026": ("Perform A and B only if X.", "instructed", None, P_(X=PRE), ["X", U]),
    "NEU-R027": ("Perform A and B only if X.", "instructed", None, P_(X=PRE), ["X"]),
}


def expected_reading(x):
    return x if x in (A, U) else O.parse(x)


def assertions(doc):
    """Semantic violations of `doc` against EXPECT, each starting with the record id."""
    bad, seen = [], set()
    for r in doc["requirements"]:
        rid = r.get("id")
        if rid not in EXPECT:
            bad.append(f"{rid}: no source statement supports this requirement (invented content)")
            continue
        seen.add(rid)
        line, mod, cue, roles, readings = EXPECT[rid]
        ex = r.get("source", {}).get("excerpt", "")
        if line not in ex and ex not in line:
            bad.append(f"{rid}: excerpt does not match the source statement")
        if r.get("modality") != mod or r.get("modalityCue") != cue:
            bad.append(f"{rid}: modality {r.get('modality')}/{r.get('modalityCue')!r}, source gives {mod}/{cue!r}")
        try:
            got, got_roles = O.record_meaning(r, CONCEPT)
        except O.OracleError as e:
            bad.append(f"{rid}: cannot be read: {e}")
            continue
        if set(got_roles) != set(roles):
            bad.append(f"{rid}: conditions {sorted(got_roles)}, source gives {sorted(roles)}")
        for c in sorted(set(got_roles) & set(roles)):
            if got_roles[c] != roles[c]:
                bad.append(f"{rid}: {c} role {got_roles[c]}, source gives {roles[c]}")
        if len(got) != len(readings):
            bad.append(f"{rid}: {len(got)} reading(s), source gives {len(readings)}")
            continue
        for k, (want, have) in enumerate(zip(readings, got)):
            diff = O.same_reading(expected_reading(want), have)
            if diff:
                bad.append(f"{rid}: reading {k + 1}: {diff}")
    for rid in sorted(set(EXPECT) - seen):
        bad.append(f"{rid}: source requirement not recorded")
    return bad


# ---------------------------------------------------------------- oracle self-test

def classify_all(readings, roles, names):
    """{state: tuple of classifications per reading} for every assignment of names."""
    trees = [expected_reading(x) for x in readings]
    return {tuple(sorted(env.items())): tuple(O.classify(t, roles, env) for t in trees)
            for env in O.assignments(names)}


def oracle_selftest():
    rows, ok = [], True

    def pair(n, label, a, b):
        nonlocal ok
        if isinstance(a, str):
            env = O.distinguishing(O.parse(a), O.parse(b))
            how = f"truth table: {env}" if env else None
        else:
            (ra, rolesa), (rb, rolesb) = a, b
            names = set(rolesa) | set(rolesb) | {"X"}
            ca, cb = classify_all(ra, rolesa, names), classify_all(rb, rolesb, names)
            st = next((s for s in ca if ca[s] != cb[s]), None)
            how = f"state {dict(st)}: {ca[st]} vs {cb[st]}" if st else None
        ok &= how is not None
        rows.append((f"pair {n}: {label}", "distinguished" if how else "NOT DISTINGUISHED", how or ""))

    pair(1, "X and Y vs X or Y", "X and Y", "X or Y")
    pair(2, "Y and not X vs Y or not X", "Y and not X", "Y or not X")
    pair(3, "(Y or Z) and X vs Y or (Z and X)", "(Y or Z) and X", "Y or (Z and X)")
    pair(4, "(Y or Z) and not X vs Y or (Z and not X)", "(Y or Z) and not X", "Y or (Z and not X)")
    pair(5, "not (X and Y) vs (not X) and Y", "not (X and Y)", "(not X) and Y")
    pair(6, "both prerequisites vs either prerequisite",
         (["X and Y"], {"X": PRE, "Y": PRE}), (["X or Y"], {"X": PRE, "Y": PRE}))
    pair(7, "trigger Y + prerequisite X vs roles reversed",
         (["Y and X"], {"Y": IND, "X": PRE}), (["Y and X"], {"Y": PRE, "X": IND}))
    pair(8, "negative prerequisite vs negative trigger",
         (["not X"], {"X": PRE}), (["not X"], {"X": EXC}))
    pair(9, "present in one reading, absent in the other vs present in both",
         (["X", A], {"X": PRE}), (["X", "X"], {"X": PRE}))
    pair("10a", "unconditional vs conditional", ([U], {}), (["X"], {"X": IND}))
    pair("10b", "unconditional vs absent", ([U], {}), ([A], {}))

    # absolute truth values written by hand, so a fault shared by both sides of a comparison
    # (for example lost grouping) cannot cancel out
    T_, F_ = True, False
    for expr, env, want in (
            ("(Y or Z) and X", {"Y": T_, "Z": F_, "X": T_}, True),
            ("(Y or Z) and X", {"Y": T_, "Z": T_, "X": F_}, False),
            ("Y or (Z and X)", {"Y": F_, "Z": T_, "X": F_}, False),
            ("Y or (Z and X)", {"Y": T_, "Z": F_, "X": F_}, True),
            ("(Y or Z) and not X", {"Y": F_, "Z": T_, "X": F_}, True),
            ("not (X and Y)", {"X": T_, "Y": F_}, True),
            ("(not X) and Y", {"X": T_, "Y": T_}, False),
            ("X or Y", {"X": F_, "Y": T_}, True),
            ("X and Y", {"X": F_, "Y": T_}, False),
            ("Y and not X", {"Y": T_, "X": T_}, False),
            ("not X", {"X": T_}, False)):
        got = O.evaluate(O.parse(expr), env)
        ok &= got == want
        rows.append((f"truth value: {expr} with {env}", "correct" if got == want else "WRONG", f"{got}, by hand {want}"))

    def same(label, a, b, ids=None):
        nonlocal ok
        ta = O.parse(a)
        tb = O.rename(O.parse(b), ids) if ids else O.parse(b)
        env = O.distinguishing(ta, tb)
        ok &= env is None
        rows.append((f"positive: {label}", "equivalent" if env is None else "WRONGLY DIFFERENT", ""))

    same("formatting: '(X)and  Y' vs 'Y and X'", "(X)and  Y", "Y and X")
    same("equivalence: 'not (X and Y)' vs 'not X or not Y'", "not (X and Y)", "not X or not Y")
    same("equivalence: 'not not X' vs 'X'", "not not X", "X")
    same("condition-id spelling: 'k7 and not k2' with k7=Y, k2=X vs 'Y and not X'",
         "Y and not X", "k7 and not k2", {"k7": "Y", "k2": "X"})
    for bad in ("X and", "(X", "X and Y or Z", "X + Y", "", 3, "X )"):
        try:
            O.parse(bad)
            ok = False
            rows.append((f"malformed {bad!r}", "WRONGLY ACCEPTED", ""))
        except O.OracleError as e:
            rows.append((f"malformed {bad!r}", "rejected", str(e)))
    return ok, rows


# ---------------------------------------------------------------- fixture and mutations

def checker_run(ck, root, doc):
    """'pass' | 'fail CODES' | 'INVALID ...' from one checker run, with consistency checks."""
    path = root / "doc3.json"
    path.write_text(json.dumps(doc))
    o = ck._run_cli(root, path)
    diags = re.findall(r"^(E-[A-Z-]+) \S", o.stdout, re.M)
    summ = re.findall(r"^RESULT: (pass|fail) \((\d+) problems\)$", o.stdout, re.M)
    if "Traceback" in o.stderr or len(summ) != 1:
        return f"INVALID (exit {o.returncode}, no single summary or traceback)"
    verdict, n = summ[0][0], int(summ[0][1])
    consistent = (n == len(diags)) and ((o.returncode, verdict) in ((0, "pass"), (1, "fail"))) \
        and ((verdict == "pass") == (n == 0))
    if not consistent:
        return f"INVALID (exit {o.returncode}, {verdict}, {n} reported, {len(diags)} listed)"
    return "pass" if verdict == "pass" else "fail " + ", ".join(sorted(set(diags)))


def mutations():
    R = "requirements"

    def r(n):
        return lambda d: d[R][n - 1]

    def invented(d):
        x = json.loads(json.dumps(d[R][26]))
        x.update(id="NEU-R028", statement="Perform C.", conditions=[], patterns=[])
        d[R].append(x)

    def fabricated(d):
        x = d[R][18]
        x["conditions"].append({"id": "c3", "text": "the parenthetical governs A", "role": "indication",
                                "scope": "unspecified", "temporal": False, "provenance": "explicit",
                                "source": {"lines": [19, 19], "excerpt": "(use only if no X)"}})
        x.pop("ambiguities")
        x.pop("readingDependentPatterns")
        x.update(logic="c1 and c3 and not c2", patterns=[CA, PR])

    def swap(d):
        a, b = d[R][11], d[R][12]
        a["logic"], b["logic"] = b["logic"], a["logic"]

    def reading(n, k, new):
        return lambda d: d[R][n - 1]["ambiguities"][0]["readings"].__setitem__(
            k, dict({"text": d[R][n - 1]["ambiguities"][0]["readings"][k]["text"]}, **new))

    return [
        ("22 prerequisite converted into a trigger (R001)", "NEU-R001",
         lambda d: [r(1)(d)["conditions"][0].update(role="indication"), r(1)(d).update(patterns=[])]),
        ("trigger converted into a prerequisite (R002)", "NEU-R002",
         lambda d: [r(2)(d)["conditions"][0].update(role="prerequisite"), r(2)(d).update(patterns=[PR])]),
        ("24 negated prerequisite collapsed into an exclusion (R004)", "NEU-R004",
         lambda d: [r(4)(d)["conditions"][0].update(role="exclusion"), r(4)(d).update(patterns=[EX])]),
        ("25 discouragement recorded as a prohibition (R008)", "NEU-R008", lambda d: r(8)(d).update(modality="prohibited")),
        ("30b prerequisite polarity lost (R004 logic removed)", "NEU-R004", lambda d: r(4)(d).pop("logic")),
        ("AND replaced by OR (R012)", "NEU-R012", lambda d: r(12)(d).update(logic="c1 or c2")),
        ("OR replaced by AND (R013)", "NEU-R013", lambda d: r(13)(d).update(logic="c1 and c2")),
        ("F3B logic of R012 and R013 swapped", "NEU-R012", swap),
        ("parentheses moved (R011 -> 'c1 or (c2 and c3)')", "NEU-R011",
         lambda d: r(11)(d).update(logic="c1 or (c2 and c3)")),
        ("connective inside parentheses changed (R011 -> '(c1 and c2) and c3')", "NEU-R011",
         lambda d: r(11)(d).update(logic="(c1 and c2) and c3")),
        ("negation moved to the other operand (R015 -> 'not c1 and c2')", "NEU-R015",
         lambda d: r(15)(d).update(logic="not c1 and c2")),
        ("negation removed (R010 -> 'c1 and c2')", "NEU-R010", lambda d: r(10)(d).update(logic="c1 and c2")),
        ("absent reading replaced by a present reading (R019 -> 'c1')", "NEU-R019", reading(19, 1, {"logic": "c1"})),
        ("unconditional reading replaced by an absent reading (R026)", "NEU-R026", reading(26, 1, {"absent": True})),
        ("permission introduced with logic unchanged (R018 permitted, cue 'use')", "NEU-R018",
         lambda d: r(18)(d).update(modality="permitted", modalityCue="use")),
        ("H requirement invented for a silent action", "NEU-R028", invented),
        ("F fabricated condition in place of an absent reading (R019)", "NEU-R019", fabricated),
        ("23 necessary condition as a permission cue (R001)", "NEU-R001",
         lambda d: r(1)(d).update(modality="permitted", modalityCue="only if")),
        ("30a exclusion polarity lost (R005 logic removed)", "NEU-R005", lambda d: r(5)(d).pop("logic")),
    ]


def main():
    ck = _load(CHECKER, "k1check")
    ok_all = True
    print(f"checker: {CHECKER}\n\n## Oracle self-test\n\n| Control | Result | Evidence |\n|---|---|---|")
    ok, rows = oracle_selftest()
    ok_all &= ok
    for name, res, ev in rows:
        print(f"| {name} | {res} | {ev} |")
    print("\n## Fixture and mutations\n\n| Case | Checker | Semantic verification |\n|---|---|---|")
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        sha = ck._demo_corpus(root)
        doc = ck._demo3_doc(sha)
        chk, bad = checker_run(ck, root, doc), assertions(doc)
        ok = chk == "pass" and not bad
        ok_all &= ok
        print(f"| positive control: unmodified fixture | {chk} | {'pass' if not bad else 'FAIL: ' + '; '.join(bad)} |")
        for name, rid, mut in mutations():
            doc = ck._demo3_doc(sha)
            mut(doc)
            chk, bad = checker_run(ck, root, doc), assertions(doc)
            right = [b for b in bad if b.startswith(rid + ":")]
            ok = bool(right) and not chk.startswith("INVALID")
            ok_all &= ok
            sem = f"detected: {right[0]}" if right else ("WRONG REASON: " + "; ".join(bad) if bad else "NOT DETECTED")
            print(f"| {name} | {chk} | {sem} |")
    print("\nRESULT:", "pass" if ok_all else "fail")
    return 0 if ok_all else 1


if __name__ == "__main__":
    sys.exit(main())
