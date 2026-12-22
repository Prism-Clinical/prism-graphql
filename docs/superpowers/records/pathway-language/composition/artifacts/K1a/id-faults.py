#!/usr/bin/env python3
"""K1a identifier capacity amendment: fault injection (expectations: id-expectations.md §7).

Usage: id-faults.py CHECKER id-expectations.json

For each fault: copy CHECKER to a fresh temporary directory, apply one exact text
change (the anchor must occur exactly once), confirm the copy compiles, run
id-controls.py against it and require every named control to FAIL. Then run the
checker's own self-test on the copy for evidence. The working checker must stay
byte-identical, and the full control campaign must pass on it before and after.
Run under `python3 -O` to repeat everything optimized.
"""
import hashlib
import py_compile
import re
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
RN = 'REC_NUM = r"(?:00[1-9]|0[1-9][0-9]|[1-9][0-9]{2,})"'
GN = 'GRP_NUM = r"(?:0[1-9]|[1-9][0-9]+)"'
KEY = "return (len(s), s)"
ORD = 'keys = [id_key(x) for x in ids if re.fullmatch(rf"[A-Z0-9]+-R{REC_NUM}", x)]'
REC = 're.fullmatch(rf"{prefix}-R{REC_NUM}", rid)'
FAULTS = [
    ("F01", "record suffix capped at three digits", RN, 'REC_NUM = r"(?:00[1-9]|0[1-9][0-9]|[1-9][0-9]{2})"',
     ["RA-1000("]),
    ("F02", "group suffix capped at two digits", GN, 'GRP_NUM = r"(?:0[1-9]|[1-9][0-9])"', ["GA-100("]),
    ("F03", "000 accepted", RN, 'REC_NUM = r"(?:000|00[1-9]|0[1-9][0-9]|[1-9][0-9]{2,})"', ["RR02 "]),
    ("F04", "00 accepted (groups)", GN, 'GRP_NUM = r"(?:00|0[1-9]|[1-9][0-9]+)"', ["GR01 "]),
    ("F05", "extra leading zeros accepted", RN, 'REC_NUM = r"(?:00[1-9]|0[1-9][0-9]|0*[1-9][0-9]{2,})"',
     ["RR08 ", "RR09 ", "RR10 "]),
    ("F06", "under-width records accepted", RN, 'REC_NUM = r"(?:[1-9][0-9]?|00[1-9]|0[1-9][0-9]|[1-9][0-9]{2,})"',
     ["RR03 ", "RR05 "]),
    ("F07", "any Unicode digit accepted", RN, r'REC_NUM = r"(?:00(?!0)\d|0(?!0)\d\d|(?!0)\d{3,})"', ["RR14 "]),
    ("F08", "non-ASCII digits after an ASCII leading digit", RN, r'REC_NUM = r"(?:00[1-9]|0[1-9][0-9]|[1-9]\d{2,})"',
     ["RR18 "]),
    ("F09", "IDs compared as plain strings", KEY, "return s", ["X05 ", "X06 "]),
    ("F10", "order check skips IDs of four or more digits", ORD,
     ORD.replace("-R{REC_NUM}", "-R[0-9]{{3}}"), ["X05 ", "X08 "]),
    ("F11", "duplicate check skips widened record IDs", "if rid in ids:",
     'if rid in ids and len(rid.rsplit("-R", 1)[-1]) <= 3:', ["X01 "]),
    ("F12", "duplicate check skips widened group IDs", "if gid in out:",
     'if gid in out and len(gid.rsplit("-G", 1)[-1]) <= 2:', ["X02 "]),
    ("F13", "relation rejected when endpoint widths differ", "if tgt not in ids:",
     "if tgt not in ids or len(tgt) != len(str(rid)):", ["X13 "]),
    ("F14", "unknown widened target accepted", "if tgt not in ids:",
     'if tgt not in ids and len(tgt.rsplit("-R", 1)[-1]) <= 3:', ["X17 "]),
    ("F15", "mixed-width group sets reject the wider references", "if g not in groups:",
     "if g not in groups or len({len(x) for x in groups}) > 1 and len(g) != min(len(x) for x in groups):",
     ["X19 "]),
    ("F16", "undeclared widened group accepted", "if g not in groups:",
     'if g not in groups and len(g.rsplit("-G", 1)[-1]) <= 2:', ["X20 "]),
    ("F17", "order key truncated to three digits", KEY, "return (len(s), s[:3])", ["X08 "]),
    ("F18", "record ID normalized before the format check", "        rid = r.get(\"id\")\n        if isinstance",
     "        rid = r.get(\"id\")\n        rid = re.sub(r\"-R0+(?=[1-9][0-9]{2})\", \"-R\", rid) "
     "if isinstance(rid, str) else rid\n        if isinstance", ["RR10 "]),
    ("F19", "order key restored to int()", KEY, "return int(s)", ["RA-100000000000…(5001d)"]),
    ("F20", "record check accepts any prefix", REC, REC.replace("{prefix}", "[A-Z][A-Z0-9]*"), ["RP00 "]),
    ("F21", "widened IDs dropped from relation participation", "if t in part:",
     'if t in part and re.fullmatch(r"[A-Z0-9]+-R[0-9]{3}", str(info["id"])):', ["X14 "]),
    ("F22", "group reference normalized before lookup", "            if g is None:\n                continue\n",
     "            if g is None:\n                continue\n            g = re.sub(r\"-G0+(?=[1-9][0-9])\", \"-G\", g)\n",
     ["X22 "]),
]


