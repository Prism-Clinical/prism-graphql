#!/usr/bin/env python3
"""K1a r3 repair round 2: fault controls for compat.py (r3 review F4).

  python3 -I compat-controls.py BASE_CHECKER [--compat COMPAT_PY]

BASE_CHECKER is the 33036ef9 checker in an extracted archive (see compat.py).
Each control runs compat.py with real checkers or with wrapper checkers
written to a temporary directory. A wrapper delegates to the real checker and
then alters its behavior; the working-tree checker is never replaced or
modified. For every control the script verifies compat.py's actual exit
status and final RESULT line, and, for negative controls, that the named
mandatory check is reported FAIL.

--compat runs the controls against another compat.py, for example the
433b4cc version, to show which controls it fails (reversion of the F4
repair). Standard library only; no assert statements.
"""
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
REAL = HERE.parent / "K1" / "check-records.py"
RECORDS = HERE.parent / "K1" / "records"
args = sys.argv[1:]
COMPAT = HERE / "compat.py"
if "--compat" in args:
    i = args.index("--compat")
    COMPAT = Path(args[i + 1]).resolve()
    del args[i:i + 2]
BASE = Path(args[0]).resolve()

WRAPPER = '''import json, os, re, signal, subprocess, sys
REAL, MODE = {real!r}, {mode!r}
path = sys.argv[-1]
doc = json.load(open(path, encoding="utf-8"))
v3, name = doc.get("schema") == "k1-records/3", os.path.basename(path)
uti3 = v3 and name.startswith("UTI")
if MODE == "exit3_all":
    sys.exit(3)
if MODE == "fail_all":
    print("E-FIELD " + name + ".schema: wrapper failure")
    print("RESULT: fail (1 problems)")
    sys.exit(1)
if v3 and (MODE == "exit17_all3" or (MODE == "exit17_gbs3" and name.startswith("GBS"))):
    sys.exit(17)
if uti3 and MODE == "signal":
    os.kill(os.getpid(), signal.SIGTERM)
if uti3 and MODE == "accept_uti3":
    print(name + ": accepted by wrapper")
    print("RESULT: pass (0 problems)")
    sys.exit(0)
o = subprocess.run([sys.executable, "-I", REAL] + sys.argv[1:], capture_output=True, text=True)
out, code = o.stdout, o.returncode
if uti3:
    lines = out.splitlines()
    diag = [i for i, l in enumerate(lines) if l.startswith("E-")]
    if MODE == "drop_one":
        del lines[diag[0]]
        lines[-1] = "RESULT: fail (1 problems)"
    elif MODE == "extra_one":
        lines.insert(diag[-1] + 1, "E-CUE " + name + ".requirements[10].modalityCue: wrapper extra")
        lines[-1] = "RESULT: fail (3 problems)"
    elif MODE == "wrong_codes":
        lines = [l.replace("E-CUE", "E-POLARITY", 1) if l.startswith("E-") else l for l in lines]
    elif MODE == "wrong_records":
        lines = [l.replace("[134]", "[133]").replace("[135]", "[136]") if l.startswith("E-") else l for l in lines]
    elif MODE == "no_summary":
        lines = lines[:-1]
    elif MODE == "contradict":
        code = 0
    out = "\\n".join(lines) + "\\n"
sys.stdout.write(out)
sys.stderr.write(o.stderr)
sys.exit(code)
'''


def wrapper(tmp, mode, real=REAL):
    p = Path(tmp) / f"wrap-{mode}.py"
    p.write_text(WRAPPER.format(real=str(real), mode=mode))
    return p


def compat(base, checker, records=None):
    cmd = [sys.executable, "-I", str(COMPAT), str(base), str(checker)]
    if records is not None:
        cmd += ["--records", str(records)]
    o = subprocess.run(cmd, capture_output=True, text=True)
    res = re.findall(r"^RESULT: (\w+)$", o.stdout, re.M)
    return o.returncode, (res[-1] if res else "none"), o.stdout


def main():
    rows, ok_all = [], True
    with tempfile.TemporaryDirectory() as tmp:
        w = lambda m, real=REAL: wrapper(tmp, m, real)
        empty = Path(tmp) / "empty"
        empty.mkdir()
        three = Path(tmp) / "three"
        three.mkdir()
        for f in sorted(RECORDS.glob("*.json"))[:3]:
            shutil.copy(f, three / f.name)
        controls = [
            ("1 real baseline and revised checker", BASE, REAL, None, 0, None),
            ("2 revised checker exits 17 on every /3 input", BASE, w("exit17_all3"), None, 1, "/3 GBS"),
            ("3 revised checker exits 17 on one /3 input (GBS)", BASE, w("exit17_gbs3"), None, 1, "/3 GBS"),
            ("4 revised checker accepts the UTI /3 copy", BASE, w("accept_uti3"), None, 1, "/3 UTI"),
            ("5 one expected UTI diagnostic missing", BASE, w("drop_one"), None, 1, "/3 UTI"),
            ("6 extra UTI diagnostic", BASE, w("extra_one"), None, 1, "/3 UTI"),
            ("7 right count, wrong codes", BASE, w("wrong_codes"), None, 1, "/3 UTI"),
            ("8 right codes at the wrong records", BASE, w("wrong_records"), None, 1, "/3 UTI"),
            ("9 expected exit status, no summary", BASE, w("no_summary"), None, 1, "/3 UTI"),
            ("10 expected summary, contradictory exit status", BASE, w("contradict"), None, 1, "/3 UTI"),
            ("11 checker terminated by signal", BASE, w("signal"), None, 1, "/3 UTI"),
            ("12a missing revised checker script", BASE, Path(tmp) / "missing.py", None, 1, "/2 GBS"),
            ("12b missing baseline checker script", Path(tmp) / "missing-base.py", REAL, None, 1, "base pin"),
            ("13 baseline checker failure", w("exit3_all", BASE), REAL, None, 1, "/2 GBS"),
            ("14 identically failing baseline and revised", w("fail_all", BASE), w("fail_all"), None, 1, "/2 GBS"),
            ("15a no record files", BASE, REAL, empty, 1, "inventory"),
            ("15b incomplete record inventory (3 of 4)", BASE, REAL, three, 1, "inventory"),
        ]
        for name, base, checker, records, want_exit, want_fail in controls:
            code, res, out = compat(base, checker, records)
            want_res = "pass" if want_exit == 0 else "fail"
            named = want_fail is None or any(l.startswith(f"FAIL {want_fail}") for l in out.splitlines())
            ok = code == want_exit and res == want_res and named
            ok_all &= ok
            rows.append((name, code, res, want_exit, want_res, want_fail, named, ok))
    print(f"compat.py under test: {COMPAT}\nbase checker: {BASE}\n")
    print("| Control | compat.py exit | RESULT | Expected | Named check FAIL | OK |\n|---|---|---|---|---|---|")
    for name, code, res, we, wr, wf, named, ok in rows:
        print(f"| {name} | {code} | {res} | exit {we}, {wr} | {wf or '—'}: {'yes' if named else 'NO'} | "
              f"{'yes' if ok else 'NO'} |")
    print("\nRESULT:", "pass" if ok_all else "fail")
    return 0 if ok_all else 1


if __name__ == "__main__":
    sys.exit(main())
