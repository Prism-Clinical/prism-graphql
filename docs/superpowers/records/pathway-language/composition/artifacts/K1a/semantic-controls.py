#!/usr/bin/env python3
"""K1a method repair: source-based semantic assertions for the r3 neutral fixture.

  python3 -I semantic-controls.py [CHECKER]

The generic checker establishes structure, not meaning. This script holds the
meaning of each neutral source line (artifacts/K1a/r3-expectations.md §3.1),
written from the source wording before the checker was amended. It checks
records against it with its own logic parser, not the checker's.

For each mutation it reports whether the locked checker detects it, and
whether these assertions do. The unmodified fixture must pass both.
Standard library only.
"""
import importlib.util
import json
import re
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHECKER = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else HERE.parent / "K1" / "check-records.py"
PR, CA, EX, MI = "required-prerequisites", "conjunctions-alternatives", "exclusions-contraindications", \
    "multiple-indications"

# Expected meaning per record, from the source line.
# conds: condition text -> (role, negated). exists: per reading, "present"/"absent"; "always" = no reading split.
EXPECT = {
    "NEU-R001": ("Perform A only if X is present.", "instructed", None, {"X present": ("prerequisite", False)}, "always"),
    "NEU-R002": ("If X is present, perform A.", "instructed", None, {"X present": ("indication", False)}, "always"),
    "NEU-R003": ("A is permitted if X is present.", "permitted", "permitted", {"X present": ("indication", False)}, "always"),
    "NEU-R004": ("Perform A only if X is absent.", "instructed", None, {"X present": ("prerequisite", True)}, "always"),
    "NEU-R005": ("If X is absent, perform A.", "instructed", None, {"X present": ("exclusion", True)}, "always"),
    "NEU-R006": ("A is permitted if X is absent.", "permitted", "permitted", {"X present": ("exclusion", True)}, "always"),
    "NEU-R007": ("Do not perform A if X is present.", "prohibited", "Do not", {"X present": ("exclusion", False)}, "always"),
    "NEU-R008": ("Avoid A when X is present.", "discouraged", "Avoid", {"X present": ("exclusion", False)}, "always"),
    "NEU-R009": ("If Y, perform A only if X.", "instructed", None,
                 {"Y": ("indication", False), "X present": ("prerequisite", False)}, "always"),
    "NEU-R010": ("If Y, perform A only if no X.", "instructed", None,
                 {"Y": ("indication", False), "X present": ("prerequisite", True)}, "always"),
    "NEU-R011": ("If Y or Z, perform A only if X.", "instructed", None,
                 {"Y": ("indication", False), "Z": ("indication", False), "X present": ("prerequisite", False)}, "always"),
    "NEU-R012": ("Perform A only if both X and Y.", "instructed", None,
                 {"X present": ("prerequisite", False), "Y": ("prerequisite", False)}, "always"),
    "NEU-R013": ("Perform A only if either X or Y.", "instructed", None,
                 {"X present": ("prerequisite", False), "Y": ("prerequisite", False)}, "always"),
    "NEU-R014": ("A is acceptable only if no X.", "permitted", "acceptable", {"X present": ("prerequisite", True)}, "always"),
    "NEU-R015": ("Perform A only if X, unless W.", "instructed", None,
                 {"X present": ("prerequisite", False), "W": ("exclusion", True)}, "always"),
    "NEU-R016": ("Avoid A and B (use only if no X).", "discouraged", "Avoid", {"group G": ("indication", False)}, "always"),
    "NEU-R017": ("Avoid A and B (use only if no X).", "discouraged", "Avoid", {"group G": ("indication", False)}, "always"),
    "NEU-R018": ("Avoid A and B (use only if no X).", "instructed", None,
                 {"group G": ("indication", False), "X present": ("prerequisite", True)}, "always"),
    "NEU-R019": ("Avoid A and B (use only if no X).", "instructed", None,
                 {"group G": ("indication", False), "X present": ("prerequisite", True)}, ["present", "absent"]),
    "NEU-R020": ("Give drug P", "instructed", None, {}, "always"),
    "NEU-R021": ("drug Q", "instructed", None, {}, "always"),
    "NEU-R022": ("(record the dose and the time)", "instructed", None, {}, "always"),
    "NEU-R023": ("(record the dose and the time)", "instructed", None, {}, "always"),
    "NEU-R024": ("(record the dose and the time)", "instructed", None, {}, ["present", "absent"]),
    "NEU-R025": ("(record the dose and the time)", "instructed", None, {}, ["present", "absent"]),
    "NEU-R026": ("Perform A and B only if X.", "instructed", None, {"X present": ("prerequisite", False)},
                 ["present", "present"]),
    "NEU-R027": ("Perform A and B only if X.", "instructed", None, {"X present": ("prerequisite", False)}, "always"),
}


def polarity(expr):
    """Own parser: condition id -> negated (odd number of enclosing `not`)."""
    toks = re.findall(r"\(|\)|[A-Za-z0-9_]+", expr)
    out, stack, neg = {}, [], False
    pending = []
    for t in toks:
        if t == "not":
            pending.append(True)
        elif t == "(":
            stack.append((neg, pending))
            neg = neg ^ (len(pending) % 2 == 1)
            pending = []
        elif t == ")":
            neg, pending = stack.pop()
            pending = []
        elif t in ("and", "or"):
            pending = []
        else:
            out[t] = neg ^ (len(pending) % 2 == 1)
            pending = []
    return out


