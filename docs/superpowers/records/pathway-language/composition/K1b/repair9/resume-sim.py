"""PLAN repair 9: simulated independent acceptance of PLAN and the K1b.7b restart path (EXPECTATIONS.md I). Runs
the unchanged K1b/repair8/resume-sim.py, then repeats the acceptance in its own disposable copy of the pack
(composition/ + corpus/) and checks what Repair 9 adds. The real tree is only read.
usage: python3 -I resume-sim.py docs/superpowers/records/pathway-language"""
import importlib.util, os, re, shutil, subprocess, sys, tempfile

SRC = os.path.abspath(sys.argv[1])
HERE = os.path.dirname(os.path.abspath(__file__))
DIGEST_7A = "db3a7cae61552c7985c3bc1989be86fa24b9d6aff673d1f18c76c13814a57f0e"
BLOCKER_7B = "050b2b14"
ok = True


def say(good, text):
    global ok
    ok &= bool(good)
    print(("PASS" if good else "FAIL") + ": " + text)


r = subprocess.run([sys.executable, "-I", os.path.join(HERE, "..", "repair8", "resume-sim.py"), SRC],
                   capture_output=True, text=True)
n8 = sum(l.startswith("PASS") for l in r.stdout.splitlines())
say(r.returncode == 0 and "FAIL" not in r.stdout, f"K1b/repair8/resume-sim.py unchanged: exit {r.returncode}, {n8} checks pass")

