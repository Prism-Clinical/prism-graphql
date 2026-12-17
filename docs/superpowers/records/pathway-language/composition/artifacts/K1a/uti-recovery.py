#!/usr/bin/env python3
"""K1a method repair: demonstrate that r3 can represent UTI lines 508-511.

  python3 -I uti-recovery.py [CHECKER]

The demonstration runs on a temporary copy of the submitted UTI records, which
are not modified. The copy declares `k1-records/3`, and only R135 and R136 are
rewritten (artifacts/K1a/r3-expectations.md §5). K1b.3 is not resumed.

Since r3 repair round 2 (r3 review F3), R133-R136 are read through the
independent oracle (logic_oracle.py) from their actual structured fields:
- existence per reading, modality, roles;
- the parsed expression, never rebuilt from roles, compared by truth table;
- invariant and reading-dependent patterns, relations.

They are then classified in every state of trimester x alternatives under both
interpretations. Expected values come from the source wording (EXPECT and
MATRIX below), not from the records. Mutated copies (AND/OR on R135 and on
R136, the narrow reading made present, a prerequisite made an exclusion, a
permission introduced) must each fail for a reason naming the mutated record.
No eval, no assert statements. Standard library only.
"""
import copy
import importlib.util
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHECKER = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else HERE.parent / "K1" / "check-records.py"
UTI = HERE.parent / "K1" / "records" / "UTI_Pregnancy_Care_Pathway.json"
PR, CA, TC, EX = "required-prerequisites", "conjunctions-alternatives", "temporal-conditions", \
    "exclusions-contraindications"

spec = importlib.util.spec_from_file_location("logic_oracle", HERE / "logic_oracle.py")
O = importlib.util.module_from_spec(spec)
spec.loader.exec_module(O)
A = O.ABSENT
CONCEPT = {"first trimester": "T", "alternatives available": "ALT"}
IND, PRE = "indication", "prerequisite"

# From the source wording of lines 508-511 (r3-expectations §5).
# Each entry: (modality, cue, roles, readings, certain patterns, reading-dependent patterns)
EXPECT = {
    "UTI-R133": ("discouraged", "Avoid", {"T": IND}, ["T"], {TC}, set()),
    "UTI-R134": ("discouraged", "Avoid", {"T": IND}, ["T"], {TC}, set()),
    "UTI-R135": ("instructed", None, {"T": IND, "ALT": PRE}, ["T and not ALT", A], set(), {CA, PR, TC}),
    "UTI-R136": ("instructed", None, {"T": IND, "ALT": PRE}, ["T and not ALT"], {CA, PR, TC}, set()),
}
WORD = {"unmet": "restriction present, prerequisite unmet", "met": "restriction present, prerequisite met",
        "absent": "no use requirement from this clause", "out-of-scope": "present, outside its scope",
        "applies": "applies"}
# (interpretation, first trimester, alternatives available) -> (R133, R134, R135, R136), from the source.
MATRIX = {}
for interp in ("both agents", "nitrofurantoin only"):
    for alt in (True, False):
        nec = "met" if not alt else "unmet"
        MATRIX[(interp, True, alt)] = ("applies", "applies",
                                       nec if interp == "both agents" else "absent", nec)
        MATRIX[(interp, False, alt)] = ("out-of-scope", "out-of-scope",
                                        "out-of-scope" if interp == "both agents" else "absent", "out-of-scope")