def controls(checker, exp):
    flags = ["-I"] + ["-O"] * sys.flags.optimize
    p = subprocess.run([sys.executable, *flags, str(HERE / "id-controls.py"), str(checker), str(exp)],
                       capture_output=True, text=True, encoding="utf-8")
    return p


def self_test(checker):
    flags = ["-I"] + ["-O"] * sys.flags.optimize
    p = subprocess.run([sys.executable, *flags, str(checker), "--self-test"], capture_output=True, text=True,
                       encoding="utf-8")
    return [ln for ln in p.stdout.splitlines() if ln.startswith("FAIL")], p.stdout.strip().splitlines()[-1:]


def main(checker, exp):
    checker = Path(checker).resolve()
    src = checker.read_text(encoding="utf-8")
    before = hashlib.sha256(src.encode()).hexdigest()
    mode = "-O" if sys.flags.optimize else "normal"
    pos = controls(checker, exp)
    ok_pos = pos.returncode == 0
    print(f"positive campaign before ({mode}): {pos.stdout.strip().splitlines()[-1]}")
    detected = 0
    for fid, what, old, new, want in FAULTS:
        if src.count(old) != 1:
            print(f"FAIL {fid}: anchor occurs {src.count(old)} times")
            continue
        with tempfile.TemporaryDirectory() as t:
            cp = Path(t) / "c" / "artifacts" / "K1" / "check-records.py"  # depth: the checker reads HERE.parents[2]
            cp.parent.mkdir(parents=True)
            cp.write_text(src.replace(old, new), encoding="utf-8")
            py_compile.compile(str(cp), doraise=True)
            p = controls(cp, exp)
            fails = [ln for ln in p.stdout.splitlines() if ln.startswith("FAIL ")]
            hit = [w for w in want if any(ln[5:].startswith(w) for ln in fails)]
            st_fail, st_last = self_test(cp)
        ran = re.search(r"^id-controls: \d+/\d+ controls as expected", p.stdout, re.M) is not None
        ok = ran and hit == want and p.returncode == 1
        detected += ok
        tb = sum("TRACEBACK" in ln for ln in fails)
        print(f"{'PASS' if ok else 'FAIL'} {fid} ({what}): intended {want} failed: {hit}; "
              f"{len(fails)} control(s) failed in all{f', {tb} with traceback' if tb else ''}; "
              f"checker self-test on the copy: {st_last[0] if st_last else '?'} "
              f"({sum(' ids ' in ln for ln in st_fail)} ids control(s) failed)")
        for ln in fails[:3]:
            print("     ", ln[:150])
    after = hashlib.sha256(checker.read_bytes()).hexdigest()
    pos2 = controls(checker, exp)
    print(f"positive campaign after ({mode}): {pos2.stdout.strip().splitlines()[-1]}")
    print(f"working checker byte-identical: {before == after} ({after})")
    print(f"id-faults ({mode}): {detected}/{len(FAULTS)} faults detected by their intended controls")
    return 0 if detected == len(FAULTS) and ok_pos and pos2.returncode == 0 and before == after else 1


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print(__doc__, file=sys.stderr)
        sys.exit(2)
    sys.exit(main(sys.argv[1], sys.argv[2]))
