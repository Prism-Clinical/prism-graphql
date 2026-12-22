"""PLAN repair 8: simulated independent acceptance of PLAN and readiness of K1b.7b (EXPECTATIONS.md H). Everything
happens in a disposable copy of the pack (composition/ + corpus/); the real tree is only read. The simulated
acceptance mirrors the Repair 7 acceptance commit 091ea545: the PLAN row becomes `accepted` and a
`**Verdict — accepted**` line is appended to the copy's reviews/K1b/PLAN.md.
usage: python3 -I resume-sim.py docs/superpowers/records/pathway-language"""
import hashlib, importlib.util, os, re, shutil, subprocess, sys, tempfile

SRC = sys.argv[1]
DIGEST_7A = "db3a7cae61552c7985c3bc1989be86fa24b9d6aff673d1f18c76c13814a57f0e"
ok = True


def say(good, text):
    global ok
    ok &= bool(good)
    print(("PASS" if good else "FAIL") + ": " + text)


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


tmp = tempfile.mkdtemp(prefix="r8-sim-")
try:
    root = os.path.join(tmp, "pathway-language")
    for d in ("composition", "corpus"):
        shutil.copytree(os.path.join(SRC, d), os.path.join(root, d), ignore=shutil.ignore_patterns("__pycache__"))
    K = os.path.join(root, "composition")
    chk = os.path.join(K, "K1b", "check-batches.py")
    run = lambda *a: subprocess.run([sys.executable, "-I", chk, *a], capture_output=True, text=True)
    tracker = os.path.join(K, "K1b", "TRACKER.md")
    base_tracker = open(tracker, encoding="utf-8").read()

    def set_state(text, item, state):
        rows = [l for l in text.split("\n") if l.startswith(f"| {item} | [")]
        assert len(rows) == 1, (item, len(rows))
        c = rows[0].split(" | ")
        c[3] = state
        return text.replace(rows[0], " | ".join(c))

    # 1. simulated acceptance
    t = set_state(base_tracker, "PLAN", "accepted")
    open(tracker, "w", encoding="utf-8").write(t)
    with open(os.path.join(K, "reviews", "K1b", "PLAN.md"), "a", encoding="utf-8") as f:
        f.write("\n## 2026-12-22 — Simulated acceptance (disposable copy only)\n\n**Verdict — accepted**\n")
    r = run()
    say(r.returncode == 0 and r.stdout.strip().endswith("check-batches: 0 error(s)"),
        f"checker on the accepted copy: exit {r.returncode}, {r.stdout.strip().splitlines()[-1]}")
    r = run("--next")
    say(r.stdout.strip() == "repair K1b.7b", f"--next after simulated acceptance: {r.stdout.strip()!r}")

    # 2. K1b.7b blocker and frozen expectations unchanged
    art = "artifacts/K1b/K1b.7b.md"
    real, copy = os.path.join(SRC, "composition", art), os.path.join(K, art)
    body = open(copy, encoding="utf-8").read()
    say(sha(real) == sha(copy) and "\n## Blocker" in body and "k1b7b-relations" in body,
        f"{art}: SHA-256 {sha(copy)[:12]}… equal to the real tree; '## Blocker' and the k1b7b expectation blocks present")
    row7b = [l for l in t.split("\n") if l.startswith("| K1b.7b | [")][0].split(" | ")
    say(row7b[3] == "changes-requested", f"K1b.7b row state {row7b[3]!r} (blocker confirmed, eligible for repair)")

    # 3. K1b.7a digest
    r = run("--digest", "K1b.7a")
    say(r.stdout.strip() == DIGEST_7A, f"--digest K1b.7a {r.stdout.strip()[:16]}…")

    # 4-5. allocations usable by K1b.7b and the later parts
    spec = importlib.util.spec_from_file_location("cb_sim", chk)
    cb = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(cb)
    L = cb.parts_ledger(t)[0]
    for rid, want in (("HDP-R230", "K1b.7b"), ("HDP-R599", "K1b.7b"), ("HDP-R600", "K1b.7c"), ("HDP-R1399", "K1b.7c"),
                      ("HDP-R1400", "K1b.7d"), ("HDP-R2299", "K1b.7d"), ("HDP-R2300", "K1b.7e"),
                      ("HDP-R2599", "K1b.7e"), ("HDP-R2600", None)):
        got = cb.part_of_id(L, rid)
        say(got == want, f"owner of {rid}: {got}")
    prompt = open(os.path.join(K, "K1b", "prompts", "K1b.7b.md"), encoding="utf-8").read()
    say("- **Record IDs:** `HDP-R230–HDP-R599`" in prompt, "K1b.7b prompt names HDP-R230–HDP-R599")

    # 6-7. gating: no later part, K1b.8 or skipped order can start
    for item in ("K1b.7c", "K1b.7d", "K1b.7e", "K1b.8"):
        open(tracker, "w", encoding="utf-8").write(set_state(t, item, "in-progress"))
        r = run()
        errs = [l for l in r.stdout.splitlines() if l.startswith("ERROR")]
        say(r.returncode == 1 and errs, f"claim of {item} before K1b.7b is accepted is rejected: {errs[:1]}")
    open(tracker, "w", encoding="utf-8").write(set_state(t, "K1b.7b", "in-progress"))
    r = run("--next")
    say(run().returncode == 0 and r.stdout.strip() == "continue K1b.7b (active claim)",
        f"claiming K1b.7b itself is valid: next {r.stdout.strip()!r}")
    open(tracker, "w", encoding="utf-8").write(t)

    # the real tree is untouched
    top = subprocess.run(["git", "-C", SRC, "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
    st = subprocess.run(["git", "-C", top, "status", "--porcelain", "--", os.path.join(os.path.abspath(SRC), "composition",
                         "reviews")], capture_output=True, text=True).stdout
    say(st == "", "real reviews/ unchanged (no simulated verdict outside the copy)")
finally:
    shutil.rmtree(tmp)
print("resume simulation:", "all checks passed" if ok else "FAILED")
sys.exit(0 if ok else 1)
