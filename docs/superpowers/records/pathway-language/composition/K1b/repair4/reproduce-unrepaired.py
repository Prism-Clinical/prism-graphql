"""PLAN repair 4: reproduce review F1-F5 against the UNREPAIRED check-batches.py, using its own fixtures.

The unrepaired checker is the one at the claim commit 5e7fd6a (identical to the reviewed target 22ae2055).
Extract it with its pack into an empty directory, then run this script on the extracted copy:

    mkdir /tmp/k1b7-unrepaired
    git archive 5e7fd6a docs/superpowers/records/pathway-language | tar -x -C /tmp/k1b7-unrepaired
    python3 -I reproduce-unrepaired.py \
        /tmp/k1b7-unrepaired/docs/superpowers/records/pathway-language/composition/K1b/check-batches.py

Each line prints the expected (correct) behaviour and what the unrepaired checker actually does. The output is
recorded in artifacts/K1b/PLAN.md, Repair 4, U1. The repaired checker's regression controls for the same cases are
the 'repair4 F1'..'repair4 F5' controls of check-batches.py --self-test."""
import sys, os, io, json, re, shutil, tempfile, importlib.util, contextlib
spec = importlib.util.spec_from_file_location("old", sys.argv[1]); cb = importlib.util.module_from_spec(spec); spec.loader.exec_module(cb)
PACK0 = cb.PACK
LC = {n.split()[0]: (st, rv, ex) for n, st, rv, ex, w in cb.lifecycle()}
HDP = "artifacts/K1/records/hypertensive-disorders-pregnancy-care-pathway.json"
def build(n):
    tmp = tempfile.mkdtemp(); st, rv, ex = LC[n]
    return tmp, cb.build(os.path.join(tmp, "composition"), st, rv, ex)
def jedit(dst, f):
    p = os.path.join(dst, HDP); d = json.load(open(p)); f(d); json.dump(d, open(p, "w"))
def tedit(dst, rel, old, new, count=1):
    p = os.path.join(dst, rel); t = open(p).read(); assert t.count(old) >= 1, (rel, old); open(p, "w").write(t.replace(old, new, count))
def refill(dst):
    """recompute every hex ledger digest with the old procedure (strip = old builder's 7c change) so only the
    mutation under test can be detected"""
    v = cb.load(dst); d = v["hdp"]; path = os.path.join(dst, "K1b", "TRACKER.md"); out = []
    has7c = any((r["source"]["lines"][0] >= 551 and r["source"]["lines"][0] <= 983) for r in d["requirements"])
    for l in open(path).read().split("\n"):
        c = l.split("|")
        if len(c) == 6 and c[1].strip() in cb.PARTS and re.fullmatch(r"[0-9a-f]{64}", c[4].strip()):
            p = c[1].strip(); pre = d.get("idPrefix", "HDP"); strip = [(f"{pre}-R001", "relations", {"type": "refines", "target": f"{pre}-R340"})] if p == "K1b.7a" and has7c else []
            c[4] = " " + cb.region_digest(d, v["parts"][p]["lines"], strip)[0] + " "; l = "|".join(c)
        out.append(l)
    open(path, "w").write("\n".join(out))
def run(dst):
    return [e for e in cb.check(dst)]
def report(tag, expected, errs, pick=None):
    sel = [e for e in errs if (pick is None or re.search(pick, e))]
    print(f"[{tag}] expected: {expected}\n    actual: {len(errs)} error(s)" + (f"; matching: {sel[:2]}" if sel else ""))
def rowsub(dst, parts, xid, col, val):
    i = cb.XD_COLS.index(col)
    for p in parts:
        rel = cb.artifact_path(p); t = open(os.path.join(dst, rel)).read().split("\n")
        for k, l in enumerate(t):
            c = [x.strip() for x in l.strip().strip("|").split("|")]
            if c and c[0] == xid: c[i] = val; t[k] = "| " + " | ".join(c) + " |"
        open(os.path.join(dst, rel), "w").write("\n".join(t))
def dup(dst, parts, src, new):
    for p in parts:
        rel = cb.artifact_path(p); t = open(os.path.join(dst, rel)).read().split("\n")
        k = next(k for k, l in enumerate(t) if l.startswith(f"| {src} |")); t.insert(k + 1, t[k].replace(src, new, 1))
        open(os.path.join(dst, rel), "w").write("\n".join(t))
ALL = cb.PARTS
print("== baselines"); 
for n in ("21", "24", "26"):
    tmp, dst = build(n); report(f"lifecycle {n} unmodified", "0 errors", run(dst)); shutil.rmtree(tmp)
