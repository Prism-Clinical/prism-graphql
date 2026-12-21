"""PLAN repair 7, X8: cross-part ledger scale observations (not an acceptance requirement).
Disposable fixtures are built by check-batches.py's own builders (lifecycle states 21 and 25). Synthetic records (the
checker's neutral planning-test record, distinct statements) and real depends-on relations are added before the
fixture digests are written, so every `recorded` row is matched against a relation in the file. Nothing is written
to the real pack. usage: python3 -I scale.py [sizes...]   (default 99 100 199 228 500 1000 2000)"""
import importlib.util, os, sys, time, tracemalloc

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("cb", os.path.join(HERE, "..", "check-batches.py"))
cb = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cb)
PRE = "HDP"


SRC = next(r for r in cb.load(cb.PACK)["inv"] if r["batch"] == cb.AGG)
LINES = cb.read(os.path.dirname(cb.PACK), "corpus", SRC["file"]).split("\n")


def add_records(n7a, n7b):
    """n7a extra K1b.7a records (R003...) after R002 and n7b extra K1b.7b records (R232...) after R231, each citing
    its own non-blank source line in its part's range, in source and ID order (no duplicate citation, E-DUPCITE)."""
    def fn(d):
        reqs = d["requirements"]
        def extend(after, start, n, lo, hi):
            free = [ln for ln in range(lo, hi + 1) if LINES[ln - 1].strip()][:n]
            if len(free) < n:
                raise SystemExit(f"only {len(free)} non-blank lines in {lo}-{hi} for {n} records")
            i = reqs.index(cb.rec(d, after))
            new = [dict(cb.synth_record(SRC, LINES, f"{PRE}-R{start + k:03d}", ln),
                        statement=f"synthetic planning-test record {start + k}") for k, ln in enumerate(free)]
            reqs[i + 1:i + 1] = new
        extend(f"{PRE}-R231", 232, n7b, 385, 550)
        extend(f"{PRE}-R002", 3, n7a, 3, 382)
    return cb.hdp_edit(fn)


def add_edges(trips):
    def fn(d):
        for o, t in trips:
            r = cb.rec(d, o)
            r["relations"].append({"type": "depends-on", "target": t})
            if "dependent-decisions" not in r["patterns"]:
                r["patterns"].append("dependent-decisions")
    return cb.hdp_edit(fn)


def ledger_7b(total):
    """K1b.7b table of `total` rows: 2 inherited K1b.7a rows + XD-7b-01 (fixture) + generated rows, about 78% recorded
    (the K1b.7b proportion 154/197), the rest unsupported. Returns (records hook, edges hook, extra 7b rows)."""
    new = total - 3
    nrec = round(new * 154 / 197)
    origins = [f"{PRE}-R{230 + k:03d}" for k in range(2, 110)]
    targets = [f"{PRE}-R{k:03d}" for k in range(1, 230)]
    trips = []
    for o in origins:
        for t in targets:
            if len(trips) == nrec:
                break
            trips.append((o, t))
    n7b = len({o for o, _ in trips})
    n7a = max(0, len({t for _, t in trips}) - 2)
    rows = [dict(cb.xd_unsup(f"XD-7b-{k + 2:02d}", "K1b.7b"), **{
        "Anchor record": o, "Expected target": "K1b.7a", "Status": "recorded", "Origin record": o, "Target record": t,
        "Rationale": "synthetic: recorded"}) for k, (o, t) in enumerate(trips)]
    rows += [cb.xd_unsup(f"XD-7b-{k:02d}", "K1b.7b") for k in range(len(trips) + 2, new + 2)]
    return add_records(n7a, n7b), add_edges(trips), rows


def measure(name, st, before, after, want):
    """want None: 0 errors; else a list of substrings: exactly that many errors, each containing its substring."""
    def inside(dst):
        tracemalloc.start()
        t0 = time.perf_counter()
        errs = cb.check(dst)
        dt = time.perf_counter() - t0
        peak = tracemalloc.get_traced_memory()[1]
        tracemalloc.stop()
        rows = sum(len(t) for t in [cb.ledger_rows(cb.read(dst, cb.artifact_path(p)), "Cross-part dependencies",
                                                   cb.XD_COLS)[0] or [] for p in cb.PARTS
                                    if os.path.exists(os.path.join(dst, cb.artifact_path(p)))])
        good = (not errs) if want is None else (len(errs) == len(want) and all(w in e for w, e in zip(want, errs)))
        return good, f"{dt:6.2f} s  peak {peak / 2**20:6.1f} MiB  rows in all tables {rows:5}  errors {errs[:2]}"
    ex = dict(cb.AGG_EX, before_digest=before, after=after)
    ok, det = cb.in_fixture_with(st, cb.prv(st), ex, inside)
    print(("PASS" if ok else "FAIL") + f": {name:62} {det}")
    return ok


