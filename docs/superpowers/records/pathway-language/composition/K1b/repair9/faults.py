"""PLAN repair 9 fault injections (K1b/repair9/EXPECTATIONS.md J; artifacts/K1b/PLAN.md Repair 9). Each fault runs
on a disposable copy of the pack (composition/ + corpus/), under `python3 -I` and `python3 -I -O`:
  1. clean: `--self-test repair9` (plus any intended control outside it) exits 0 with every intended control PASS;
  2. fault: the mutation is applied; the same runs; every FAIL line is an actual detector. Detected only if every
     intended control FAILs by its own assertion and no output line shows a traceback, fixture failure,
     unexpected exception or syntax error;
  3. restored: the original file is written back and step 1 passes again.
usage: python3 -I faults.py docs/superpowers/records/pathway-language"""
import os, shutil, subprocess, sys, tempfile

SRC = sys.argv[1]
REL = os.path.join("composition", "K1b", "check-batches.py")
PARSE = r'rf"(?:{prefix})-R({REC_NUM})\s*[–-]\s*(?:{prefix})-R({REC_NUM})"'
DIGEST = '            if code(old[3]) != code(new[3]):'
ADDS = '                if new and code(new[3]) not in ("—", ""):'
REMOVES = '            if not new:\n                E.append(f"scope: {i} ({kind}) removes'
U = "repair9 unit F1 block rejects "
FAULTS = [
    ("F01 only the lower endpoint's prefix is checked",
     [(PARSE, r'rf"(?:{prefix})-R({REC_NUM})\s*[–-]\s*[A-Z0-9]+-R({REC_NUM})"')],
     [U + "`HDP-R230..XYZ-R599`", "repair9 Q01 F1 reviewer case:"]),
    ("F02 only the upper endpoint's prefix is checked",
     [(PARSE, r'rf"[A-Z0-9]+-R({REC_NUM})\s*[–-]\s*(?:{prefix})-R({REC_NUM})"')],
     [U + "`XYZ-R230..HDP-R599`", "repair9 Q02 "]),
    ("F03 both ends must agree, inventory prefix ignored",
     [(PARSE, r'rf"(?P<p>[A-Z0-9]+)-R({REC_NUM})\s*[–-]\s*(?P=p)-R({REC_NUM})"'),
      ("    return (id_key(m.group(1)), id_key(m.group(2))) if m else None\n\n\ndef recpaths",
       "    return (id_key(m.group(2)), id_key(m.group(3))) if m else None\n\n\ndef recpaths")],
     [U + "`XYZ-R230..XYZ-R599`", "repair9 Q03 "]),
    ("F04 prefixes compared case-insensitively",
     [('(?:{prefix})-R({REC_NUM})", code(text))', '(?:{prefix})-R({REC_NUM})", code(text), re.I)')],
     [U + "`hdp-R230..hdp-R599`", "repair9 Q05 "]),
    ("F05 the parts check relies on prompt agreement only (ledger parsed without the inventory prefix)",
     [('parts_ledger(text, re.escape(pre) if pre else "(?!)")', "parts_ledger(text)")],
     ["repair9 Q01 F1 reviewer case:", "repair9 Q02 ", "repair9 Q03 "]),
    ("F06 planning digest rule restored to its Repair 8 behavior",
     [("            if old == new:\n                continue\n            if not old:",
       "            if not old or not new or old == new:\n                continue\n            if False:"),
      (REMOVES, REMOVES.replace("if not new:", "if False:")), (DIGEST, "            if False:")],
     ["repair9 scope S01 ", "repair9 G01 "]),
    ("F07 digest creation allowed when the base cell is empty",
     [(DIGEST, '            if code(old[3]) not in ("—", "") and code(old[3]) != code(new[3]):')],
     ["repair9 scope S01 ", "repair9 scope S02 ", "repair9 scope S03 ", "repair9 G01 "]),
    ("F08 digest change permitted alongside an allocation change",
     [(DIGEST, "            if code(old[3]) != code(new[3]) and old[2] == new[2]:")],
     ["repair9 scope S06 ", "repair9 G06 "]),
    ("F09 digest protection omits parts that are changes-requested (scope_cli drops their rows)",
     [("for r in set(old_l) | set(new_l)}})",
       'for r in set(old_l) | set(new_l) if (new_r.get(r) or {}).get("state") != "changes-requested"}})')],
     ["repair9 G01 "]),
    ("F10 every digest write prohibited, including an extraction's own row",
     [('        for r in sorted(set(d.get("ledger", [])) - {i}):', '        for r in sorted(set(d.get("ledger", []))):')],
     ["repair9 scope S24 ", "repair9 scope S25 ", "repair9 G24 ", "repair9 G25 "]),
    ("F11 initial subdivision-table creation impossible (every new row reported)",
     [(ADDS, "                if new:")],
     ["repair9 scope S23 ", "repair9 G23 "]),
    ("F12 source-boundary protection removed",
     [("            if old[1] != new[1]:", "            if False:")],
     ["repair8 scope planning changes a part's source lines (K1b.7c Lines cell)", "repair9 scope S08 ",
      "repair9 G08 "]),
    ("F13 update old-target prefix check removed (audit A1 reverted)",
     [('               if not rec_key(old, re.escape(str(src.get("prefix")))) else', "               if False else")],
     ["repair9 Q13 "]),
    ("F14 ledger row removal allowed (audit A2 reverted)",
     [(REMOVES, REMOVES.replace("if not new:\n", "if not new:\n                continue\n"))],
     ["repair9 scope S10a ", "repair9 G10a "]),
    ("F15 new ledger row with a digest allowed (audit A3 reverted)",
     [(ADDS, "                if False:")],
     ["repair9 scope S11 ", "repair9 G23n "]),
    ("F16 F1 fix reverted (Repair 8 parser and lower-end prefix test)",
     [(PARSE, r'rf"[A-Z0-9]+-R({REC_NUM})\s*[–-]\s*[A-Z0-9]+-R({REC_NUM})"'),
      ("        if not b:\n", "        if not b or not L[p][\"raw\"][2].strip(\"`\").startswith(f\"{src.get('prefix')}-R\"):\n")],
     [U + "`HDP-R230..XYZ-R599`", "repair9 Q01 F1 reviewer case:"]),
]
BAD = ("Traceback", "unexpected exception", "fixture setup failed", "SyntaxError")