def migrate(doc):
    d = copy.deepcopy(doc)
    d["schema"] = "k1-records/3"
    d["protocol"] = "PROTOCOL.md r3 (K1a recovery demonstration; not a K1b.3 submission)"
    by = {r["id"]: r for r in d["requirements"]}
    for rid in ("UTI-R135", "UTI-R136"):
        r = by[rid]
        r["modality"], r["modalityCue"] = "instructed", None
        c2 = next(c for c in r["conditions"] if c["id"] == "c2")
        c2["role"] = "prerequisite"  # "(use only if no alternatives)": absence necessary, not sufficient
    r = by["UTI-R135"]
    r["statement"] = ("First trimester: use of TMP-SMX only if no alternatives, if '(use only if no "
                      "alternatives)' governs TMP-SMX ('Avoid when possible: TMP-SMX, Nitrofurantoin "
                      "(use only if no alternatives)').")
    r["ambiguities"][0]["readings"] = [
        {"text": "the parenthetical covers TMP-SMX and nitrofurantoin", "logic": "c1 and not c2"},
        {"text": "the parenthetical covers nitrofurantoin only", "absent": True}]
    r["patterns"], r["readingDependentPatterns"], r["relations"] = [], [CA, PR, TC], []
    r = by["UTI-R136"]
    r["statement"] = ("First trimester: use nitrofurantoin only if no alternatives ('Avoid when possible: "
                      "TMP-SMX, Nitrofurantoin (use only if no alternatives)').")
    r["patterns"] = [CA, PR, TC]
    r.pop("readingDependentPatterns", None)
    return d


def verify(doc):
    """(problems, matrix rows). Each problem starts with the record id it concerns."""
    by = {r.get("id"): r for r in doc["requirements"]}
    bad, meaning = [], {}
    for rid, (mod, cue, roles, readings, pats, rdp) in EXPECT.items():
        r = by.get(rid)
        if r is None:
            bad.append(f"{rid}: missing")
            continue
        if r.get("modality") != mod or r.get("modalityCue") != cue:
            bad.append(f"{rid}: modality {r.get('modality')}/{r.get('modalityCue')!r}, source gives {mod}/{cue!r}")
        try:
            got, got_roles = O.record_meaning(r, CONCEPT)
        except O.OracleError as e:
            bad.append(f"{rid}: cannot be read: {e}")
            continue
        if got_roles != roles:
            bad.append(f"{rid}: roles {got_roles}, source gives {roles}")
        if len(got) != len(readings):
            bad.append(f"{rid}: {len(got)} reading(s), source gives {len(readings)}")
        else:
            for k, (want, have) in enumerate(zip(readings, got)):
                diff = O.same_reading(want if want == A else O.parse(want), have)
                if diff:
                    bad.append(f"{rid}: reading {k + 1}: {diff}")
        if set(r.get("patterns", [])) != pats or set(r.get("readingDependentPatterns", [])) != rdp:
            bad.append(f"{rid}: patterns {r.get('patterns')} / {r.get('readingDependentPatterns')}, "
                       f"source gives {sorted(pats)} / {sorted(rdp)}")
        meaning[rid] = (got, got_roles)
    if "UTI-R135" in by:
        if by["UTI-R135"].get("relations"):
            bad.append("UTI-R135: a record absent under a reading carries relations")
        if any(x.get("target") == "UTI-R135" for r in doc["requirements"] for x in r.get("relations", [])):
            bad.append("UTI-R135: targeted by a relation although absent under a reading")
    rows = []
    if len(meaning) < len(EXPECT):
        return bad, rows
    for (interp, t, alt), want in MATRIX.items():
        env = {"T": t, "ALT": alt}
        got = []
        for rid in ("UTI-R133", "UTI-R134", "UTI-R135", "UTI-R136"):
            readings, roles = meaning[rid]
            k = 1 if rid == "UTI-R135" and interp == "nitrofurantoin only" and len(readings) > 1 else 0
            got.append(O.classify(readings[k], roles, env) if k < len(readings) else "?")
        got = tuple(got)
        rows.append((interp, t, alt, got, want))
        for rid, g, w in zip(("UTI-R133", "UTI-R134", "UTI-R135", "UTI-R136"), got, want):
            if g != w:
                bad.append(f"{rid}: {interp}, trimester {t}, alternatives {alt}: {WORD.get(g, g)}, "
                           f"source gives {WORD[w]}")
    # distinctions the matrix carries, stated separately
    for rid in ("UTI-R133", "UTI-R134"):
        if "ALT" in set().union(*(O.variables(x) for x in meaning[rid][0] if not isinstance(x, str))):
            bad.append(f"{rid}: avoidance depends on the availability of alternatives")
    for rid in ("UTI-R135", "UTI-R136"):
        if by[rid].get("modality") == "permitted":
            bad.append(f"{rid}: a satisfied prerequisite is recorded as a permission")
    return bad, rows


