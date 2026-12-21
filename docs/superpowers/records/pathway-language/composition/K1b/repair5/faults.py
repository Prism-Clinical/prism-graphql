"""PLAN repair 5 fault injections (request §7, K1b/repair5/EXPECTATIONS.md "Faults"). Each fault is applied to an
isolated temporary copy of the pack (composition/ + corpus/); the named control must FAIL through its own assertion
(not a crash, a syntax error or a fixture-setup error), and the unmodified copy must PASS the same control. Runs
under python3 -I and -I -O. The repair 4 suite (K1b/repair4/faults.py) is kept and run separately.
usage: python3 -I faults.py docs/superpowers/records/pathway-language
Results are recorded in artifacts/K1b/PLAN.md, Repair 5, V7."""
import os, re, shutil, subprocess, sys, tempfile

SRC = sys.argv[1]
REL = os.path.join("composition", "K1b", "check-batches.py")
FAULTS = [
    ("F01 restore the origin-only rule for pattern declarations",
     [('"only on its origin)" if field == "relations" and rid != o', '"only on its origin)" if rid != o')],
     "repair5 R1-1 alternative-to"),
    ("F02 accept any declared target pattern (no endpoint proof)",
     [('        if rid == o and xid not in [x for x, _ in rel_decl.get(rid, [])]:',
       '        if rid != o:\n            ctx["strip"][tp].append((rid, "patterns", pat))\n            continue\n'
       '        if rid == o and xid not in [x for x, _ in rel_decl.get(rid, [])]:')],
     "repair5 R1-6 wrong target pattern"),
    ("F03 permit an origin-only (source-only) pattern on a target",
     [('if rid != o and typ not in PARTICIPATION else None', 'if False else None')],
     "repair5 R1-10 origin-only"),
    ("F04 remove the exact XD relation attribution run",
     [('        elif not required(cited):', '        elif False:')],
     "repair5 R2-4 dependent-decisions attributed to refines"),
    ("F05 restore the collective-only proof (every relation kept in the attribution run)",
     [('        cited = json.loads(json.dumps(before))', '        cited = json.loads(json.dumps(full))')],
     "repair5 R2-17 combined with the obligations swapped"),
    ("F06 reject valid redundant relations (removing the cited relation alone must remove the pattern)",
     [('        elif not required(cited):',
       '        elif not required(cited) or required(dict(full, requirements=[dict(r, relations=[x for x in '
       'r["relations"] if x != stored[0]]) if isinstance(r, dict) and r.get("id") == o else r '
       'for r in full["requirements"]])):')],
     "repair5 R2-2 two relations derive one pattern"),
    ("F07 allow a pre-existing pattern to be declared as new (no before-additions run)",
     [('        elif required(before):', '        elif False:')],
     "repair5 R2-10 existing pattern redeclared"),
    ("F08 permit a borrowed obligation on the same record (attribution skipped when the record has several)",
     [('        elif not required(cited):',
       '        elif not required(cited) and len({x for _, _, r2, _, x, _, _ in pat_decl if r2 == rid}) < 2:')],
     "repair5 R2-7 borrowed obligation on the same record"),
    ("F09 strip an unauthorized pattern before digest comparison",
     [('            E.append(f"changes: {artifact_path(p)} {cid}: {why}")\n            continue',
       '            E.append(f"changes: {artifact_path(p)} {cid}: {why}")\n'
       '            if field == "patterns" and tp:\n                ctx["strip"][tp].append((rid, field, val))\n'
       '            continue')],
     "repair5 R1-10 origin-only"),
    ("F10 restore a successful --digest exit on an identity error",
     [('              file=sys.stderr)\n        return 1', '              file=sys.stderr)\n        return 0')],
     "repair5 O1-2 schema"),
    ("F11 emit the authoritative digest despite a relevant error",
     [('              file=sys.stderr)\n        return 1', '              file=sys.stderr)\n        print(dg)\n        return 1')],
     "repair5 O1-2 schema"),
    ("F12 withhold a valid digest because its ledger entry is not yet written",
     [('    bad = probs + [e for e in errs if e.startswith(("changes:", "updates:", "identity:"))]',
       '    bad = probs + [e for e in errs if e.startswith(("changes:", "updates:", "identity:"))] + (\n'
       '        [] if re.fullmatch(r"[0-9a-f]{64}", v["parts"][part]["digest"]) else ["ledger digest not yet recorded"])')],
     "repair5 O1-11 initial submission"),
]
BAD = ("Traceback", "unexpected exception", "fixture setup failed", "SyntaxError")


def run(root, flags, only):
    r = subprocess.run([sys.executable, *flags, os.path.join(root, REL), "--self-test", only],
                       capture_output=True, text=True)
    return r.returncode, r.stdout + r.stderr


ok = True
rows = []
for name, subs, control in FAULTS:
    tmp = tempfile.mkdtemp()
    try:
        root = os.path.join(tmp, "pl")
        for d in ("composition", "corpus"):
            shutil.copytree(os.path.join(SRC, d), os.path.join(root, d))
        path = os.path.join(root, REL)
        orig = open(path, encoding="utf-8").read()
        text = orig
        for old, new in subs:
            if text.count(old) != 1:
                raise SystemExit(f"fault '{name}': target occurs {text.count(old)} times")
            text = text.replace(old, new)
        for flags in (["-I"], ["-I", "-O"]):
            open(path, "w", encoding="utf-8").write(text)
            compile(text, path, "exec")
            rc, out = run(root, flags, control)
            fail = [l for l in out.splitlines() if l.startswith("FAIL: ") and control in l]
            crash = [l for l in out.splitlines() if any(b in l for b in BAD)]
            detected = rc == 1 and bool(fail) and not crash
            open(path, "w", encoding="utf-8").write(orig)
            rc2, out2 = run(root, flags, control)
            passed = [l for l in out2.splitlines() if l.startswith("PASS: ") and control in l]
            restored = rc2 == 0 and bool(passed) and "FAIL" not in out2
            good = detected and restored
            ok &= good
            rows.append((name, " ".join(flags), control, detected, restored, fail[0][:230] if fail else out[-300:]))
            print(("PASS" if good else "FAIL") + f": fault [{' '.join(flags)}] {name}\n    intended control: {control}"
                  f"\n    with fault: exit {rc}, {fail[0][:230] if fail else 'no intended FAIL line'}"
                  + (f"\n    crash lines: {crash[:2]}" if crash else "")
                  + f"\n    restored: exit {rc2}, {len(passed)} intended control(s) pass")
    finally:
        shutil.rmtree(tmp)
print(f"faults (repair 5): {sum(1 for r in rows if r[3] and r[4])}/{len(rows)} runs detected and restored")
sys.exit(0 if ok else 1)
