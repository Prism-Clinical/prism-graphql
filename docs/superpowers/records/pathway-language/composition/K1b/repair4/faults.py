"""PLAN repair 4 fault injections (request §9). Each fault is applied to an isolated temporary copy of the pack
(composition/ + corpus/); the intended control must FAIL through its assertion (not a crash, a syntax error or a
fixture-setup error), and the unmodified copy must PASS the same controls. Runs under python3 -I and -I -O.
usage: python3 -I faults.py docs/superpowers/records/pathway-language
Results are recorded in artifacts/K1b/PLAN.md, Repair 4, U7."""
import os, re, shutil, subprocess, sys, tempfile

SRC = sys.argv[1]
REL = os.path.join("composition", "K1b", "check-batches.py")
FAULTS = [
    ("restore the old boundary assumption (extent = the submitting part's end)",
     [('    ctx["extent"] = extent = max((rng[p][1] for p in PARTS if content(p)), default=0)',
       '    ctx["extent"] = extent = rng[submitting][1] if submitting else '
       'max((rng[p][1] for p in PARTS if content(p)), default=0)')],
     "repair4 F1 earlier repair with multiple later parts"),
    ("restore whole-object relationship comparison",
     [('            elif trip not in edge_count:',
       '            elif {"type": row["Relation"], "target": t} not in by_id[o].get("relations", []):')],
     "repair4 F2 relation with an optional note"),
    ("disable duplicate-row detection (set semantics)",
     [('            recorded.setdefault(trip, []).append(xid)', '            recorded[trip] = [xid]')],
     "repair4 F2 two rows record the same relation"),
    ("disable carry-forward identity protection",
     [('                if r[col] != f[1][col]:', '                if False:')],
     "repair4 F2 reused ID with unrelated evidence"),
    ("remove exact change authorization (origin binding)",
     [('if rid not in (o, t)', 'if False')],    # repair 5 moved the origin binding to the endpoint check
     "repair4 F3 wrong record"),
    ("permit unrelated patterns",
     [('        if not required(full):', '        if False:')],    # repair 5: was "if not derived_now:"
     "repair4 F3 unrelated derived pattern"),
    ("remove header enforcement",
     [('        if have.get(k) != want[k]:', '        if False:')],
     "repair4 F4 wrong schema and protocol (r2)"),
    ("permit a self-consistent wrong prefix",
     [('    for k in want:', '    for k in [k for k in want if k != "idPrefix"]:'),
      ('    pre = want["idPrefix"]', '    pre = have.get("idPrefix")')],
     "repair4 F4 consistently replaced prefix"),
    ("remove citation-verified",
     [('"forward-citation": {"open", "citation-verified", "defect"}', '"forward-citation": {"open", "defect"}')],
     "repair4 F5 successful verification"),
    ("suppress an unrelated citation error (any citation beyond the extent excused)",
     [('            if a > extent_end and (r.get("id"), cid, (a, b)) in forward_open:',
       '            if a > extent_end:')],
     "repair4 F5 another condition with an invalid citation"),
    ("permit premature final acceptance",
     [('    if sa == "accepted" and not all(acc_now(v, p) for p in PARTS):',
       '    if False:')],
     "e2e skip aggregate accepted while K1b.7e is in review"),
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
print(f"faults: {sum(1 for r in rows if r[3] and r[4])}/{len(rows)} runs detected and restored")
sys.exit(0 if ok else 1)
