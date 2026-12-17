#!/usr/bin/env python3
"""K1a r3 repair round 2: reproduce the four r3 review findings (reviews/K1a.md, 2026-12-17).

  python3 -I reproduce-r3-review.py PACK BASE_PACK

PACK is a Composition directory to test: an extracted archive of a revision or
the working tree. BASE_PACK is the Composition directory of an archive of
33036ef9 (the accepted pre-r3 method), which F4 uses as the baseline checker.
Prepare both with:

  git archive <rev> docs/superpowers/records/pathway-language | tar -x -C <dir>

Every probe runs in a temporary directory, and nothing in PACK or BASE_PACK is
written. For each finding the script prints the counterexample, the expected
behavior, the actual behavior and whether the defect is present. Standard
library only. The script exits 0 when it completes, whether or not the
defects are present.
"""
import contextlib
import importlib.util
import io
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

PACK = Path(sys.argv[1]).resolve()
BASE_PACK = Path(sys.argv[2]).resolve()
CHECKER = PACK / "artifacts" / "K1" / "check-records.py"
K1A = PACK / "artifacts" / "K1a"


def load(path, name, argv=None):
    saved = sys.argv
    sys.argv = [str(path)] + (argv or [])
    try:
        spec = importlib.util.spec_from_file_location(name, path)
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
    finally:
        sys.argv = saved
    return mod


ck = load(CHECKER, "k1check")


def run_doc(doc):
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        sha = ck._demo_corpus(root)
        d = doc(sha)
        path = root / "doc3.json"
        path.write_text(json.dumps(d))
        o = ck._run_cli(root, path)
    codes = sorted({c for c, _ in ck._parse(o.stdout)})
    tb = "Traceback" in o.stderr
    last = o.stderr.strip().splitlines()[-1] if tb else ""
    return o.returncode, codes, tb, last


def report(name, counterexample, expected, actual, defect):
    print(f"## {name}\n- counterexample: {counterexample}\n- expected: {expected}\n- actual: {actual}\n"
          f"- defect present: {'yes' if defect else 'no'}\n")


def f1():
    print("# F1 order-dependent group consistency\n")
    for label, order in (("same order (valid)", False), ("R023 reversed", True)):
        def doc(sha, order=order):
            d = ck._demo3_doc(sha)
            amb = d["requirements"][23]["ambiguities"]
            for i in (21, 22):
                a = json.loads(json.dumps(amb))
                for x in a[0]["readings"]:
                    x.pop("absent", None)
                    x.pop("unconditional", None)
                if i == 22 and order:
                    a[0]["readings"].reverse()
                d["requirements"][i]["ambiguities"] = a
            return d
        code, codes, tb, last = run_doc(doc)
        if order:
            report("F1 " + label, "NEU-G02: R024 ambiguity copied to R022/R023 without markers; "
                   "R023 reading order reversed; R024/R025 unchanged",
                   "E-AMBIG (marked construct: identical readings in the same order across the matching set)",
                   f"exit {code}, codes {codes}{', traceback ' + last if tb else ''}",
                   code == 0)
        else:
            report("F1 " + label, "as above, R023 in the same order", "exit 0 (positive control)",
                   f"exit {code}, codes {codes}", code != 0)


def f2():
    print("# F2 malformed ambiguity kind\n")
    for v in ([], {}):
        def doc(sha, v=v):
            d = ck._demo3_doc(sha)
            d["requirements"][23]["ambiguities"][0]["kind"] = v
            return d
        code, codes, tb, last = run_doc(doc)
        report(f"F2 kind {json.dumps(v)}", f"NEU-R024.ambiguities[0].kind = {json.dumps(v)}",
               "E-ENUM at ...ambiguities[0].kind, failed summary, exit 1, no traceback",
               f"exit {code}, codes {codes}, traceback: {last or 'none'}", tb or code != 1)


def f3():
    print("# F3 semantic checks lose the connective\n")
    uti = load(K1A / "uti-recovery.py", "utirec", [str(CHECKER)])
    orig = uti.migrate

    def mutated(doc):
        d = orig(doc)
        r = next(r for r in d["requirements"] if r["id"] == "UTI-R135")
        r["ambiguities"][0]["readings"][0]["logic"] = "c1 or not c2"
        return d
    uti.migrate = mutated
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        rc = uti.main()
    res = re.findall(r"^RESULT: (\w+)", buf.getvalue(), re.M)
    report("F3A UTI R135 broad reading 'c1 and not c2' -> 'c1 or not c2'",
           "temporary copy; uti-recovery.py migrate() result mutated after migration",
           "recovery verification fails (the OR expression holds with both conditions true and with both false)",
           f"uti-recovery exit {rc}, RESULT {res}", rc == 0)

    sem = load(K1A / "semantic-controls.py", "semctl", [str(CHECKER)])

    def doc(sha):
        d = ck._demo3_doc(sha)
        a, b = d["requirements"][11], d["requirements"][12]
        a["logic"], b["logic"] = b["logic"], a["logic"]
        return d
    code, codes, tb, _ = run_doc(doc)
    with tempfile.TemporaryDirectory() as tmp:
        sha = ck._demo_corpus(Path(tmp))
        bad = sem.assertions(doc(sha))
    report("F3B NEU-R012/R013 logic swapped ('both' <-> 'either')",
           "temporary fixture; ids, texts, roles and polarity unchanged",
           "checker may pass; semantic assertions must report R012 and R013",
           f"checker exit {code} {codes}; semantic violations {bad}", not bad)


def f4():
    print("# F4 compatibility verification does not fail closed\n")
    with tempfile.TemporaryDirectory() as tmp:
        wrap = Path(tmp) / "wrap17.py"
        wrap.write_text(
            "import json, subprocess, sys\n"
            f"REAL = {str(CHECKER)!r}\n"
            "doc = json.load(open(sys.argv[-1], encoding='utf-8'))\n"
            "if doc.get('schema') == 'k1-records/3':\n"
            "    sys.exit(17)\n"
            "sys.exit(subprocess.run([sys.executable, '-I', REAL] + sys.argv[1:]).returncode)\n")
        base = BASE_PACK / "artifacts" / "K1" / "check-records.py"
        o = subprocess.run([sys.executable, "-I", str(K1A / "compat.py"), str(base), str(wrap)],
                           capture_output=True, text=True)
    dry = re.findall(r"/3 dry run.*", o.stdout)
    res = re.findall(r"^RESULT: (\w+)", o.stdout, re.M)
    report("F4 revised checker exits 17 on every /3 input",
           "wrapper delegates /2 to the real checker, exits 17 on k1-records/3",
           "compat.py fails (non-zero exit, RESULT: fail)",
           f"compat.py exit {o.returncode}, RESULT {res}; dry runs {dry}", o.returncode == 0)
    with tempfile.TemporaryDirectory() as tmp:
        b = Path(tmp) / "base.py"
        b.write_bytes((BASE_PACK / "artifacts" / "K1" / "check-records.py").read_bytes())
        o = subprocess.run([sys.executable, "-I", str(b), "--self-test"], capture_output=True, text=True)
    last = o.stderr.strip().splitlines()[-1] if o.stderr.strip() else ""
    report("F4 header example: standalone base checker copy in a shallow temporary directory",
           "base checker copied alone to <tmp>/base.py", "documented procedure works",
           f"exit {o.returncode}; {last}", o.returncode != 0)


if __name__ == "__main__":
    print(f"pack: {PACK}\nbase pack: {BASE_PACK}\n")
    f1()
    f2()
    f3()
    f4()
