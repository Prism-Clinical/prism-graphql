"""PLAN repair 8: reproduce the fixed-width limits of the K1b planning layer before any change (artifacts/K1b/PLAN.md
Repair 8 Y1). Everything runs on a disposable copy of the pack (composition/ + corpus/) whose K1b checker is taken
from git at the given commit (default: the pre-claim base). The real tree is only read.
usage: python3 -I reproduce-limits.py docs/superpowers/records/pathway-language [COMMIT]"""
import importlib.util, os, re, shutil, subprocess, sys, tempfile

SRC = sys.argv[1]
BASE = sys.argv[2] if len(sys.argv) > 2 else "0f014d475afd0361b4bf4afc96f6db0a3db0a249"
REL = "composition/K1b/check-batches.py"
NEW = {"K1b.7b": "`HDP-R230–HDP-R599`", "K1b.7c": "`HDP-R600–HDP-R1399`",
       "K1b.7d": "`HDP-R1400–HDP-R2299`", "K1b.7e": "`HDP-R2300–HDP-R2599`"}
OLD = {"K1b.7b": "`HDP-R230–HDP-R339`", "K1b.7c": "`HDP-R340–HDP-R609`",
       "K1b.7d": "`HDP-R610–HDP-R919`", "K1b.7e": "`HDP-R920–HDP-R999`"}


def git(*a):
    top = subprocess.run(["git", "-C", SRC, "rev-parse", "--show-toplevel"], capture_output=True, text=True,
                         check=True).stdout.strip()
    rel = os.path.relpath(os.path.abspath(SRC), top)
    return subprocess.run(["git", "-C", top, *a[:-1], a[-1].replace("@", rel)], capture_output=True, text=True,
                          check=True).stdout


def say(tag, text):
    print(f"[{tag}] {text}")


tmp = tempfile.mkdtemp(prefix="r8-repro-")
try:
    root = os.path.join(tmp, "pathway-language")
    for d in ("composition", "corpus"):
        shutil.copytree(os.path.join(SRC, d), os.path.join(root, d), ignore=shutil.ignore_patterns("__pycache__"))
    chk = os.path.join(root, REL)
    with open(chk, "w", encoding="utf-8") as f:
        f.write(git("show", f"{BASE}:@/{REL}"))
    spec = importlib.util.spec_from_file_location("cb_base", chk)
    cb = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(cb)
    print(f"base checker: {BASE}:{REL}")

    # L1 allocation parsing
    for p in NEW:
        say("L1", f"id_block({NEW[p]}) -> {cb.id_block(NEW[p])}   (old cell {OLD[p]} -> {cb.id_block(OLD[p])})")

    # L2 the real checker on a copy whose ledger and part prompts carry the approved allocation
    t = os.path.join(root, "composition", "K1b", "TRACKER.md")
    s = open(t, encoding="utf-8").read()
    for p in NEW:
        s = s.replace(f"| {OLD[p]} |", f"| {NEW[p]} |")
    open(t, "w", encoding="utf-8").write(s)
    for p in NEW:
        pp = os.path.join(root, "composition", "K1b", "prompts", f"{p}.md")
        txt = open(pp, encoding="utf-8").read().replace(OLD[p][1:-1], NEW[p][1:-1])
        open(pp, "w", encoding="utf-8").write(txt)
    r = subprocess.run([sys.executable, "-I", chk], capture_output=True, text=True)
    for l in r.stdout.splitlines():
        if l.startswith("ERROR") or l.startswith("check-batches"):
            say("L2", l)
    say("L2", f"exit {r.returncode}")

    # L3 identity patterns of the cumulative records file (base lines 899 and 906)
    rec = lambda x: bool(re.fullmatch(r"HDP-R\d{3}", x))
    grp = lambda x: bool(re.fullmatch(r"HDP-G\d{2}", x))
    for x in ("HDP-R999", "HDP-R1000", "HDP-R1100", "HDP-R2599", "HDP-R000", "HDP-R\u0661\u0662\u0663"):
        say("L3", f"record identity accepts {x!r}: {rec(x)}")
    for x in ("HDP-G99", "HDP-G100", "HDP-G00", "HDP-G\u0661\u0662"):
        say("L3", f"group identity accepts {x!r}: {grp(x)}")

    # L4 block membership and part ownership (base lines 920, 952, 1184): widened IDs are not recognized at all
    led = {p: {"block": cb.id_block(c)} for p, c in [("K1b.7a", "`HDP-R001–HDP-R229`"), *NEW.items()]}
    for x in ("HDP-R599", "HDP-R600", "HDP-R1000", "HDP-R1100", "HDP-R2300"):
        try:
            say("L4", f"part_of_id({x}) with the approved ledger -> {cb.part_of_id(led, x)}")
        except Exception as e:
            say("L4", f"part_of_id({x}) with the approved ledger -> {type(e).__name__}: {e}")

    # L5 earlier-part change identifiers (base line 1010)
    chg = lambda x: bool(re.fullmatch(r"C-7c-\d{2}", x))
    for x in ("C-7c-01", "C-7c-99", "C-7c-100", "C-7c-1000", "C-7c-00", "C-7c-\u0661\u0662", "C-7c-0\uff11"):
        say("L5", f"change id accepts {x!r}: {chg(x)}")

    # L6 synthetic fixtures (base lines 1374-1378): a lifecycle fixture on the widened ledger
    r = subprocess.run([sys.executable, "-I", chk, "--self-test", "lifecycle 21 "], capture_output=True, text=True)
    say("L6", f"--self-test 'lifecycle 21 ' exit {r.returncode}: "
              + " | ".join(l for l in r.stdout.splitlines() if l.startswith(("PASS", "FAIL")))[:300])

    # L7 ordering: plain string order puts R1000 before R999
    say("L7", f"sorted(['HDP-R999','HDP-R1000','HDP-R230']) -> {sorted(['HDP-R999', 'HDP-R1000', 'HDP-R230'])}")

    # L8 the accepted K1b.7a verifier's suffix slice (artifact text; the verifier itself is not run or changed)
    art = open(os.path.join(SRC, "composition", "artifacts", "K1b", "K1b.7a.md"), encoding="utf-8").read()
    expr = 'int(r["id"][-3:]) <= IDS'
    say("L8", f"K1b.7a artifact uses {expr!r}: {art.count(expr)} occurrence(s)")
    IDS = 229
    for x in ("HDP-R229", "HDP-R230", "HDP-R1100", "HDP-R2001", "HDP-R1229"):
        r_ = {"id": x}
        say("L8", f"{x}: slice {r_['id'][-3:]!r} -> counted inside HDP-R001..R{IDS}: {eval(expr, {'r': r_, 'IDS': IDS})}")
finally:
    shutil.rmtree(tmp)
