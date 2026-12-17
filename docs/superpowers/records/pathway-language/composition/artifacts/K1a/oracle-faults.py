#!/usr/bin/env python3
"""K1a r3 repair round 2: deliberate faults in the semantic oracle (r3 review F3).

  python3 -I oracle-faults.py

For each fault, a temporary tree receives:
- a copy of semantic-controls.py and uti-recovery.py;
- a patched copy of logic_oracle.py;
- a copy of the UTI records.

Both scripts then run against the working-tree checker. A fault is detected
when at least one script completes (prints its RESULT line, no traceback) and
reports RESULT: fail. A crash, or a patch that does not match exactly once,
counts as a failure of this script. Fault 1 reinstates the defect of the r3
review: the connective is not checked. The unmodified copies run first and
must both pass. Committed files are never modified. Standard library only;
no assert statements.
"""
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHECKER = HERE.parent / "K1" / "check-records.py"
UTI = HERE.parent / "K1" / "records" / "UTI_Pregnancy_Care_Pathway.json"

FAULTS = [
    ("connective ignored ('or' evaluated as 'and'; the r3 review F3 defect)",
     '''    return all(vals) if t[0] == "and" else any(vals)''', '''    return all(vals)'''),
    ("negation ignored",
     '''        return not evaluate(t[1], env)''', '''        return evaluate(t[1], env)'''),
    ("parenthesized grouping lost (nested groups spliced into the enclosing operator)",
     '''        return items[0] if op is None else (op, items)''',
     '''        items = [y for x in items for y in (x[1] if x[0] in ("and", "or") else [x])]
        return items[0] if op is None else (op, items)'''),
    ("absent reading read as unconditional",
     '''            readings.append(ABSENT)''', '''            readings.append(UNCONDITIONAL)'''),
    ("roles ignored when classifying (no prerequisite ever recognized)",
     '''    prereq = sorted(v for v in variables(reading) if roles.get(v) == "prerequisite")''',
     '''    prereq = []'''),
]


def run(script, *args):
    o = subprocess.run([sys.executable, "-I", str(script), *map(str, args)], capture_output=True, text=True)
    res = re.findall(r"^RESULT: (pass|fail)$", o.stdout, re.M)
    if "Traceback" in o.stderr or len(res) != 1 or (o.returncode, res[0]) not in ((0, "pass"), (1, "fail")):
        return "INVALID"
    return res[0]


def main():
    src = (HERE / "logic_oracle.py").read_text("utf-8")
    ok_all = True
    rows = []
    with tempfile.TemporaryDirectory() as tmp:
        k1a = Path(tmp) / "pack" / "artifacts" / "K1a"
        recs = Path(tmp) / "pack" / "artifacts" / "K1" / "records"
        k1a.mkdir(parents=True)
        recs.mkdir(parents=True)
        for name in ("semantic-controls.py", "uti-recovery.py"):
            shutil.copy(HERE / name, k1a / name)
        shutil.copy(UTI, recs / UTI.name)

        def both():
            return run(k1a / "semantic-controls.py", CHECKER), run(k1a / "uti-recovery.py", CHECKER)

        (k1a / "logic_oracle.py").write_text(src, "utf-8")
        base = both()
        ok_all &= base == ("pass", "pass")
        rows.append(("positive control: unmodified oracle", *base, "both pass" if base == ("pass", "pass") else "NO"))
        for name, old, new in FAULTS:
            n = src.count(old)
            if n != 1:
                rows.append((name, "—", "—", f"patch matched {n} times: NO"))
                ok_all = False
                continue
            (k1a / "logic_oracle.py").write_text(src.replace(old, new), "utf-8")
            sem, uti = both()
            valid = "INVALID" not in (sem, uti)
            hit = valid and "fail" in (sem, uti)
            ok_all &= hit
            rows.append((name, sem, uti, "yes" if hit else "NO"))
    print("| Oracle fault | semantic-controls.py | uti-recovery.py | Detected |\n|---|---|---|---|")
    for r in rows:
        print("| " + " | ".join(r) + " |")
    print("\nRESULT:", "pass" if ok_all else "fail")
    return 0 if ok_all else 1


if __name__ == "__main__":
    sys.exit(main())