tmp = tempfile.mkdtemp(prefix="r9-sim-")
try:
    root = os.path.join(tmp, "pathway-language")
    # the whole pathway-language directory: check-pack follows links into sibling directories
    shutil.copytree(SRC, root, ignore=shutil.ignore_patterns("__pycache__"))
    K = os.path.join(root, "composition")
    chk = os.path.join(K, "K1b", "check-batches.py")
    run = lambda *a: subprocess.run([sys.executable, "-I", chk, *a], capture_output=True, text=True)
    pack = lambda: subprocess.run([sys.executable, "-I", os.path.join(K, "check-pack.py")], capture_output=True,
                                  text=True)
    tracker, top = os.path.join(K, "K1b", "TRACKER.md"), os.path.join(K, "TRACKER.md")
    t0, top0 = open(tracker, encoding="utf-8").read(), open(top, encoding="utf-8").read()
    perrs = lambda: {l for l in pack().stdout.splitlines() if l.startswith("ERROR")}
    # links that leave pathway-language (repository specs and libs) are broken in any copy: the baseline
    copy_only = perrs()

    def state(text, item, new=None, prefix="| {} | ["):
        rows = [l for l in text.split("\n") if l.startswith(prefix.format(item))]
        assert len(rows) == 1, (item, len(rows))
        c = rows[0].split(" | ")
        return c[3] if new is None else text.replace(rows[0], " | ".join(c[:3] + [new] + c[4:]))

    # the simulated acceptance (as in Repair 8 and the accepted Repair 7 commit 091ea545)
    t = state(t0, "PLAN", "accepted")
    open(tracker, "w", encoding="utf-8").write(t)
    with open(os.path.join(K, "reviews", "K1b", "PLAN.md"), "a", encoding="utf-8") as f:
        f.write("\n## 2026-12-22 — Simulated acceptance (disposable copy only)\n\n**Verdict — accepted**\n")
    r = run()
    say(r.returncode == 0, f"accepted copy: {r.stdout.strip().splitlines()[-1]}")
    say(run("--next").stdout.strip() == "repair K1b.7b", f"--next {run('--next').stdout.strip()!r}")
    new = perrs() - copy_only
    say(not new and all("broken link" in e for e in copy_only),
        f"check-pack on the accepted copy: no error beyond the {len(copy_only)} copy-only broken links "
        f"(new: {sorted(new)[:2]})")
    say(state(t, "K1b.7a") == "accepted" and run("--digest", "K1b.7a").stdout.strip() == DIGEST_7A,
        f"K1b.7a {state(t, 'K1b.7a')} (provisional), --digest {run('--digest', 'K1b.7a').stdout.strip()[:16]}…")
    say(state(t, "K1b.7b") == "changes-requested", f"K1b.7b {state(t, 'K1b.7b')}")
    spec = importlib.util.spec_from_file_location("cb_sim9", chk)
    cb = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(cb)
    old_pack = cb.PACK
    cb.PACK = K
    v = cb.load(K)
    cb.PACK = old_pack
    say(v["parts"]["K1b.7b"]["block"] == ((3, "230"), (3, "599")),
        f"K1b.7b block with the inventory prefix: {v['parts']['K1b.7b']['block']} (R230-R599 available)")
    top_dir = subprocess.run(["git", "-C", SRC, "rev-parse", "--show-toplevel"], capture_output=True,
                             text=True).stdout.strip()
    art_rel = os.path.relpath(os.path.join(SRC, "composition", "artifacts", "K1b", "K1b.7b.md"), top_dir)
    blocker = subprocess.run(["git", "-C", top_dir, "show", f"{BLOCKER_7B}:{art_rel}"], capture_output=True).stdout
    say(blocker and open(os.path.join(K, "artifacts", "K1b", "K1b.7b.md"), "rb").read() == blocker,
        f"artifacts/K1b/K1b.7b.md byte-identical to its blocker submission {BLOCKER_7B} (frozen expectations and "
        "## Blocker unchanged)")
    r = run("--partial", "K1b.7b")
    errs = [l for l in r.stdout.splitlines() if l.startswith("ERROR")]
    say(r.returncode == 1 and len(errs) == 2 and all("coverage" in e for e in errs) and "550" in errs[1],
        f"--partial K1b.7b keeps the two coverage errors through line 550: {[e[:70] for e in errs]}")
    for item, st in (("K1b.7c", "in-progress"), ("K1b.7d", "in-progress"), ("K1b.7e", "in-progress"),
                     ("K1b.8", "in-progress"), ("K1b.8", "ready")):
        open(tracker, "w", encoding="utf-8").write(state(t, item, st))
        r = run()
        say(r.returncode == 1, f"{item} {st} before K1b.7b is accepted is rejected: "
                               f"{[l for l in r.stdout.splitlines() if l.startswith('ERROR')][:1]}")
    open(tracker, "w", encoding="utf-8").write(t)
    open(top, "w", encoding="utf-8").write(state(top0, "K1c", "in-progress", prefix="| {} | ["))
    r = pack()
    k1c = [l for l in r.stdout.splitlines() if l.startswith("ERROR") and "K1c" in l and l not in copy_only]
    say(r.returncode == 1 and k1c, f"top-level K1c in-progress is rejected by check-pack: {k1c[:1]}")
    open(top, "w", encoding="utf-8").write(top0)
    open(tracker, "w", encoding="utf-8").write(state(t, "K1b.7b", "in-progress"))
    say(run().returncode == 0 and run("--next").stdout.strip() == "continue K1b.7b (active claim)",
        f"K1b.7b claimed in repair mode is valid: next {run('--next').stdout.strip()!r}")
    st = subprocess.run(["git", "-C", top_dir, "status", "--porcelain", "--", os.path.join(SRC, "composition",
                         "reviews")], capture_output=True, text=True).stdout
    same = all(open(os.path.join(SRC, "composition", *rel), encoding="utf-8").read() == was
               for rel, was in ((("K1b", "TRACKER.md"), t0), (("TRACKER.md",), top0)))
    say(st == "" and same, "real tree untouched: reviews/ clean, both trackers byte-identical to before the simulation")
finally:
    shutil.rmtree(tmp)
print("resume simulation (repair 9):", "all checks passed" if ok else "FAILED")
sys.exit(0 if ok else 1)