print("== F1")
tmp, dst = build("24"); cb.PACK = dst; buf = io.StringIO()
with contextlib.redirect_stdout(buf): rc = cb.partial_cli("K1b.7b")
out = buf.getvalue().splitlines(); cb.PACK = PACK0
print("[F1a lifecycle 24 --partial K1b.7b] expected: the valid K1b.7b repair passes with K1b.7c/7d content preserved\n    actual: exit", rc, "|", [l for l in out if "beyond line" in l or l.startswith("partial K1b")])
shutil.rmtree(tmp)
tmp, dst = build("26"); v = cb.load(dst); led = v["parts"]["K1b.7a"]; buf = io.StringIO(); cb.PACK = dst
with contextlib.redirect_stdout(buf): cb.main(["x", "--digest", "K1b.7a"])
cb.PACK = PACK0
print(f"[F1b lifecycle 26 --digest K1b.7a] expected: the ledger value\n    actual: --digest {buf.getvalue().strip()[:16]}… ledger {led['digest'][:16]}… equal={buf.getvalue().strip() == led['digest']}")
shutil.rmtree(tmp)
print("== F2")
tmp, dst = build("21")
jedit(dst, lambda d: next(r for r in d["requirements"] if r["id"] == "HDP-R230")["relations"][0].update(note="optional analyst note")); refill(dst)
report("F2a note on R230 depends-on R001 (state 21)", "accepted (note allowed by r3)", run(dst), "xd:"); shutil.rmtree(tmp)
tmp, dst = build("21"); dup(dst, ["K1b.7b"], "XD-7b-01", "XD-7b-02")
report("F2b duplicate row XD-7b-02 (state 21)", "rejected (two rows, one edge)", run(dst)); shutil.rmtree(tmp)
tmp, dst = build("26"); dup(dst, ALL[1:], "XD-7b-01", "XD-7b-02")
report("F2b' duplicate row XD-7b-02 carried to 7e (state 26)", "rejected", run(dst)); shutil.rmtree(tmp)
tmp, dst = build("26")
for col, val in (("Source lines", "1200"), ("Evidence", "unrelated replacement evidence"), ("Expected target", "an unrelated section")):
    rowsub(dst, ALL[2:], "XD-7a-01", col, val)
report("F2c XD-7a-01 identity replaced from 7c on (state 26)", "rejected (ID reused for another obligation)", run(dst)); shutil.rmtree(tmp)
print("== F3")
for n in ("21", "26"):
    tmp, dst = build(n)
    jedit(dst, lambda d: d["requirements"][0]["patterns"].append("repeated-assessment"))
    tedit(dst, cb.artifact_path("K1b.7b"), "## Earlier-part changes\n\n| Change | XD | Record | Field | Added value |\n|---|---|---|---|---|\n",
          "## Earlier-part changes\n\n| Change | XD | Record | Field | Added value |\n|---|---|---|---|---|\n| C-7b-01 | XD-7b-01 | HDP-R001 | patterns | `\"repeated-assessment\"` |\n")
    report(f"F3 repeated-assessment on R001 declared against XD-7b-01 (state {n})", "rejected (analyst pattern; XD-7b-01 is R230 depends-on R001)", run(dst)); shutil.rmtree(tmp)
print("== F4")
for n in ("21", "26"):
    tmp, dst = build(n)
    jedit(dst, lambda d: d.update(schema="k1-records/2", protocol="PROTOCOL.md r2"))
    report(f"F4a k1-records/2 + PROTOCOL.md r2 (state {n})", "rejected (pinned r3 identity)", run(dst)); shutil.rmtree(tmp)
    tmp, dst = build(n)
    for rel in [HDP] + [cb.artifact_path(p) for p in ALL if os.path.exists(os.path.join(dst, cb.artifact_path(p)))]:
        p = os.path.join(dst, rel); s = open(p).read(); open(p, "w").write(s.replace("HDP-", "XXX-"))
    jedit(dst, lambda d: d.update(idPrefix="XXX")); refill(dst)
    report(f"F4b consistent XXX prefix (state {n})", "rejected (pinned prefix HDP)", run(dst)); shutil.rmtree(tmp)
print("== F5")
print("[F5a] XD_STATUS =", sorted(cb.XD_STATUS), "-> no successful disposition for a forward citation")
tmp, dst = build("26")
row = "| XD-7a-02 | K1b.7a | 1 | HDP-R001 | line 384 | forward-citation | synthetic | — | {st} | — | {ra} | K1b.7b |"
for p in ALL:
    tedit(dst, cb.artifact_path(p), "| XD-7a-01 |", row.format(st="citation-verified", ra="verified") + "\n| XD-7a-01 |")
report("F5b forward citation marked citation-verified (state 26)", "accepted once verified", run(dst), "XD-7a-02"); shutil.rmtree(tmp)
tmp, dst = build("26")
for p in ALL:
    tedit(dst, cb.artifact_path(p), "| XD-7a-01 |", row.format(st="open", ra="—") + "\n| XD-7a-01 |")
report("F5c forward citation left open at final (state 26)", "rejected (unresolved), with a valid alternative available", run(dst), "XD-7a-02"); shutil.rmtree(tmp)
