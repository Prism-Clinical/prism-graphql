#!/usr/bin/env python3
"""K1a method repair: deliberate fault verification of the amended checker.

  python3 -I faults.py [CHECKER]

Each fault is a textual patch applied to a fresh temporary copy of the checker,
one at a time. The committed checker is never modified. For each patched copy
the script:
- asserts that the patch matched exactly once;
- asserts that the copy compiles and that its self-test runs to its summary
  line, so a broken or non-starting checker never counts as detection;
- reports the controls that failed.

A fault is detected when at least one control fails and the named control is
among them. The unmodified copy is run first as the positive control and must
pass every control. Standard library only.
"""
import py_compile
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHECKER = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else HERE.parent / "K1" / "check-records.py"

FAULTS = [
    ("missing logic treated as an absent reading",
     '''                if marks and "logic" not in x:''',
     '''                if self.v3 and not marks and "logic" not in x:
                    logics.append(xp)
                    parsed.append((ABSENT, set(), "<absent>"))
                if marks and "logic" not in x:''',
     "r3 5: absence marker missing"),
    # Removing only the all-absent rule is an equivalent mutant: two absent readings share the structural
    # key "<absent>", so "structural readings must differ" still rejects them. The fault therefore
    # also makes absent readings distinct, which is the only way all readings can be absent.
    ("all readings allowed to be absent",
     [('''                if all(t is ABSENT for t, _, _ in parsed):''', '''                if False:'''),
      ('''                        parsed.append((ABSENT, set(), "<absent>"))''',
       '''                        parsed.append((ABSENT, set(), f"<absent {j}>"))''')],
     None, "r3 4: every reading absent"),
    ("absent requirement treated as present but false",
     '''                        parsed.append((ABSENT, set(), "<absent>"))''',
     '''                        parsed.append((None, set(cmap), "<absent>"))''',
     "positive control: r3 fixture"),
    ("reading-dependent patterns promoted to definitive (absent readings ignored)",
     '''            per = [set() if tree is ABSENT else self.derive(info, tree, used, part, src_of)
                   for tree, used in info["readings"]]''',
     '''            per = [self.derive(info, tree, used, part, src_of)
                   for tree, used in info["readings"] if tree is not ABSENT]''',
     "positive control: r3 fixture"),
    ("shared conditions not required on present readings",
     '''                                                   if t is not ABSENT):''',
     '''                                                   if t is not ABSENT and False):''',
     "r3 11b: inherited group condition missing from one of two present readings"),
    ("shared conditions required on absent readings",
     '''                                                   if t is not ABSENT):''',
     '''                                                   ):''',
     "positive control: r3 fixture"),
    ("negated prerequisite converted into a sufficient trigger (exclusion)",
     '''        roles = {e["role"] for e in conds}''',
     '''        roles = {e["role"] for e in conds}
        if tree is not None and "'not'" in repr(tree) and "prerequisite" in roles:
            roles = (roles - {"prerequisite"}) | {"exclusion"}''',
     "positive control: r3 fixture"),
    ("satisfied prerequisite treated as permission (necessity qualifier accepted as a cue)",
     '''            if self.v3 and mod_ok and cue_words and all(w in NECESSITY_WORDS for w in cue_words):''',
     '''            if False:''',
     "r3 23: necessity qualifier used as a permission cue"),
    ("trigger polarity and role no longer distinguished",
     '''        for tree, used in readings:
            if tree is ABSENT:
                continue
            pol = {}''',
     '''        for tree, used in readings[:0]:
            if tree is ABSENT:
                continue
            pol = {}''',
     "r3 30a: exclusion polarity lost in an instructed record"),
    ("accepted r2 records silently validated under r3 semantics",
     '''        self.v3 = doc.get("schema") == SCHEMA3''',
     '''        self.v3 = doc.get("schema") in SCHEMAS''',
     "r2 L1: existence marker in an r2 document"),
]


def run_selftest(path):
    o = subprocess.run([sys.executable, "-I", str(path), "--self-test"], capture_output=True, text=True)
    summary = re.search(r"^self-test: (\d+)/(\d+) controls behaved as intended$", o.stdout, re.M)
    fails = [l[5:].split(" [")[0].split(" -> ")[0].strip() for l in o.stdout.splitlines() if l.startswith("FAIL ")]
    return o, summary, fails


def main():
    ok = True
    src = CHECKER.read_text("utf-8")
    with tempfile.TemporaryDirectory() as tmp:
        target = Path(tmp) / "pack" / "artifacts" / "K1" / "check-records.py"  # the checker reads parents[2] at import
        target.parent.mkdir(parents=True)
        shutil.copy(CHECKER, target)
        o, summary, fails = run_selftest(target)
        base_ok = summary is not None and summary.group(1) == summary.group(2) and not fails
        ok &= base_ok
        print(f"checker: {CHECKER}")
        print(f"positive control (unmodified copy): {summary.group(0) if summary else 'NO SUMMARY'}\n")
        print("| # | Fault | Self-test | Failed controls | Named control failed |\n|---|---|---|---|---|")
        for i, (name, old, new, named) in enumerate(FAULTS, 1):
            patches = old if isinstance(old, list) else [(old, new)]
            mutated, counts = src, [src.count(o) for o, _ in patches]
            if counts != [1] * len(patches):
                print(f"| {i} | {name} | patch matched {counts} times | — | NO |")
                ok = False
                continue
            for o_, n_ in patches:
                mutated = mutated.replace(o_, n_)
            target.write_text(mutated, "utf-8")
            py_compile.compile(str(target), doraise=True)
            o, summary, fails = run_selftest(target)
            started = summary is not None and "Traceback" not in o.stderr
            hit = started and any(f.startswith(named) for f in fails)
            ok &= hit
            print(f"| {i} | {name} | {summary.group(0)[11:] if summary else 'did not complete'} | "
                  f"{'; '.join(f[:70] for f in fails[:6])}{' …' if len(fails) > 6 else ''} | "
                  f"{'yes' if hit else 'NO'} |")
        target.write_text(src, "utf-8")  # restored before the temporary directory is removed
    print("\nRESULT:", "pass" if ok else "fail")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
