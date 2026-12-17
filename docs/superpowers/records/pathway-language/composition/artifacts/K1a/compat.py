#!/usr/bin/env python3
"""K1a method repair: compatibility of the four existing record sets (fails closed).

  python3 -I compat.py BASE_CHECKER [CHECKER] [--records DIR]

BASE_CHECKER is the accepted pre-r3 checker of 33036ef9, inside an extracted
archive of that revision. The checker computes repository paths from its own
location, so a bare copy (for example /tmp/base.py) does not start. Tested
procedure, from the repository root:

  P=docs/superpowers/records/pathway-language
  B=$(mktemp -d)
  git archive 33036ef9 "$P" | tar -x -C "$B"
  python3 -I "$P/composition/artifacts/K1a/compat.py" "$B/$P/composition/artifacts/K1/check-records.py"

CHECKER defaults to the working-tree checker. --records (for controls only)
replaces the record directory.

Mandatory checks; RESULT is pass only if every one passes:
- inventory: the record directory holds exactly the four expected files;
- pin: the base checker's sha256 equals the pre-r3 pin (the method-lock pin
  of check-records.py);
- for each /2 record file, as committed: both checkers start, run without a
  traceback or signal, and give a well-formed, self-consistent result (exit
  status, diagnostics, problem count and summary agree). Both pass, and
  their stdout is byte-identical. A failed run never counts as compatibility,
  even when both fail identically;
- /3 dry run (temporary copy, schema field only): GBS, THY and GDM pass. The
  UTI copy must fail with exactly two diagnostics, (E-CUE,
  <file>.requirements[134].modalityCue) and (E-CUE,
  <file>.requirements[135].modalityCue), <file> being the basename, and those indexes must hold
  UTI-R135 and UTI-R136. This is an expected negative control: unexpected
  success, missing, extra or relocated diagnostics, and any crash fail.

The lexical migration candidates are informational and never affect RESULT.
Standard library only; no assert statements.
"""
import hashlib
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
CORPUS = HERE.parents[2] / "corpus"
CLASSIFICATION = HERE.parent / "K1" / "corpus-classification.json"
BASE_PIN = "154e834a9553580695bf32496f81c83f91421ee5603ef964077e19e1dc01530c"  # 33036ef9; method-lock pin
EXPECTED_FILES = {
    "GBS-Pregnancy-Care-Plan.json": "pass",
    "hyperthyroidism-pregnancy-structured.json": "pass",
    "gestational-diabetes-care-plan.json": "pass",
    "UTI_Pregnancy_Care_Pathway.json": "uti-cue",
}
UTI_CUE = {134: "UTI-R135", 135: "UTI-R136"}
NECESSITY_NEG = re.compile(r"\b(only|reserve[sd]?)\b[^.;]{0,40}?\b(no|not|without)\b", re.I)
DIAG = re.compile(r"^(E-[A-Z-]+) (\S+?): ")
SUMMARY = re.compile(r"^RESULT: (pass|fail) \((\d+) problems\)$")


def run(checker, path):
    """Classify one checker run. Returns a dict with `valid` (bool), `why`, `verdict`,
    `diags` (list of (code, location)) and `stdout`."""
    res = {"valid": False, "why": "", "verdict": None, "diags": [], "stdout": ""}
    if not Path(checker).is_file():
        res["why"] = f"checker not found: {checker}"
        return res
    try:
        o = subprocess.run([sys.executable, "-I", str(checker), "--corpus", str(CORPUS), "--classification",
                            str(CLASSIFICATION), str(path)], capture_output=True, text=True, timeout=600)
    except (OSError, subprocess.SubprocessError) as e:
        res["why"] = f"could not run: {e}"
        return res
    res["stdout"] = o.stdout
    lines = o.stdout.splitlines()
    res["diags"] = [m.groups() for m in map(DIAG.match, lines) if m]
    summaries = [m for m in map(SUMMARY.match, lines) if m]
    if o.returncode < 0:
        res["why"] = f"terminated by signal {-o.returncode}"
    elif "Traceback" in o.stderr:
        res["why"] = f"traceback (exit {o.returncode})"
    elif len(summaries) != 1 or not lines or not SUMMARY.match(lines[-1]):
        res["why"] = f"missing or malformed summary (exit {o.returncode})"
    else:
        verdict, n = summaries[0].group(1), int(summaries[0].group(2))
        res["verdict"] = verdict
        if n != len(res["diags"]):
            res["why"] = f"summary reports {n} problems, {len(res['diags'])} diagnostics listed"
        elif (o.returncode, verdict) not in ((0, "pass"), (1, "fail")) or (verdict == "pass") != (n == 0):
            res["why"] = f"exit {o.returncode} contradicts summary '{verdict} ({n} problems)'"
        else:
            res["valid"] = True
            res["why"] = f"exit {o.returncode}, {verdict}, {n} problem(s)"
    return res


