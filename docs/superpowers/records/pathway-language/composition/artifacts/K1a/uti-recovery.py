#!/usr/bin/env python3
"""K1a method repair: demonstrate that r3 can represent UTI lines 508-511.

  python3 -I uti-recovery.py [CHECKER]

The demonstration runs on a temporary copy of the submitted UTI records, which
are not modified. The copy declares `k1-records/3`, and only R135 and R136 are
rewritten (artifacts/K1a/r3-expectations.md §5). K1b.3 is not resumed.

The matrix is computed from the structured fields alone (existence marker,
logic, role, polarity, modality). It is compared with the matrix written from
the source wording. Standard library only.
"""
import copy
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHECKER = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else HERE.parent / "K1" / "check-records.py"
UTI = HERE.parent / "K1" / "records" / "UTI_Pregnancy_Care_Pathway.json"
PR, CA, TC = "required-prerequisites", "conjunctions-alternatives", "temporal-conditions"

# From the source wording (r3-expectations §5), not from the records.
EXPECTED = {
    ("both agents", True): ("restriction present, necessary condition unmet", "restriction present, necessary condition unmet"),
    ("both agents", False): ("restriction present, necessary condition met", "restriction present, necessary condition met"),
    ("nitrofurantoin only", True): ("no use requirement from this clause", "restriction present, necessary condition unmet"),
    ("nitrofurantoin only", False): ("no use requirement from this clause", "restriction present, necessary condition met"),
}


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


def ev(expr, env):
    return eval(re.sub(r"\bc(\d+)\b", lambda m: f"env['c{m.group(1)}']", expr), {"env": env})


def negated(expr, cid):
    return re.search(rf"\bnot\s+{cid}\b", expr) is not None


def cell(r, reading, env):
    """Meaning of one record in one reading and patient state, from structured fields only."""
    if reading is not None and reading.get("absent") is True:
        return "no use requirement from this clause"
    lg = reading["logic"] if reading is not None else r["logic"]
    roles = {c["id"]: c["role"] for c in r["conditions"]}
    nec = [c for c, role in roles.items() if role == "prerequisite"]
    triggers = {c: env[c] for c, role in roles.items() if role != "prerequisite"}
    assert r["modality"] != "permitted", "a necessary condition never yields a permission"
    scope_ok = all(ev(f"not {c}" if negated(lg, c) else c, env) for c in triggers)
    if not scope_ok:
        return "restriction not applicable (outside its scope)"
    met = all(ev(f"not {c}" if negated(lg, c) else c, env) for c in nec)
    return "restriction present, necessary condition " + ("met" if met else "unmet")


def main():
    base = json.loads(UTI.read_text("utf-8"))
    doc = migrate(base)
    by = {r["id"]: r for r in doc["requirements"]}
    with tempfile.TemporaryDirectory() as tmp:
        p = Path(tmp) / "uti-r3.json"
        p.write_text(json.dumps(doc, ensure_ascii=False))
        o = subprocess.run([sys.executable, "-I", str(CHECKER), str(p)], capture_output=True, text=True)
    print(f"checker: {CHECKER}")
    print("revised checker on the r3 copy:", o.stdout.strip().splitlines()[-1])
    for line in o.stdout.splitlines():
        if line.startswith("  ") or line.startswith("E-"):
            print(line)
    ok = o.returncode == 0
    r135, r136 = by["UTI-R135"], by["UTI-R136"]
    readings = {"both agents": r135["ambiguities"][0]["readings"][0],
                "nitrofurantoin only": r135["ambiguities"][0]["readings"][1]}
    print("\n| Reading | Alternatives available | TMP-SMX (R135) | Nitrofurantoin (R136) | Matches source |")
    print("|---|---|---|---|---|")
    for name, rd in readings.items():
        for alt in (True, False):
            env = {"c1": True, "c2": alt}
            got = (cell(r135, rd, env), cell(r136, None, env))
            match = got == EXPECTED[(name, alt)]
            ok &= match
            print(f"| {name} | {'yes' if alt else 'no'} | {got[0]} | {got[1]} | {'yes' if match else 'NO'} |")
    print("\nAdditional checks (structured fields):")
    checks = []
    for rid in ("UTI-R133", "UTI-R134"):
        r = by[rid]
        checks.append((f"{rid} avoidance present in every state, independent of alternatives",
                       r["modality"] == "discouraged" and [c["id"] for c in r["conditions"]] == ["c1"]
                       and "logic" not in r and "ambiguities" not in r))
    checks.append(("no permission derived from meeting the necessary condition (R135/R136 not permitted)",
                   r135["modality"] != "permitted" and r136["modality"] != "permitted"))
    checks.append(("no TMP-SMX use requirement under the narrow reading (absent marker, no logic)",
                   readings["nitrofurantoin only"] == {"text": "the parenthetical covers nitrofurantoin only",
                                                       "absent": True}))
    checks.append(("absence of alternatives is never a trigger to avoid (no avoidance record has c2)",
                   all("alternatives" not in c["text"] for rid in ("UTI-R133", "UTI-R134")
                       for c in by[rid]["conditions"])))
    checks.append(("necessary condition is a negated prerequisite, not an exclusion",
                   all(next(c for c in by[x]["conditions"] if c["id"] == "c2")["role"] == "prerequisite"
                       for x in ("UTI-R135", "UTI-R136"))))
    checks.append(("shared trimester (G30) in every reading where the requirement exists",
                   "c1" in readings["both agents"]["logic"] and "c1" in r136["logic"]))
    checks.append(("R135 counts: certain patterns none; reading-dependent "
                   f"{', '.join(r135['readingDependentPatterns'])}",
                   r135["patterns"] == [] and set(r135["readingDependentPatterns"]) == {CA, PR, TC}))
    checks.append(("R136 counts: certain " + ", ".join(r136["patterns"]) + "; no exclusions-contraindications",
                   "exclusions-contraindications" not in r136["patterns"]))
    checks.append(("R135 has no recorded relation (R044 link described)", r135["relations"] == []))
    for name, c in checks:
        ok &= c
        print(f"- {'PASS' if c else 'FAIL'} {name}")
    print("RESULT:", "pass" if ok else "fail")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