def runs(root, flags, intended):
    """`--self-test repair9` plus one run per intended control outside it; (exit codes, combined output)."""
    filters = ["repair9"] + sorted({c for c in intended if not c.startswith("repair9")})
    rcs, out = [], ""
    for f in filters:
        r = subprocess.run([sys.executable, *flags, os.path.join(root, REL), "--self-test", f],
                           capture_output=True, text=True)
        rcs.append(r.returncode)
        out += r.stdout + r.stderr
    return rcs, out


def lines(out, word):
    return [l for l in out.splitlines() if l.startswith(f"{word}: ")]


def hit(out, word, c):
    return [l for l in lines(out, word) if l[len(word) + 2:].startswith(c)]


ok, n, extra_total = True, 0, []
for name, subs, intended in FAULTS:
    tmp = tempfile.mkdtemp(prefix="r9-fault-")
    try:
        root = os.path.join(tmp, "pl")
        for d in ("composition", "corpus"):
            shutil.copytree(os.path.join(SRC, d), os.path.join(root, d), ignore=shutil.ignore_patterns("__pycache__"))
        path = os.path.join(root, REL)
        orig = open(path, encoding="utf-8").read()
        text = orig
        for old, new in subs:
            if text.count(old) != 1:
                raise SystemExit(f"fault '{name}': target occurs {text.count(old)} times")
            text = text.replace(old, new)
        for flags in (["-I"], ["-I", "-O"]):
            rc0, out0 = runs(root, flags, intended)
            before = all(r == 0 for r in rc0) and all(hit(out0, "PASS", c) for c in intended) and not lines(out0, "FAIL")
            open(path, "w", encoding="utf-8").write(text)
            compile(text, path, "exec")
            rc, out = runs(root, flags, intended)
            crash = [l for l in out.splitlines() if any(b in l for b in BAD)]
            missing = [c for c in intended if not hit(out, "FAIL", c)]
            actual = [l[len("FAIL: "):].split(" -> ")[0] for l in lines(out, "FAIL")]
            extra = [a for a in actual if not any(a.startswith(c) for c in intended)]
            detected = not missing and not crash and any(r == 1 for r in rc)
            open(path, "w", encoding="utf-8").write(orig)
            rc2, out2 = runs(root, flags, intended)
            restored = all(r == 0 for r in rc2) and all(hit(out2, "PASS", c) for c in intended) \
                and not lines(out2, "FAIL")
            good = before and detected and restored
            ok &= good
            n += good
            extra_total += [(name, flags, e) for e in extra]
            print(("PASS" if good else "FAIL") + f": fault [{' '.join(flags)}] {name}"
                  f"\n    mutation: " + "; ".join(f"{o.strip()[:70]!r} -> {w.strip()[:70]!r}" for o, w in subs)
                  + f"\n    clean: exit {rc0}, intended controls {'pass' if before else 'DO NOT ALL PASS'}"
                  f"\n    intended: {intended}"
                  f"\n    actual detectors ({len(actual)}): {actual}"
                  + (f"\n    MISSING intended: {missing}" if missing else "")
                  + (f"\n    discrepancy (detected but not intended): {extra}" if extra else "")
                  + (f"\n    crash lines: {crash[:2]}" if crash else "")
                  + f"\n    restored: exit {rc2}, intended controls {'pass' if restored else 'DO NOT ALL PASS'}")
    finally:
        shutil.rmtree(tmp)
print(f"faults (repair 9): {n}/{2 * len(FAULTS)} runs detected, with clean positive controls before and after; "
      f"{len(extra_total)} additional detections outside the intended controls")
sys.exit(0 if ok else 1)
