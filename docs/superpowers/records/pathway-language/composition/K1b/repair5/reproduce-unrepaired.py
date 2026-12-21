"""PLAN repair 5: reproduce re-review R1, R2 and O1 against the UNREPAIRED check-batches.py.

The unrepaired checker is the one at the claim commit 0e739d9 (byte-identical to the reviewed target 3061134).
Extract it with its pack into an empty directory and pass the extracted checker:

    mkdir /tmp/k1b7-r5-unrepaired
    git archive 0e739d9 docs/superpowers/records/pathway-language | tar -x -C /tmp/k1b7-r5-unrepaired
    python3 -I reproduce-unrepaired.py \
        /tmp/k1b7-r5-unrepaired/docs/superpowers/records/pathway-language/composition/K1b/check-batches.py

Fixtures are built by the given checker's own synthetic builders (lifecycle 21 = parts(1, "in-review") and
parts(2, "in-review"), both with prv and AGG_EX), mutated, and then checked by running the checker copy that the
builder places inside each fixture as a subprocess, so every line reports a real exit code, stdout and stderr.
Ledger digests of accepted parts are the values recorded before the mutation (the part's historical acceptance),
never recomputed after it. Nothing here imports or depends on the repaired checker.

Each case prints the expected (correct) behaviour and what the given checker does. The output is recorded in
artifacts/K1b/PLAN.md, Repair 5, V1."""
import sys, os, json, re, shutil, tempfile, subprocess, importlib.util

spec = importlib.util.spec_from_file_location("cb_under_test", sys.argv[1])
cb = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cb)
HDP = "artifacts/K1/records/hypertensive-disorders-pregnancy-care-pathway.json"


def fixture(st):
    tmp = tempfile.mkdtemp()
    return tmp, cb.build(os.path.join(tmp, "composition"), st, cb.prv(st), dict(cb.AGG_EX))


def jedit(dst, f):
    p = os.path.join(dst, HDP)
    d = json.load(open(p, encoding="utf-8"))
    f(d)
    json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False)


def rec(d, rid):
    return next(r for r in d["requirements"] if r["id"] == rid)


def table(dst, part, heading, fn):
    """rewrite the rows (lists of cells) under '## heading' in part's artifact"""
    p = os.path.join(dst, cb.artifact_path(part))
    L = open(p, encoding="utf-8").read().split("\n")
    k = L.index(f"## {heading}") + 1
    while not L[k].startswith("|"):
        k += 1
    a = b = k + 2
    while b < len(L) and L[b].startswith("|"):
        b += 1
    rows = fn([[c.strip() for c in l.strip().strip("|").split("|")] for l in L[a:b]])
    L[a:b] = ["| " + " | ".join(r) + " |" for r in rows]
    open(p, "w", encoding="utf-8").write("\n".join(L))


def xd_cell(dst, parts, xid, col, val):
    def fn(rows):
        for r in rows:
            if r[0] == xid:
                r[cb.XD_COLS.index(col)] = val
        return rows
    for p in parts:
        table(dst, p, "Cross-part dependencies", fn)


def ledger(dst, part):
    return cb.load(dst)["parts"][part]["digest"]


def set_ledger(dst, part, value):
    path = os.path.join(dst, "K1b", "TRACKER.md")
    out = []
    for l in open(path, encoding="utf-8").read().split("\n"):
        c = l.split("|")
        if len(c) == 6 and c[1].strip() == part:
            c[4] = f" {value} "
            l = "|".join(c)
        out.append(l)
    open(path, "w", encoding="utf-8").write("\n".join(out))


def run(dst, *args):
    r = subprocess.run([sys.executable, "-I", os.path.join(dst, "K1b", "check-batches.py"), *args],
                       capture_output=True, text=True)
    return r.returncode, r.stdout, r.stderr


def show(tag, expected, rc, out, err, pick=r"ERROR|accepted checker|E-"):
    lines = [l for l in (out + err).splitlines() if re.search(pick, l)]
    print(f"[{tag}]\n    expected: {expected}\n    actual:   exit {rc}; {len(lines)} matching line(s)")
    for l in lines[:6]:
        print("      " + l[:230])


def refresh_submitting(dst, part):
    """write the submitting (in-review) part's own digest from the current file, as its executor does at
    submission with --digest; only the earlier parts keep historical values"""
    rc, out, err = run(dst, "--digest", part)
    set_ledger(dst, part, out.strip().splitlines()[-1])


PRE = "HDP"
print("== baselines (unmutated fixtures)")
for name, st in (("lifecycle 21 = parts(1, in-review)", cb.parts(1, "in-review")),
                 ("parts(2, in-review)", cb.parts(2, "in-review"))):
    tmp, dst = fixture(st)
    rc, out, err = run(dst)
    show(name + ": ordinary check", "0 errors, exit 0", rc, out, err, r"error\(s\)")
    shutil.rmtree(tmp)

