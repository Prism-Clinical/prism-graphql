"""PLAN repair 9: reproduce the Repair 8 review findings F1 and F2 (reviews/K1b/PLAN.md, ae18b8ef) on disposable
clones of a given commit. Nothing is written to the repository the clone is made from.

usage: python3 -I reproduce-findings.py <repository> <commit>
  e.g. python3 -I reproduce-findings.py . b4a0f3228d133176f2907bd66464e220702bf389   (before: Repair 8 submission)
       python3 -I reproduce-findings.py . <Repair 9 candidate>                        (after)

F1  'HDP-R230–HDP-R599' -> 'HDP-R230–XYZ-R599' in K1b/TRACKER.md and K1b/prompts/K1b.7b.md (both, so the prompt
    agrees); then the tracker alone (prompt consistency) and the C01 pin, to tell the three mechanisms apart.
F2  only the K1b.7b ledger row's empty region-digest cell '—' -> 64 ASCII zeros, committed locally in the clone;
    the reviewer's four commands from the composition directory."""
import os, re, subprocess, sys, tempfile

REPO, COMMIT = sys.argv[1], sys.argv[2]
COMP = os.path.join("docs", "superpowers", "records", "pathway-language", "composition")


def sh(*a, cwd=None):
    return subprocess.run(list(a), cwd=cwd, capture_output=True, text=True)


def clone():
    d = tempfile.mkdtemp(prefix="r9-repro-")
    r = sh("git", "clone", "-q", "--no-hardlinks", os.path.abspath(REPO), os.path.join(d, "repo"))
    assert r.returncode == 0, r.stderr
    root = os.path.join(d, "repo")
    assert sh("git", "-C", root, "checkout", "-q", COMMIT).returncode == 0
    sh("git", "-C", root, "config", "user.name", "repro")
    sh("git", "-C", root, "config", "user.email", "repro@localhost")
    return root, os.path.join(root, COMP)


def edit(comp, rel, old, new, count=1):
    """Replace old by new; count None = every occurrence (at least one)."""
    p = os.path.join(comp, rel)
    s = open(p, encoding="utf-8").read()
    assert s.count(old) == count if count is not None else s.count(old) >= 1, (rel, old, s.count(old))
    open(p, "w", encoding="utf-8").write(s.replace(old, new))


def run(comp, *args):
    r = sh(sys.executable, "-I", "K1b/check-batches.py", *args, cwd=comp)
    lines = (r.stdout + r.stderr).strip().splitlines()
    keep = [x for x in lines if x.startswith(("ERROR", "PASS", "FAIL", "scope", "check-batches", "self-test"))]
    print(f"  $ python3 -I K1b/check-batches.py {' '.join(args)}   -> exit {r.returncode}")
    for x in keep[-8:]:
        print("    " + x)
    return r.returncode


print(f"reproduce-findings at {COMMIT[:12]}")
F1_OLD, F1_NEW = "`HDP-R230–HDP-R599`", "`HDP-R230–XYZ-R599`"
print("F1a both tracker ledger and K1b.7b prompt edited (matching metadata): ordinary check")
root, comp = clone()
edit(comp, "K1b/TRACKER.md", F1_OLD, F1_NEW)
edit(comp, "K1b/prompts/K1b.7b.md", F1_OLD, F1_NEW, count=None)
f1a = run(comp)
print("F1b same edit: the C01 allocation pin (self-test of the real pack)")
f1b = run(comp, "--self-test", "C01 real")
print("F1c tracker ledger edited alone (prompt keeps HDP-R599): ordinary check")
root, comp = clone()
edit(comp, "K1b/TRACKER.md", F1_OLD, F1_NEW)
f1c = run(comp)

print("F2 K1b.7b ledger digest cell '—' -> 64 zeros, committed locally")
root, comp = clone()
t = open(os.path.join(comp, "K1b/TRACKER.md"), encoding="utf-8").read()
row = next(x for x in t.splitlines() if x.startswith("| K1b.7b | 383–550 |"))
assert row.rstrip().endswith("| — |"), row
edit(comp, "K1b/TRACKER.md", row, row.rstrip()[:-len("— |")] + "0" * 64 + " |")
assert sh("git", "-C", root, "commit", "-qam", "disposable F2 mutation").returncode == 0
f2 = [run(comp, "--scope", "PLAN", "0f014d47", "HEAD"), run(comp), run(comp, "--self-test", "C01 real"),
      run(comp, "--self-test", "C02 --digest")]
print(f"summary: F1a ordinary exit {f1a}, F1b C01 exit {f1b}, F1c one-sided exit {f1c}; "
      f"F2 scope/check/C01/C02 exits {f2}")