def negated_ids(expr):
    return set(re.findall(r"\bnot\s+(c\d+)\b", expr or ""))


def main(argv):
    args = list(argv[1:])
    records = HERE.parent / "K1" / "records"
    if "--records" in args:
        i = args.index("--records")
        if i + 1 >= len(args):
            print("usage error: --records DIR", file=sys.stderr)
            return 2
        records = Path(args[i + 1]).resolve()
        del args[i:i + 2]
    if not args or len(args) > 2:
        print(__doc__.split("\n\n")[1], file=sys.stderr)
        return 2
    base = Path(args[0]).resolve()
    checker = Path(args[1]).resolve() if len(args) > 1 else HERE.parent / "K1" / "check-records.py"
    checks = []

    def check(name, ok, why):
        checks.append((name, bool(ok), why))
        print(f"{'PASS' if ok else 'FAIL'} {name}: {why}")

    print(f"base checker: {base}\nrevised checker: {checker}\nrecords: {records}\n")
    files = sorted(records.glob("*.json")) if records.is_dir() else []
    names = {f.name for f in files}
    check("inventory", names == set(EXPECTED_FILES),
          f"found {sorted(names)}" + ("" if names == set(EXPECTED_FILES)
                                      else f"; expected exactly {sorted(EXPECTED_FILES)}"))
    sha = hashlib.sha256(base.read_bytes()).hexdigest() if base.is_file() else None
    check("base pin", sha == BASE_PIN, f"sha256 {sha}" + ("" if sha == BASE_PIN else f" != {BASE_PIN}"))
    for name in sorted(EXPECTED_FILES):
        f = records / name
        if not f.is_file():
            check(f"/2 {name}", False, "record file missing")
            check(f"/3 {name}", False, "record file missing")
            continue
        doc = json.loads(f.read_text("utf-8"))
        b, r = run(base, f), run(checker, f)
        if not (b["valid"] and r["valid"]):
            check(f"/2 {name}", False, f"base: {b['why']}; revised: {r['why']}")
        elif b["verdict"] != "pass" or r["verdict"] != "pass":
            check(f"/2 {name}", False, f"base: {b['why']}; revised: {r['why']} (both must pass)")
        else:
            same = b["stdout"] == r["stdout"]
            check(f"/2 {name}", same, f"both pass; stdout {'byte-identical' if same else 'DIFFERS'}")
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp) / name
            p.write_text(json.dumps(dict(doc, schema="k1-records/3"), ensure_ascii=False))
            d = run(checker, p)
        loc = name  # the checker names locations by the file's basename
        if not d["valid"]:
            check(f"/3 {name}", False, d["why"])
        elif EXPECTED_FILES[name] == "pass":
            check(f"/3 {name}", d["verdict"] == "pass", d["why"] + "; expected pass")
        else:
            want = {("E-CUE", f"{loc}.requirements[{i}].modalityCue") for i in UTI_CUE}
            got = d["diags"]
            ids = {i: (doc["requirements"][i].get("id") if i < len(doc["requirements"]) else None) for i in UTI_CUE}
            ok = d["verdict"] == "fail" and len(got) == len(want) and set(got) == want and ids == UTI_CUE
            why = d["why"] + "; diagnostics " + str(sorted((c, l.replace(loc, name)) for c, l in got))
            if ids != UTI_CUE:
                why += f"; records at the expected indexes are {ids}, expected {UTI_CUE}"
            check(f"/3 {name} (expected negative: E-CUE at UTI-R135, UTI-R136)", ok, why)
        cands = []
        for r_ in doc["requirements"]:
            if not NECESSITY_NEG.search(r_["source"]["excerpt"]):
                continue
            lgs = [r_.get("logic")] + [x.get("logic") for a in r_.get("ambiguities", []) for x in a["readings"]]
            neg = set().union(*(negated_ids(x) for x in lgs))
            cands += [f"{r_['id']} {c['id']}" for c in r_["conditions"] if c["id"] in neg and c["role"] == "exclusion"]
        print(f"     info: lexical migration candidates in {name}: {len(cands)} {cands}")
    failed = [n for n, ok, _ in checks if not ok]
    print(f"\n{len(checks) - len(failed)}/{len(checks)} mandatory checks passed")
    print("RESULT:", "fail" if failed else "pass")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
