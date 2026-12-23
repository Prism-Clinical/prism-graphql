"""PLAN repair 10 targeted faults (K1b/repair10/EXPECTATIONS.md E). The checkout is cloned into a fresh temporary
directory (so P5/P6 have the real Git history); each fault runs on that clone under `python3 -I` and `-I -O`:
  1. clean: `--self-test repair10` exits 0 with every P control PASS;
  2. fault: the mutation is applied; detected only if every intended control FAILs, every other P control still
     PASSes, the run exits 1, and no line shows a traceback, fixture failure, unexpected exception or syntax error;
  3. restored: the original file is written back and step 1 passes again.
usage: python3 -I faults.py CHECKOUT   (a Git checkout of the candidate)"""
import os, shutil, subprocess, sys, tempfile

SRC = os.path.abspath(sys.argv[1])
REL = os.path.join("docs", "superpowers", "records", "pathway-language", "composition", "K1b", "check-batches.py")
P = [f"P{n}" for n in range(1, 10)]
FAULTS = [
    ("F01 logical pack vs physical Git top level restored (covers F02: the temporary fixture runs the same scope_cli)",
     ["    rel = os.path.relpath(os.path.realpath(PACK), os.path.realpath(top))\n",
      "    rel = os.path.relpath(PACK, top)\n"], ["P2", "P4", "P6", "P7", "P8"]),
    ("F03a the scope CLI no longer prints Git's stderr",
     ['        for l in (getattr(e, "stderr", None) or "").strip().splitlines()[-3:]:\n',
      "        for l in []:\n"], ["P9"]),
    ("F03b the harness drops the harness-failure detail for exits outside 0/1",
     ["    if rc not in (0, 1):\n        tail", "    if False:\n        tail"], ["P9"]),
]
BAD = ("Traceback", "unexpected exception", "fixture setup failed", "SyntaxError")


def run(path, flags):
    r = subprocess.run([sys.executable, *flags, path, "--self-test", "repair10"], capture_output=True, text=True)
    out = r.stdout + r.stderr
    res = {}
    for l in out.splitlines():
        for word in ("PASS", "FAIL"):
            if l.startswith(f"{word}: repair10 "):
                res[l[len(word) + 11:].split(" ", 1)[0]] = word
    return r.returncode, res, out


ok, n = True, 0
tmp = tempfile.mkdtemp(prefix="r10-fault-")
try:
    clone = os.path.join(tmp, "repo")
    subprocess.run(["git", "clone", "-q", SRC, clone], check=True)
    subprocess.run(["git", "-C", clone, "checkout", "-q", "--detach",
                    subprocess.run(["git", "-C", SRC, "rev-parse", "HEAD"], capture_output=True, text=True,
                                   check=True).stdout.strip()], check=True)
    path = os.path.join(clone, REL)
    orig = open(path, encoding="utf-8").read()
    for name, (old, new), intended in FAULTS:
        if orig.count(old) != 1:
            raise SystemExit(f"fault '{name}': target occurs {orig.count(old)} times")
        for flags in (["-I"], ["-I", "-O"]):
            rc0, res0, _ = run(path, flags)
            before = rc0 == 0 and all(res0.get(c) == "PASS" for c in P)
            open(path, "w", encoding="utf-8").write(orig.replace(old, new))
            rc, res, out = run(path, flags)
            open(path, "w", encoding="utf-8").write(orig)
            crash = [l for l in out.splitlines() if any(b in l for b in BAD)]
            failed = sorted((c for c in P if res.get(c) == "FAIL"), key=lambda c: int(c[1:]))
            detected = rc == 1 and failed == intended and all(res.get(c) == "PASS" for c in P if c not in intended) \
                and not crash
            rc2, res2, _ = run(path, flags)
            restored = rc2 == 0 and all(res2.get(c) == "PASS" for c in P)
            good = before and detected and restored
            ok &= good
            n += good
            print(("PASS" if good else "FAIL") + f": fault [{' '.join(flags)}] {name}"
                  f"\n    mutation: {old.strip()!r} -> {new.strip()!r}"
                  f"\n    clean: exit {rc0}, P1-P9 {'pass' if before else 'DO NOT ALL PASS'}"
                  f"\n    intended: {intended}; failed: {failed}; fault run exit {rc}"
                  + (f"\n    crash lines: {crash[:2]}" if crash else "")
                  + f"\n    restored: exit {rc2}, P1-P9 {'pass' if restored else 'DO NOT ALL PASS'}")
finally:
    shutil.rmtree(tmp, ignore_errors=True)
print(f"faults (repair 10): {n}/{2 * len(FAULTS)} runs detected exactly, with clean controls before and after")
sys.exit(0 if ok else 1)