print("== R1: participation-derived pattern on an earlier TARGET record (lifecycle 21, partial K1b.7b)")
for typ, pat in (("alternative-to", "alternative-recommendations"),
                 ("conflicts-with", "conflicting-recommendations"),
                 ("shares-evidence-with", "shared-evidence")):
    for case in ("A", "B"):
        tmp, dst = fixture(cb.parts(1, "in-review"))
        hist7a = ledger(dst, "K1b.7a")

        def mut(d):
            r230 = rec(d, f"{PRE}-R230")
            r230["relations"] = [{"type": typ, "target": f"{PRE}-R001"}]
            r230["patterns"] = [pat]
            if case == "B":
                rec(d, f"{PRE}-R001")["patterns"].append(pat)
        jedit(dst, mut)
        xd_cell(dst, ["K1b.7b"], "XD-7b-01", "Relation", typ)
        if case == "B":
            table(dst, "K1b.7b", "Earlier-part changes",
                  lambda rows: rows + [["C-7b-01", "XD-7b-01", f"{PRE}-R001", "patterns", f'`"{pat}"`']])
        set_ledger(dst, "K1b.7a", hist7a)
        refresh_submitting(dst, "K1b.7b")
        rc, out, err = run(dst, "--partial", "K1b.7b")
        if case == "A":
            show(f"R1-A {typ}: R230 {typ} R001, R230 carries {pat}, R001 not changed",
                 f"rejected by the accepted checker: E-PATTERN structure requires '{pat}' on R001", rc, out, err)
        else:
            show(f"R1-B {typ}: + {pat} on R001 declared as C-7b-01 against XD-7b-01",
                 "accepted (exit 0): the exact participation pattern on the earlier target is authorized and "
                 "K1b.7a's historical digest still matches after stripping it", rc, out, err)
            rc2, out2, err2 = run(dst)
            show(f"R1-B {typ}: ordinary check of the same fixture", "0 errors, exit 0", rc2, out2, err2)
        shutil.rmtree(tmp)

print("== R2: a derived pattern cites the wrong obligation on the same record (parts(2, in-review))")
tmp, dst = fixture(cb.parts(2, "in-review"))
hist7a = ledger(dst, "K1b.7a")
jedit(dst, lambda d: rec(d, f"{PRE}-R001")["relations"].append({"type": "refines", "target": f"{PRE}-R341"}))
row = dict({c: "—" for c in cb.XD_COLS}, **{
    "ID": "XD-7c-01", "From part": "K1b.7c", "Kind": "relation", "Source lines": "552",
    "Anchor record": f"{PRE}-R341", "Expected target": "K1b.7a", "Relation": "refines",
    "Evidence": "synthetic evidence", "Status": "recorded", "Origin record": f"{PRE}-R001",
    "Target record": f"{PRE}-R341", "Rationale": "synthetic", "Gate": "K1b.7c"})
table(dst, "K1b.7c", "Cross-part dependencies", lambda rows: rows + [[row[c] for c in cb.XD_COLS]])


def borrow(rows):
    for r in rows:
        if r[0] == "C-7c-02":
            r[1] = "XD-7c-01"
    return rows + [["C-7c-03", "XD-7c-01", f"{PRE}-R001", "relations",
                    f'`{{"type": "refines", "target": "{PRE}-R341"}}`']]
table(dst, "K1b.7c", "Earlier-part changes", borrow)
set_ledger(dst, "K1b.7a", hist7a)
refresh_submitting(dst, "K1b.7c")
for args, label in ((("--partial", "K1b.7c"), "partial K1b.7c"), ((), "ordinary check")):
    rc, out, err = run(dst, *args)
    show(f"R2 {label}: C-7c-02 (dependent-decisions) cites XD-7c-01 (R001 refines R341)",
         "rejected: refines derives no dependent-decisions; only XD-7a-01's depends-on does (wrong obligation)",
         rc, out, err, r"ERROR|error\(s\)")
shutil.rmtree(tmp)

print("== O1: --digest on an identity error (lifecycle 21, schema k1-records/2)")
tmp, dst = fixture(cb.parts(1, "in-review"))
jedit(dst, lambda d: d.update(schema="k1-records/2"))
rc, out, err = run(dst, "--partial", "K1b.7b")
show("O1 --partial K1b.7b", "exit 1 with the identity error", rc, out, err, r"ERROR: identity|error\(s\)")
rc, out, err = run(dst, "--digest", "K1b.7b")
print("[O1 --digest K1b.7b]\n    expected: exit nonzero, ERROR: identity on stderr, no digest on stdout")
print(f"    actual:   exit {rc}; stdout {out.strip()!r}; stderr {err.strip()[:200]!r}")
shutil.rmtree(tmp)
