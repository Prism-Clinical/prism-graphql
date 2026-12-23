"""PLAN repair 10: the Repair 9 review F3 reproduction (reviews/K1b/PLAN.md, 2026-12-23), on genuine filesystem
aliases. Run from anywhere; COMPOSITION is a checkout's composition directory (physical path).
  1. --self-test 'repair9 G01' with TMPDIR a symlink alias, then with TMPDIR its physical target;
  2. --scope PLAN ae18b8ef f44065c1 through a symlink to the pack, then through the physical pack;
  3. the underlying Git call: the repository-relative path the checker computes (logical pack vs physical Git top
     level) given to `git ls-tree`, with its exit status and stderr.
Every mutation is in a fresh temporary directory; temporary paths print as <tmp>.
usage: python3 -I reproduce-f3.py COMPOSITION"""
import os, re, shutil, subprocess, sys, tempfile

COMP = os.path.abspath(sys.argv[1])
d = tempfile.mkdtemp(prefix="r10-repro-")
os.mkdir(os.path.join(d, "physical"))
os.symlink(os.path.join(d, "physical"), os.path.join(d, "alias"))
os.symlink(COMP, os.path.join(d, "pack"))
PHYS = os.path.realpath(os.path.join(d, "physical"))
TOP = subprocess.run(["git", "-C", COMP, "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()


def norm(s):
    for a, b in ((COMP, "<composition>"), (os.path.realpath(d), "<tmp>"), (d, "<tmp>"), (TOP, "<top>")):
        s = s.replace(a, b) if a else s
    return re.sub(r"r10-repro-[A-Za-z0-9_]+", "r10-repro-*", re.sub(r"/[^\s'\":]*?r9-git-[^\s'\":]*", "<r9-git tmp>", s))
print(f"python {sys.version.split()[0]} on {sys.platform}")
print(f"alias is a symlink: {os.path.islink(os.path.join(d, 'alias'))}; pack is a symlink: "
      f"{os.path.islink(os.path.join(d, 'pack'))}")


def run(label, argv, env=None):
    r = subprocess.run(argv, capture_output=True, text=True, cwd=COMP, env=dict(os.environ, **(env or {})))
    keep = [l for l in (r.stdout + r.stderr).splitlines()
            if l.startswith(("PASS: repair9 G01", "FAIL: repair9 G01", "self-test:", "scope", "ERROR:", "error:",
                             "fatal:", "  stderr:", "  git"))]
    print(f"\n[{label}] exit {r.returncode}")
    for l in keep:
        print("  " + norm(l)[:400])
    return r.returncode


rc = {}
py = [sys.executable, "-I"]
rc["selftest_alias"] = run("TMPDIR=<alias> --self-test 'repair9 G01'", py + ["K1b/check-batches.py", "--self-test",
                           "repair9 G01"], {"TMPDIR": os.path.join(d, "alias")})
rc["selftest_physical"] = run("TMPDIR=<physical> --self-test 'repair9 G01'", py + ["K1b/check-batches.py",
                              "--self-test", "repair9 G01"], {"TMPDIR": PHYS})
rc["scope_alias"] = run("<pack alias>/K1b/check-batches.py --scope PLAN ae18b8ef f44065c1",
                        py + [os.path.join(d, "pack", "K1b", "check-batches.py"), "--scope", "PLAN", "ae18b8ef",
                              "f44065c1"])
rc["scope_physical"] = run("K1b/check-batches.py --scope PLAN ae18b8ef f44065c1",
                           py + ["K1b/check-batches.py", "--scope", "PLAN", "ae18b8ef", "f44065c1"])

# the underlying Git failure: what scope_cli computes for an aliased pack
alias_pack = os.path.join(d, "pack")
top = subprocess.run(["git", "-C", alias_pack, "rev-parse", "--show-toplevel"], capture_output=True,
                     text=True).stdout.strip()
for label, pack in (("logical pack (as submitted)", alias_pack), ("physical pack", os.path.realpath(alias_pack))):
    rel = os.path.relpath(pack, top)
    r = subprocess.run(["git", "-C", top, "ls-tree", "-r", "--name-only", "f44065c1", rel], capture_output=True,
                       text=True)
    print(f"\n[git ls-tree f44065c1 <rel>, {label}] rel={norm(rel)[:200]!r} exit {r.returncode}; "
          f"{len(r.stdout.splitlines())} paths; stderr: {norm(r.stderr.strip())[:300]!r}")
shutil.rmtree(d, ignore_errors=True)
print("\nsummary: " + ", ".join(f"{k} exit {v}" for k, v in rc.items()))