def checker_run(doc):
    with tempfile.TemporaryDirectory() as tmp:
        p = Path(tmp) / "uti-r3.json"
        p.write_text(json.dumps(doc, ensure_ascii=False))
        o = subprocess.run([sys.executable, "-I", str(CHECKER), str(p)], capture_output=True, text=True)
    diags = re.findall(r"^(E-[A-Z-]+) \S", o.stdout, re.M)
    summ = re.findall(r"^RESULT: (pass|fail) \((\d+) problems\)$", o.stdout, re.M)
    if "Traceback" in o.stderr or len(summ) != 1 or int(summ[0][1]) != len(diags) \
            or (o.returncode, summ[0][0]) not in ((0, "pass"), (1, "fail")):
        return f"INVALID (exit {o.returncode})", o.stdout
    return ("pass" if o.returncode == 0 else "fail " + ", ".join(sorted(set(diags)))), o.stdout


def mutations():
    def rec(d, rid):
        return next(r for r in d["requirements"] if r["id"] == rid)

    return [
        ("R135 broad reading AND -> OR ('c1 or not c2')", "UTI-R135",
         lambda d: rec(d, "UTI-R135")["ambiguities"][0]["readings"][0].update(logic="c1 or not c2")),
        ("R136 AND -> OR ('c1 or not c2')", "UTI-R136", lambda d: rec(d, "UTI-R136").update(logic="c1 or not c2")),
        ("R135 narrow reading present instead of absent ('c1')", "UTI-R135",
         lambda d: rec(d, "UTI-R135")["ambiguities"][0]["readings"].__setitem__(
             1, {"text": "the parenthetical covers nitrofurantoin only", "logic": "c1"})),
        ("R135 prerequisite made an exclusion", "UTI-R135",
         lambda d: rec(d, "UTI-R135")["conditions"][1].update(role="exclusion")),
        ("R136 permission introduced with logic unchanged", "UTI-R136",
         lambda d: rec(d, "UTI-R136").update(modality="permitted", modalityCue="use")),
    ]


def main():
    ok = True
    doc = migrate(json.loads(UTI.read_text("utf-8")))
    chk, out = checker_run(doc)
    print(f"checker: {CHECKER}\nrevised checker on the r3 copy: {chk}")
    for line in out.splitlines():
        if line.startswith("  records absent"):
            print(line)
    bad, rows = verify(doc)
    ok &= chk == "pass" and not bad and len(rows) == len(MATRIX)
    print("\n| Interpretation | First trimester | Alternatives available | R133 avoid TMP-SMX | R134 avoid nitrofurantoin "
          "| R135 TMP-SMX use | R136 nitrofurantoin use | Matches source |\n|---|---|---|---|---|---|---|---|")
    for interp, t, alt, got, want in rows:
        print(f"| {interp} | {'yes' if t else 'no'} | {'yes' if alt else 'no'} | "
              + " | ".join(WORD.get(g, g) for g in got) + f" | {'yes' if got == want else 'NO'} |")
    print("\nunmodified copy:", "no problems" if not bad else "PROBLEMS: " + "; ".join(bad))
    print("\n| Mutation (temporary copy) | Checker | Semantic verification |\n|---|---|---|")
    for name, rid, mut in mutations():
        d = copy.deepcopy(doc)
        mut(d)
        chk, _ = checker_run(d)
        bad, _ = verify(d)
        right = [b for b in bad if b.startswith(rid + ":")]
        ok &= bool(right) and not chk.startswith("INVALID")
        print(f"| {name} | {chk} | " + (f"detected ({len(bad)} problems): {right[0]}" if right
                                       else "NOT DETECTED" if not bad else "WRONG REASON: " + bad[0]) + " |")
    print("\nRESULT:", "pass" if ok else "fail")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