def assertions(doc):
    """Return the list of semantic violations of `doc` against EXPECT."""
    bad = []
    seen = set()
    for r in doc["requirements"]:
        rid = r["id"]
        if rid not in EXPECT:
            bad.append(f"{rid}: no source statement supports this requirement (H: invented content)")
            continue
        seen.add(rid)
        line, mod, cue, conds, exists = EXPECT[rid]
        if line not in r["source"]["excerpt"] and r["source"]["excerpt"] not in line:
            bad.append(f"{rid}: excerpt does not match the source statement")
        if r["modality"] != mod or r["modalityCue"] != cue:
            bad.append(f"{rid}: modality {r['modality']}/{r['modalityCue']!r}, source gives {mod}/{cue!r}")
        amb = [a for a in r.get("ambiguities", []) if any(k in x for x in a["readings"]
                                                         for k in ("logic", "absent", "unconditional"))]
        reads = amb[0]["readings"] if amb else [{"logic": r.get("logic")}]
        got_exists = ["absent" if x.get("absent") is True else "present" for x in reads]
        want = ["present"] * len(got_exists) if exists == "always" else exists
        if got_exists[:len(want)] != want:
            bad.append(f"{rid}: existence per reading {got_exists}, source gives {want}")
        byid = {c["id"]: c for c in r["conditions"]}
        if {c["text"] for c in r["conditions"]} != set(conds):
            bad.append(f"{rid}: conditions {sorted(c['text'] for c in r['conditions'])}, source gives {sorted(conds)}")
        for x in reads:
            if x.get("absent") is True:
                continue
            lg = x.get("logic")
            pol = polarity(lg) if lg else ({c: False for c in byid} if not x.get("unconditional") else {})
            for cid, neg in pol.items():
                c = byid.get(cid)
                if c is None or c["text"] not in conds:
                    continue
                role, wneg = conds[c["text"]]
                if c["role"] != role:
                    bad.append(f"{rid}: '{c['text']}' role {c['role']}, source gives {role}")
                if neg != wneg:
                    bad.append(f"{rid}: '{c['text']}' {'negated' if neg else 'positive'}, source gives "
                               f"{'negated' if wneg else 'positive'}")
    for rid in sorted(set(EXPECT) - seen):
        bad.append(f"{rid}: source requirement not recorded")
    return bad


def load_checker():
    spec = importlib.util.spec_from_file_location("k1check", CHECKER)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def main():
    ck = load_checker()
    R = "requirements"

    def p(i):
        return lambda d: d[R][i]

    def invented(d):
        r = json.loads(json.dumps(d[R][26]))
        r.update(id="NEU-R028", statement="Perform C.", conditions=[], patterns=[])
        d[R].append(r)

    def fabricated(d):
        r = d[R][18]
        r["conditions"].append({"id": "c3", "text": "the parenthetical governs A", "role": "indication",
                                "scope": "unspecified", "temporal": False, "provenance": "explicit",
                                "source": {"lines": [19, 19], "excerpt": "(use only if no X)"}})
        r.pop("ambiguities")
        r.pop("readingDependentPatterns")
        r.update(logic="c1 and c3 and not c2", patterns=[CA, PR])

    cases = [
        ("positive control: unmodified fixture", lambda d: None),
        ("22 necessary condition recorded as a trigger", lambda d: [p(0)(d)["conditions"][0].update(role="indication"),
                                                                    p(0)(d).update(patterns=[])]),
        ("24 negated prerequisite collapsed into an exclusion",
         lambda d: [p(3)(d)["conditions"][0].update(role="exclusion"), p(3)(d).update(patterns=[EX])]),
        ("25 discouragement recorded as a prohibition", lambda d: p(7)(d).update(modality="prohibited")),
        ("30b prerequisite polarity lost, text unchanged", lambda d: p(3)(d).pop("logic")),
        ("H requirement invented for a silent action", invented),
        ("F fabricated condition in place of an absent reading", fabricated),
        ("23 necessary condition as a permission cue", lambda d: p(0)(d).update(modality="permitted", modalityCue="only if")),
        ("30a exclusion polarity lost (instructed)", lambda d: p(4)(d).pop("logic")),
    ]
    print(f"checker: {CHECKER}")
    print("| Case | Checker | Semantic assertions |\n|---|---|---|")
    ok_all = True
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        for name, mut in cases:
            sha = ck._demo_corpus(root)
            doc = ck._demo3_doc(sha)
            mut(doc)
            path = root / "doc3.json"
            path.write_text(json.dumps(doc))
            o = ck._run_cli(root, path)
            codes = sorted({c for c, _ in ck._parse(o.stdout)})
            chk = "pass" if o.returncode == 0 else "fail " + ", ".join(codes)
            bad = assertions(doc)
            sem = "pass" if not bad else "detected: " + "; ".join(bad[:2])
            positive = name.startswith("positive")
            ok = (o.returncode == 0 and not bad) if positive else bool(bad)
            ok_all &= ok and "Traceback" not in o.stderr
            print(f"| {name} | {chk} | {sem} |")
    print("RESULT:", "pass" if ok_all else "fail")
    return 0 if ok_all else 1


if __name__ == "__main__":
    sys.exit(main())
