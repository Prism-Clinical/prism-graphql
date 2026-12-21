"""PLAN repair 7 fault injections (artifacts/K1b/PLAN.md X6). Each fault patches an isolated temporary copy of the
pack (composition/ + corpus/). The named control, run alone through `--self-test <control>`, must FAIL by its own
assertion: exit 1, a `FAIL: <control> ` line, and no traceback, syntax error or fixture-setup failure. The unpatched
copy must PASS the same control before (positive control) and after the fault. Runs under python3 -I and -I -O.
usage: python3 -I faults.py docs/superpowers/records/pathway-language"""
import os, shutil, subprocess, sys, tempfile

SRC = sys.argv[1]
REL = os.path.join("composition", "K1b", "check-batches.py")
SUFFIX = '"XD-7([a-e])-(?:0[1-9]|[1-9][0-9]+)"'
FAULTS = [
    ("F01 restore the two-digit grammar", [(SUFFIX, r'"XD-7([a-e])-\d{2}"')], "repair7 P01"),
    ("F02 accept 00", [("(?:0[1-9]|", "(?:0[0-9]|")], "repair7 G rejects XD-7a-00"),
    ("F03 accept 001", [("(?:0[1-9]|", "(?:0{1,2}[1-9]|")], "repair7 G rejects XD-7a-001"),
    ("F04 accept 0100", [("|[1-9][0-9]+)", "|0?[1-9][0-9]+)")], "repair7 G rejects XD-7b-0100"),
    ("F05 accept Unicode decimal digits", [(SUFFIX, r'"XD-7([a-e])-(?:0(?!0)\d|(?!0)\d\d+)"')],
     "repair7 G rejects XD-7b-\u0661\u0660\u0660"),
    ("F06 accept mixed ASCII and non-ASCII digits", [("|[1-9][0-9]+)", r"|[1-9]\d+)")],
     "repair7 G rejects XD-7b-1\u06600"),
    ("F07 accept an invalid originating part",
     [('if not m or row["From part"] != "K1b.7" + m.group(1):', "if not m:")],
     "repair7 G rejects XD-7c-100 in a K1b.7b row"),
    ("F08 ignore duplicate ledger IDs",
     [("for x in sorted({i for i in ids if ids.count(i) > 1}):", "for x in sorted({i for i in ids if ids.count(i) > 2}):")],
     "repair7 N01"),
    ("F09 allow an inherited three-digit row to disappear",
     [("        if not gone:\n            continue\n        if x in under_repair",
       "        if True:\n            continue\n        if x in under_repair")], "repair7 N04"),
    ("F10 ignore a changed identity of a carried-forward row",
     [("                if r[col] != f[1][col]:", "                if False:")], "repair7 N05"),
    ("F11 lose a recorded relationship (triple not required in the file)",
     [("            elif trip not in edge_count:", "            elif False:")], "repair7 N06"),
    ("F12 omitted cross-part relation not reported",
     [("        if a and b and a != b and e not in recorded:", "        if False:")], "repair7 N07"),
    ("F13 accept duplicate relationship triples",
     [("        if len(ids) > 1:\n            E.append(f\"xd: {ids} record the same",
       "        if len(ids) > 2:\n            E.append(f\"xd: {ids} record the same")], "repair7 N02"),
    ("F14 an earlier-part change citing a three-digit ledger ID is not recognized",
     [('current.get(c["XD"], (None, {}))[1]',
       r'current.get(c["XD"] if re.fullmatch(r"XD-7[a-e]-\d{2}", c["XD"]) else None, (None, {}))[1]')],
     "repair7 P04"),
]
BAD = ("Traceback", "unexpected exception", "fixture setup failed", "SyntaxError")


def run(root, flags, only):
    r = subprocess.run([sys.executable, *flags, os.path.join(root, REL), "--self-test", only],
                       capture_output=True, text=True)
    return r.returncode, r.stdout + r.stderr


def outcome(out, control, word):
    """Lines of exactly this control: its name, then a space (so G rejects XD-7a-00 never matches XD-7a-001)."""
    return [l for l in out.splitlines() if l.startswith(f"{word}: {control} ")]


ok, n = True, 0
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
            rc0, out0 = run(root, flags, control)
            before = rc0 == 0 and bool(outcome(out0, control, "PASS")) and not outcome(out0, control, "FAIL")
            open(path, "w", encoding="utf-8").write(text)
            compile(text, path, "exec")
            rc, out = run(root, flags, control)
            fail = outcome(out, control, "FAIL")
            crash = [l for l in out.splitlines() if any(b in l for b in BAD)]
            detected = rc == 1 and bool(fail) and not crash
            open(path, "w", encoding="utf-8").write(orig)
            rc2, out2 = run(root, flags, control)
            restored = rc2 == 0 and bool(outcome(out2, control, "PASS")) and "FAIL" not in out2
            good = before and detected and restored
            ok &= good
            n += good
            print(("PASS" if good else "FAIL") + f": fault [{' '.join(flags)}] {name}\n    intended control: {control}"
                  f"\n    before: exit {rc0}, positive control {'passes' if before else 'DOES NOT PASS'}"
                  f"\n    with fault: exit {rc}, {fail[0][:240] if fail else 'no intended FAIL line'}"
                  + (f"\n    crash lines: {crash[:2]}" if crash else "")
                  + f"\n    restored: exit {rc2}, positive control {'passes' if restored else 'DOES NOT PASS'}")
    finally:
        shutil.rmtree(tmp)
print(f"faults (repair 7): {n}/{2 * len(FAULTS)} runs detected, with clean positive controls before and after")
sys.exit(0 if ok else 1)