s21, s25 = cb.parts(1, "in-review"), cb.parts(4, "in-review")
sizes = [int(x) for x in sys.argv[1:]] or [99, 100, 199, 228, 500, 1000, 2000]
ok = True
for n in sizes:
    r, e, rows = ledger_7b(n)
    ok &= measure(f"K1b.7b table of {n} rows ({sum(x['Status'] == 'recorded' for x in rows) + 1} recorded)", s21,
                  [r, e], cb.xd_rows(["K1b.7b"], rows), None)
# faults on the 1000-row table: each must give exactly its own message
r, e, rows = ledger_7b(1000)
base = cb.xd_rows(["K1b.7b"], rows)
B = ["K1b.7b"]
unsup = next(x["ID"] for x in reversed(rows) if x["Status"] == "unsupported")
recd = next(x for x in reversed(rows) if x["Status"] == "recorded")
for nm, hook, want in (
        ("1000 rows + duplicate ID", cb.xd_hook(B, unsup, new_id=unsup), [f"dependency ID {unsup} appears 2 times"]),
        ("1000 rows + duplicate recorded triple", cb.xd_hook(B, recd["ID"], new_id="XD-7b-5000"),
         [f"['{recd['ID']}', 'XD-7b-5000'] record the same relation"]),
        ("1000 rows + malformed alias", cb.xd_hook(B, unsup, ID="XD-7b-0" + unsup[6:]), ["has a malformed id"]),
        ("1000 rows + recorded relation lost", cb.xd_hook(B, recd["ID"], Target_record="HDP-R228"),
         [f"{recd['ID']} is recorded but", f"{recd['Origin record']} depends-on {recd['Target record']} (K1b.7b -> K1b.7a) has no recorded row"])):
    ok &= measure(nm, s21, [r, e], base + hook, want)
# multi-part: the K1b.7b table carried through 7e; 7c, 7d and 7e add their own rows (XD-7c-999, XD-7d-1000, XD-7e-10001)
r, e, rows = ledger_7b(228)
c = [cb.xd_unsup(f"XD-7c-{k:02d}", "K1b.7c") for k in range(1, 400)] + [cb.xd_unsup("XD-7c-999", "K1b.7c")]
dd = [cb.xd_unsup(f"XD-7d-{k:02d}", "K1b.7d") for k in range(2, 700)] + [cb.xd_unsup("XD-7d-1000", "K1b.7d")]
ee = [cb.xd_unsup(f"XD-7e-{k:02d}", "K1b.7e") for k in range(1, 200)] + [cb.xd_unsup("XD-7e-10001", "K1b.7e")]
multi = (cb.xd_rows(cb.PARTS[1:], rows) + cb.xd_rows(cb.PARTS[2:], c) + cb.xd_rows(cb.PARTS[3:], dd)
         + cb.xd_rows(["K1b.7e"], ee))
ok &= measure("multi-part 7b-7e, 7e table ~1530 rows", s25, [r, e], multi, None)
ok &= measure("multi-part + carried XD-7b-150 dropped from 7d", s25, [r, e],
              multi + cb.xd_hook(["K1b.7d"], "XD-7b-150", drop=True),
              ["['XD-7b-150'] in artifacts/K1b/K1b.7c.md are missing from artifacts/K1b/K1b.7d.md"])
ok &= measure("multi-part + carried XD-7c-999 identity changed", s25, [r, e],
              multi + cb.xd_hook(["K1b.7d"], "XD-7c-999", Evidence="rewritten"),
              ["XD-7c-999 changes its identity field 'Evidence'"])
print("scale:", "all observations as expected" if ok else "UNEXPECTED")
sys.exit(0 if ok else 1)
