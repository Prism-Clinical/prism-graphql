"""PLAN repair 8 fault injections (K1b/repair8/EXPECTATIONS.md G; artifacts/K1b/PLAN.md Repair 8). Each fault
patches an isolated temporary copy of the pack (composition/ + corpus/). The named control, run through
`--self-test <control>`, must FAIL by its own assertion: exit 1, a `FAIL: <control>` line, and no traceback, syntax
error, fixture-setup failure or unexpected exception. The unpatched copy must PASS the same control before (positive
control) and after the fault. Runs under python3 -I and -I -O.
usage: python3 -I faults.py docs/superpowers/records/pathway-language"""
import os, shutil, subprocess, sys, tempfile

SRC = sys.argv[1]
REL = os.path.join("composition", "K1b", "check-batches.py")
REC = 'REC_NUM = r"(?:00[1-9]|0[1-9][0-9]|[1-9][0-9]{2,})"'
GRP = 'GRP_NUM = r"(?:0[1-9]|[1-9][0-9]+)"'
KEY = "    return (len(digits), digits)"
BLK = r'-R({REC_NUM})\s*[–-]\s*[A-Z0-9]+-R({REC_NUM})"'
CHG = 'rf"C-7{p[-1]}-{CHG_NUM}"'
FAULTS = [
    ("F01 ledger block parser back to three digits", [(BLK, r'-R(\d{3})\s*[–-]\s*[A-Z0-9]+-R(\d{3})"')],
     "repair8 unit block parses `HDP-R600–HDP-R1399`"),
    ("F02 record suffix admits 000", [(REC, REC.replace("(?:00[1-9]|", "(?:00[0-9]|"))],
     "repair8 unit record rejects HDP-R000"),
    ("F03 record suffix admits one leading zero on widened IDs", [(REC, REC.replace("|[1-9][0-9]{2,})", "|0?[1-9][0-9]{2,})"))],
     "repair8 unit record rejects HDP-R0999"),
    ("F04 record suffix uses Unicode decimal digits", [(REC, r'REC_NUM = r"(?:00[1-9]|0[1-9]\d|(?!0)\d{3,})"')],
     r"repair8 unit record rejects HDP-R\u0661\u0662\u0663"),
    ("F05 group suffix admits 00", [(GRP, GRP.replace("(?:0[1-9]|", "(?:0[0-9]|"))],
     "repair8 unit group rejects HDP-G00"),
    ("F06 records-file group identity back to two digits",
     [('rf"{re.escape(str(pre))}-G{GRP_NUM}"', r'rf"{re.escape(str(pre))}-G\d{{2}}"')],
     "repair8 P11 groups G99 (K1b.7b) and G100 (K1b.7c)"),
    ("F07 change ID back to two digits", [(CHG, r'rf"C-7{p[-1]}-\d{{2}}"')],
     "repair8 P12 earlier-part changes C-7c-100 and C-7c-101"),
    ("F08 change suffix admits 00", [("CHG_NUM = GRP_NUM", 'CHG_NUM = r"(?:0[0-9]|[1-9][0-9]+)"')],
     "repair8 unit change rejects C-7c-00"),
    ("F09 change ID ignores the declaring part", [(CHG, 'rf"C-7[a-e]-{CHG_NUM}"')],
     "repair8 N07 change id C-7d-100 declared by K1b.7c"),
    ("F10 ordering by plain string (digit count dropped)", [(KEY, "    return (0, digits)")],
     "repair8 unit order across widths (10 seeded shuffles; groups; change IDs)"),
    ("F11 comparison through int()", [(KEY, "    return (len(digits), int(digits))")],
     "repair8 unit int-limit: 5,001-digit ownership and order under int_max_str_digits 640"),
    ("F12 ownership by the last three digits", [(KEY, "    return (3, digits[-3:])")],
     "repair8 unit owner HDP-R1100 -> K1b.7c"),
    ("F13 records-file block membership check removed",
     [('        if rec_key(rid) and not in_block(L[p]["block"], rid):', "        if False:")],
     "repair8 N01 K1b.7c record HDP-R1400 outside its block"),
    ("F14 records-file record identity back to three digits",
     [('rf"{re.escape(str(pre))}-R{REC_NUM}"', r'rf"{re.escape(str(pre))}-R\d{{3}}"')],
     "repair8 P03 K1b.7c record R1100"),
    ("F15 planning scope: frozen ledger-row rule removed",
     [('            if code(old[3]) not in ("—", ""):', "            if False:")],
     "repair8 scope planning changes the K1b.7a block (row with a region SHA-256)"),
    ("F16 planning scope: source-lines rule removed", [("            if old[1] != new[1]:", "            if False:")],
     "repair8 scope planning changes a part's source lines (K1b.7c Lines cell)"),
    ("F17 later-reference old target judged by its last three digits",
     [("if not in_block(blk, old) else", 'if not in_block(blk, "HDP-R" + old[-3:]) else')],
     "repair8 N09 update retiring HDP-R1231 (K1b.7c's block) in K1b.7b's table"),
    ("F18 overlapping blocks accepted (start equal to the previous end)", [("b[0] <= prev", "b[0] < prev")],
     "repair8 N12 ledger block K1b.7c `HDP-R599..HDP-R1399`"),
    ("F19 alias block ends accepted (one leading zero)",
     [(BLK, r'-R(0?{REC_NUM})\s*[–-]\s*[A-Z0-9]+-R(0?{REC_NUM})"')],
     "repair8 N12 ledger block K1b.7c `HDP-R0600..HDP-R1399`"),
    ("F20 duplicate change IDs accepted",
     [('else "duplicate change id" if cid in seen_c', 'else "duplicate change id" if False')],
     "repair8 N08 duplicate change id C-7c-100"),
]
BAD = ("Traceback", "unexpected exception", "fixture setup failed", "SyntaxError")


def run(root, flags, only):
    r = subprocess.run([sys.executable, *flags, os.path.join(root, REL), "--self-test", only],
                       capture_output=True, text=True)
    return r.returncode, r.stdout + r.stderr


def outcome(out, control, word):
    """Lines of exactly this control: the name alone, or the name followed by ' -> detail'."""
    return [l for l in out.splitlines() if l == f"{word}: {control}" or l.startswith(f"{word}: {control} ")]


ok, n = True, 0
for name, subs, control in FAULTS:
    tmp = tempfile.mkdtemp()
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
print(f"faults (repair 8): {n}/{2 * len(FAULTS)} runs detected, with clean positive controls before and after")
sys.exit(0 if ok else 1)
