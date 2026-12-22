"""PLAN repair 8 compatibility snapshot (artifacts/K1b/PLAN.md Repair 8). Prints, in a fixed order and with no
timing or temporary paths, every result that must not change across the repair except where EXPECTATIONS.md
section E names a change: corpus hashes, method-lock hashes, the accepted checker on the seven complete records
files and the partial eighth, check-batches (plain, --next, --digest/--partial for K1b.7a and K1b.7b), K1a
identifier controls and check-pack.
usage: python3 -I compat.py docs/superpowers/records/pathway-language > out.txt"""
import hashlib, json, os, re, subprocess, sys

ROOT = sys.argv[1]
K = os.path.join(ROOT, "composition")
PY = [sys.executable, "-I"]


def run(*a):
    r = subprocess.run([*PY, *a], capture_output=True, text=True)
    out = (r.stdout + r.stderr).replace(os.path.abspath(ROOT) + os.sep, "").replace(ROOT + os.sep, "")
    return r.returncode, out


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


man = json.load(open(os.path.join(ROOT, "corpus", "manifest.json"), encoding="utf-8"))
files = man["files"]
items = files.items() if isinstance(files, dict) else [(f.get("file") or f.get("path") or f.get("name"), f)
                                                        for f in files]
ok = 0
for name, f in sorted(items):
    want = f.get("sha256") if isinstance(f, dict) else f
    got = sha(os.path.join(ROOT, "corpus", name))
    ok += got == want
    print(f"corpus {name}: {'match' if got == want else 'MISMATCH'}")
print(f"corpus hashes: {ok}/{len(items)} match the manifest")

tracker = open(os.path.join(K, "K1b", "TRACKER.md"), encoding="utf-8").read()
for path, want in re.findall(r"^\| `(artifacts/K1/[^`]+)` \| `([0-9a-f]{64})` \|", tracker, re.M):
    print(f"pin {path}: {'match' if sha(os.path.join(K, path)) == want else 'MISMATCH'}")

chk = os.path.join(K, "artifacts", "K1", "check-records.py")
rec = os.path.join(K, "artifacts", "K1", "records")
for f in sorted(os.listdir(rec)):
    code, out = run(chk, os.path.join(rec, f))
    tail = [l for l in out.splitlines() if l.strip()][-1:] or [""]
    print(f"check-records {f}: exit {code}; {tail[0]}")
code, out = run(chk, "--self-test")
print(f"check-records --self-test: exit {code}; {[l for l in out.splitlines() if l.strip()][-1]}")
code, out = run(os.path.join(K, "artifacts", "K1a", "id-controls.py"), chk,
                os.path.join(K, "artifacts", "K1a", "id-expectations.json"), "--quiet")
print(f"K1a id-controls: exit {code}; {[l for l in out.splitlines() if l.strip()][-1]}")

cb = os.path.join(K, "K1b", "check-batches.py")
for args in ([], ["--next"], ["--digest", "K1b.7a"], ["--partial", "K1b.7a"], ["--partial", "K1b.7b"]):
    code, out = run(cb, *args)
    print(f"--- check-batches {' '.join(args) or '(plain)'}: exit {code}")
    print(out.rstrip())
code, out = run(os.path.join(K, "check-pack.py"))
print(f"check-pack: exit {code}; {[l for l in out.splitlines() if l.strip()][-1]}")
