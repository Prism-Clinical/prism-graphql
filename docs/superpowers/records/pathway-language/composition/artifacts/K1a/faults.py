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
pass every control.

Detection never counts a crash: the patched copy must compile and its
self-test must reach its summary line. The named control's own failure must
not be a traceback, unless the fault declares a crash as its intended effect
(the F2 reversion: an unhashable kind entering the index). A patch that
matches other than exactly once is a failure of this script. Standard
library only.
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
    # r3 repair round 2: reverting each repair must fail its regression controls
    ("F1 reverted: group consistency compares members with the first occurrence only",
     '            sets = {}\n            for m in ms:\n                for kind, desc, texts, marked in m["ambs"]:\n                    sets.setdefault((kind, desc), []).append((m["path"], texts, marked))\n            for entries in sets.values():\n                marked = [texts for _, texts, mk in entries if mk]\n                if not marked:\n                    continue\n                # canonical reference: the reading list most marked members carry, ties broken by\n                # value (never by position), so diagnostics do not depend on member order\n                top = max(marked.count(t) for t in marked)\n                ref = min(t for t in marked if marked.count(t) == top)\n                split = len(set(marked)) > 1\n                for path, texts, _ in entries:\n                    if texts != ref:\n                        self.err("E-AMBIG", f"{path}.ambiguities",\n                                 f"{g}: same open construct (same kind and description) as a member with an absent "\n                                 f"or unconditional reading, but different readings or reading order; expected "\n                                 f"{list(ref)}" + (" (marked members disagree)" if split else ""))\n',
     '''            seen_amb = {}
            for m in ms:
                for kind, desc, texts, marked in m["ambs"]:
                    if (kind, desc) in seen_amb:
                        first, ftexts, fmarked = seen_amb[(kind, desc)]
                        if (marked or fmarked) and texts != ftexts:
                            self.err("E-AMBIG", f"{m['path']}.ambiguities", f"{g}: same open construct as {first}")
                    else:
                        seen_amb[(kind, desc)] = (m["path"], texts, marked)
''',
     "r3 G3b review case"),
    ("F2 reverted: unvalidated ambiguity kind enters the group index",
     [('''    if not isinstance(a, dict) or not isinstance(a.get("kind"), str) or a["kind"] not in AMBIGUITY_KINDS:
        return None''', '''    if not isinstance(a, dict):
        return None'''),
      ('''    return a["kind"], norm(desc), tuple(texts), marked''', '''    return a.get("kind"), norm(desc), tuple(texts), marked''')],
     None, "r3 K-kind empty array", True),
    ("accepted r2 records silently validated under r3 semantics",
     '''        self.v3 = doc.get("schema") == SCHEMA3''',
     '''        self.v3 = doc.get("schema") in SCHEMAS''',
     "r2 L1: existence marker in an r2 document"),
]


def run_selftest(path):
    """(process, summary match, {failed control name: its output block})."""
    o = subprocess.run([sys.executable, "-I", str(path), "--self-test"], capture_output=True, text=True)
    summary = re.search(r"^self-test: (\d+)/(\d+) controls behaved as intended$", o.stdout, re.M)
    fails, cur = {}, None
    for line in o.stdout.splitlines():
        if line.startswith("FAIL "):
            cur = line[5:].split(" [")[0].split(" -> ")[0].strip()
            fails[cur] = line
        elif line.startswith("PASS ") or line.startswith("self-test: "):
            cur = None
        elif cur is not None:
            fails[cur] += "\n" + line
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
        for i, (name, old, new, named, *crash) in enumerate(FAULTS, 1):
            crash = bool(crash and crash[0])
            patches = old if isinstance(old, list) else [(old, new)]
            mutated, counts = src, [src.count(o) for o, _ in patches]
            if counts != [1] * len(patches):
                print(f"| {i} | {name} | patch matched {counts} times | — | NO |")
                ok = False
                continue
            for o_, n_ in patches:
                mutated = mutated.replace(o_, n_)
            target.write_text(mutated, "utf-8")
            try:
                py_compile.compile(str(target), doraise=True)
            except py_compile.PyCompileError as e:
                print(f"| {i} | {name} | does not compile: {e.msg.strip().splitlines()[-1]} | — | NO |")
                ok = False
                continue
            o, summary, fails = run_selftest(target)
            started = summary is not None and "Traceback" not in o.stderr
            named_blocks = [b for f, b in fails.items() if f.startswith(named)]
            crashed = any("Traceback" in b or "TRACEBACK" in b for b in named_blocks)
            hit = started and bool(named_blocks) and crashed == crash
            ok &= hit
            print(f"| {i} | {name} | {summary.group(0)[11:] if summary else 'did not complete'} | "
                  f"{'; '.join(f[:70] for f in list(fails)[:6])}{' …' if len(fails) > 6 else ''}"
                  f"{' (named control crashed, as declared)' if crashed and crash else ''} | "
                  f"{'yes' if hit else 'NO'} |")
        target.write_text(src, "utf-8")  # restored before the temporary directory is removed
    print("\nRESULT:", "pass" if ok else "fail")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
