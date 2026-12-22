#!/usr/bin/env python3
"""AV-A4 Repair 4 checker. Written AFTER the expectations commit 01e167f8; it compares observations with the frozen
files (expected.json, cases4.py, oracle4.py) and never writes them.

  python3 -B check-a4-r4.py            clean run, fault campaign (G01-G23, one process each), clean rerun, HIST-R3
  python3 -B check-a4-r4.py --quick    clean run only, without HIST-R3 (development mode; not a verification result)

Every call of the accounting goes through run(): it counts calls, detects input mutation (NOMUTATE), records
exceptions (NO-EXCEPTION) and checks that every diagnostic is UTF-8 encodable and the output round-trips through
JSON (DIAG-SAFE). A check reports (ok, note, wrong, exceptions): `wrong` counts wrong outcomes that were not
exceptions. No `assert` statement is used.
"""
import ast
import copy
import importlib.util
import itertools
import json
import multiprocessing
import os
import re
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
A4 = os.path.dirname(HERE)


def load(name, path):
    s = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(s)
    s.loader.exec_module(m)
    return m


c = load("cases4", os.path.join(HERE, "cases4.py"))
o4 = load("oracle4", os.path.join(HERE, "oracle4.py"))
ac = load("account4", os.path.join(HERE, "account4.py"))
r3 = load("check_a4_r3_for_r4", os.path.join(A4, "repair-3", "check-a4-r3.py"))  # loaded unchanged; main() is not run
a3 = c.a3
EXPECTED = json.load(open(os.path.join(HERE, "expected.json"), encoding="utf-8"))
scanon = ac.scanon
SURROGATE = re.compile("[\ud800-\udfff]")
STATE = {"calls": 0, "mutated": [], "raised": {}, "unsafe": [], "ident": [], "identcalls": 0, "exc": set()}


def run(b, k, orig, rs, tag="", ident=False):
    STATE["calls"] += 1
    before = scanon([b, k, orig, rs])
    try:
        res = ac.account(b, k, orig, rs)
    except Exception as e:
        STATE["raised"].setdefault(type(e).__name__, []).append(tag)
        STATE["exc"].add(type(e).__name__)
        raise
    if scanon([b, k, orig, rs]) != before:
        STATE["mutated"].append(tag)
    diags = list(res["diagnostics"]) + [d for e in res["refused"] for d in e["diagnostics"]]
    if any(not isinstance(d, str) or SURROGATE.search(d) for d in diags) or scanon(json.loads(json.dumps(res))) != scanon(res):
        STATE["unsafe"].append(tag)
    if ident:
        STATE["identcalls"] += 1
        bad = ident_errors(orig, rs, res)
        if bad:
            STATE["ident"].append(f"{tag}: {bad[0]}")
    return res


def ident_errors(orig, rs, res):
    """Every report fingerprint named in a view equals the AV-A3 fingerprint of that attempt's report (I17)."""
    v = res["retry"]
    if v is None:
        return []
    out = []
    provs = [i for i in v["items"]] + [e["credited"] for e in v["conflicts"]] + [e["observed"] for e in v["conflicts"]]
    provs += [e["original"] for e in v["inconsistent"]] + [e["observed"] for e in v["inconsistent"]]
    for p in provs:
        cands = [orig] + list(rs)
        rec = next((r for r in cands if isinstance(r, dict) and scanon(r.get("attemptId")) == scanon(p["attempt"])
                    and scanon(r.get("sequence")) == scanon(p["sequence"])), None)
        if rec is None:
            out.append(f"{p['attempt']!a}: no such record")
            continue
        try:
            want = a3.fingerprint(rec["report"])
        except Exception as e:
            out.append(f"{p['attempt']!a}: the AV-A3 fingerprint of its report is not computable ({type(e).__name__}) but the view names {p['report']}")
            continue
        if scanon(want) != scanon(p["report"]):
            out.append(f"{p['attempt']!a}: report fingerprint {p['report']} is not the AV-A3 fingerprint {want}")
        elif scanon(p["actualResults"]) != scanon(rec["report"]["inputs"]["actualResults"]):
            out.append(f"{p['attempt']!a}: actualResults differ from the report's")
    return out


def jl(v):
    return json.loads(json.dumps(v))


def reduced(res):
    """expectations.md §6.1"""
    if res["outcome"] != "ASSESSED":
        return {"outcome": res["outcome"], "refused": [], "retry": None}
    v = res["retry"]
    out = {"outcome": "ASSESSED", "refused": [[e["attemptId"], e["sequence"], e["reasons"]] for e in res["refused"]], "retry": None}
    if v is not None:
        mm = v["measure"]
        out["retry"] = {"admitted": v["admitted"], "contributing": v["contributing"],
                        "conflicts": [[f"{e['caseId']}/{e['targetId']}", e["credited"]["attempt"], e["observed"]["attempt"], e["differences"]] for e in v["conflicts"]],
                        "inconsistent": [[f"{e['caseId']}/{e['targetId']}", e["observed"]["attempt"], e["differences"]] for e in v["inconsistent"]],
                        "score": mm["score"], "withheld": mm["withheld"], "claimed": mm["claimed"]}
    return jl(out)


def pointers_of(diags):
    return [d.split(": ", 1)[0] for d in diags]


# ---------------------------------------------------------------- checks

def check_named(cid):
    res = run(*c.named4(cid), cid, ident=True)
    got, want = jl(ac.project(res)), EXPECTED["cases"][cid]
    if got != want:
        return False, f"\n      got  {json.dumps(got)}\n      want {json.dumps(want)}", 1
    ds = res["diagnostics"] if res["outcome"] != "ASSESSED" else [d for e in res["refused"] for d in e["diagnostics"]]
    for kind, ptr in EXPECTED["diagnostics"].get(cid, []):
        ps = pointers_of(ds)
        if not (ptr in ps if kind == "exact" else o4.located(ps, ptr)):
            return False, f"no diagnostic {kind} at {ptr!a}: {ds[:4]!a}", 1
    r = got["retry"]
    return True, ("outcome " + got["outcome"] if got["original"] is None else
                  f"refused {[(e[0], e[2]) for e in got['refused']]!a}; " + ("no view" if r is None else
                  f"score {r['measure']['score']} diagnostic {r['measure']['diagnosticScore']} withheld {r['measure']['withheld']} "
                  f"conflicts {[x[3] for x in r['conflicts']]} inconsistent {[x[2] for x in r['inconsistent']]}")), 0


def generated(name, ents, expect, tagfmt=None):
    """ents: [(tag, builder, expected reduced projection, location (pointer or None))]"""
    bad, wrong, raised = [], 0, 0
    for tag, build, want, loc in ents:
        try:
            res = run(*build(), tag, ident=False)
        except Exception as e:
            raised += 1
            bad.append(f"{tag!a}: {type(e).__name__}")
            continue
        got = reduced(res)
        ok = got == want
        if ok and loc is not None:
            ds = res["diagnostics"] if res["outcome"] != "ASSESSED" else [d for e in res["refused"] for d in e["diagnostics"]]
            ok = o4.located(pointers_of(ds), loc)
        if not ok:
            wrong += 1
            bad.append(f"{tag!a}: got {json.dumps(got)[:300]}")
    n = len(ents)
    note = f"{n} histories equal the oracle" if not bad else f"{wrong} wrong + {raised} raised of {n}; " + (
        f"all: {bad}" if len(bad) <= 10 else f"first {bad[:2]}")
    return not bad, note, wrong


def check_typeeq(which):
    ents = []
    if which == "TYPEEQ":
        for tag, x, y, b in c.typeeq():
            ents.append((tag, b, o4.pair_projection(o4.jeq(x, y), "c2/f", "/urgency"), None))
    elif which == "TYPEEQ-ORIG":
        for tag, x, y, b in c.typeeq_orig():
            ents.append((tag, b, o4.pair_projection(o4.jeq(x, y), "c1/f", "/urgency", original=True), None))
    elif which == "TYPEEQ-M":
        for tag, x, y, b in c.typeeq_m():
            ents.append((tag, b, o4.pair_projection(o4.jeq(x, y), "c2/f", "/status/value"), None))
    else:
        for tag, x, y, b in c.mset():
            ents.append((tag, b, o4.pair_projection(o4.field_eq("/evidence/causes", x, y), "c2/q", "/evidence/causes"), None))
    return generated(which, ents, None)


def check_subst(which):
    b, k, o, r = c.r2w()
    ents, noops = [], 0
    for tag, p, variant, v, kind in c.subst_entries(which):
        want, e = o4.subst_projection(which, o, r, p, v, kind, c.MISSING)
        if want is None:
            noops += 1
            continue
        loc = (f"{p}/{v}" if kind == "add" else p) if o4.needs_location(want) else None
        ents.append((tag, (lambda p=p, v=v, kind=kind: c.subst_history(which, p, v, kind)), want, loc))
    ok, note, wrong = generated(which, ents, None)
    return ok, note + f" ({noops} no-op substitutions skipped)", wrong


def check_multi():
    return generated("MULTI", [(tag, b, o4.multi_projection(spec), None) for tag, spec, order, b in c.multi()], None)


def obs(path, cls, expected, actual):
    return {"item": {"status": "matched", "fields": [{"path": path, "class": cls, "reason": None, "expected": expected, "actual": actual}]}, "class": "evaluated"}


def check_equiv_diff():
    bad, n = [], 0
    for pool, path, cls, mk in ((c.POOL_EQ, "/urgency", "untested", lambda v: (None, v)),
                                ([v for v in c.POOL_EQ if v is not None], "/status/value", "matched", lambda v: (v, v)),
                                (c.POOL_SET, "/evidence/causes", "matched", lambda v: (v, v))):
        for x, y in itertools.product(pool, pool):
            n += 1
            a, b = obs(path, cls, *mk(x)), obs(path, cls, *mk(y))
            eq = o4.field_eq(path, x, y)
            e, d = ac.equivalent(a, b), ac.differences(a, b)
            if e != eq or d != ([] if eq else [path]):
                bad.append(f"{x!a} vs {y!a}: equivalent {e} differences {d}, oracle equal {eq}")
    return not bad, f"{n} pairs: equivalent = oracle equality and differences = [] exactly when equivalent" if not bad else f"{len(bad)}/{n} wrong, first {bad[:2]}", len(bad)


NAMED = list(EXPECTED["cases"])


def full_out(args, tag):
    return scanon(run(*args, tag))


def prop(name, fn):
    bad = []
    for cid in NAMED:
        try:
            m = fn(cid)
        except Exception as e:
            bad.append(f"{cid}: {type(e).__name__}")
            continue
        if m:
            bad.append(f"{cid}: {m}")
    return not bad, (f"{len(NAMED)} named cases" if not bad else f"{len(bad)}/{len(NAMED)} differ, first {bad[:3]!a}"), len([x for x in bad if ": " in x])


def p_member_order(cid):
    b, k, o, rs = c.named4(cid)
    one = full_out((b, k, o, rs), cid)
    two = full_out(tuple(c.reverse_members(x) for x in (b, k, o, rs)), cid + " reversed members")
    return None if one == two else "output changed when object members were reversed"


def p_copies(cid):
    base = c.named4(cid)
    one = full_out(base, cid)
    for how, args in (("deep copy", copy.deepcopy(base)), ("shared copy", r3.share(list(copy.deepcopy(base)), {})), ("JSON round trip", jl(list(base)))):
        if full_out(tuple(args), f"{cid} {how}") != one:
            return f"{how} gives a different output"
    return None


def p_permute(cid):
    b, k, o, rs = c.named4(cid)
    one = full_out((b, k, o, rs), cid)
    for perm in itertools.permutations(range(len(rs))):
        if full_out((b, k, o, [copy.deepcopy(rs[i]) for i in perm]), f"{cid} order {perm}") != one:
            return f"retry order {perm} gives a different output"
    return None


def p_repeat(cid):
    return None if full_out(c.named4(cid), cid) == full_out(c.named4(cid), cid + " again") else "a second run differs"


def p_orig_fixed(cid):
    b, k, o, rs = c.named4(cid)
    res = run(b, k, o, rs, cid)
    if res["outcome"] != "ASSESSED":
        return None
    alone = run(b, k, copy.deepcopy(o), [], cid + " without retries")
    return None if scanon(res["original"]) == scanon(alone["original"]) else "the original measure depends on the retries"


def check_audit4():
    src = open(os.path.join(HERE, "account4.py"), encoding="utf-8").read()
    tree = ast.parse(src)
    skip = set()

    def mentions_fault(node):
        return any(isinstance(x, ast.Name) and x.id == "FAULT" for x in ast.walk(node))
    for node in ast.walk(tree):  # fault-switch branches (`if FAULT ...:`) and their tests are outside the audited path
        if isinstance(node, ast.If) and mentions_fault(node.test):
            for sub in [node.test] + node.body:
                for x in ast.walk(sub):
                    skip.add(id(x))
    found = []
    for node in ast.walk(tree):
        if isinstance(node, ast.Assert):
            found.append(f"line {node.lineno}: assert statement")
        if id(node) in skip:
            continue
        if isinstance(node, ast.Compare):
            for op, right in zip(node.ops, node.comparators):
                if isinstance(op, (ast.Is, ast.IsNot)):
                    okc = isinstance(right, ast.Constant) and right.value in (None, True, False)
                    okt = isinstance(right, ast.Name) and right.id in ("int", "str", "bool", "dict", "list", "float")
                    if not (okc or okt):
                        found.append(f"line {node.lineno}: identity comparison")
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "id":
            found.append(f"line {node.lineno}: id()")
        if isinstance(node, ast.Constant) and isinstance(node.value, str) and ("<absent>" in node.value or "\ufffd" in node.value):
            found.append(f"line {node.lineno}: sentinel or replacement-character constant")
        if isinstance(node, ast.Call):
            for kw in node.keywords:
                if kw.arg == "errors" and not (isinstance(kw.value, ast.Constant) and kw.value.value == "surrogatepass"):
                    found.append(f"line {node.lineno}: errors= other than surrogatepass")
            if isinstance(node.func, ast.Attribute) and node.func.attr in ("encode", "decode") and len(node.args) >= 2:
                if not (isinstance(node.args[1], ast.Constant) and node.args[1].value == "surrogatepass"):
                    found.append(f"line {node.lineno}: lossy error handler")
        if isinstance(node, (ast.Import, ast.ImportFrom)):
            names = [a.name for a in node.names] + ([node.module] if isinstance(node, ast.ImportFrom) and node.module else [])
            if "hashlib" in names:
                found.append(f"line {node.lineno}: hashlib")
    return not found, ("no identity use, sentinel, replacement character, lossy error handler, hashlib or assert outside fault switches"
                       if not found else "; ".join(found)), len(found)


def check_r3_reg(fault, full):
    """The Repair 3 suite, unchanged, with its accounting module bound to account4 (AUDIT-IDENTITY excluded)."""
    saved_hits, saved_fault = dict(ac.HITS), ac.FAULT
    r3.ac = ac
    try:
        out, hits, calls = r3.run_checks(fault, full)
    finally:
        merged = dict(saved_hits)
        for h, n in ac.HITS.items():
            merged[h] = merged.get(h, 0) + n
        ac.HITS.clear()
        ac.HITS.update(merged)
        ac.FAULT = saved_fault
    names = [n for n in r3.EXPECTED["checks"] if n != "AUDIT-IDENTITY"]
    failing = [n for n in names if not out.get(n, (False,))[0]]
    exc = sorted({x for n in failing for x in out[n][2]}) if failing else []
    wrong = sum(1 for n in failing if not out[n][2])
    note = f"{len(names) - len(failing)}/{len(names)} Repair 3 checks pass ({calls} calls, {'full' if full else 'fault subset'})"
    if failing:
        note += f"; failing {failing[:6]}" + (f"; first: {out[failing[0]][1][:200]}" if failing else "")
    return not failing, note, wrong, exc


# ---------------------------------------------------------------- one run of every check

def guarded(fn, *a):
    STATE["exc"] = set()
    try:
        r = fn(*a)
    except Exception as e:
        return False, f"exception {type(e).__name__}: {e}"[:300], 0, [type(e).__name__]
    exc = sorted(set(STATE["exc"]) | set(r[3] if len(r) > 3 else []))
    return r[0], r[1], r[2], exc


def run_checks(fault, full):
    ac.FAULT = fault
    ac.HITS.clear()
    STATE.update(calls=0, mutated=[], raised={}, unsafe=[], ident=[], identcalls=0)
    out = {}
    for cid in NAMED:
        out[cid] = guarded(check_named, cid)
    for g in ("TYPEEQ", "TYPEEQ-ORIG", "TYPEEQ-M", "MSET"):
        out[g] = guarded(check_typeeq, g)
    out["SUBST-RETRY"] = guarded(check_subst, "retry")
    out["SUBST-ORIGINAL"] = guarded(check_subst, "original")
    out["MULTI"] = guarded(check_multi)
    out["EQUIV-DIFF"] = guarded(check_equiv_diff)
    out["MEMBER-ORDER"] = guarded(prop, "MEMBER-ORDER", p_member_order)
    out["COPIES"] = guarded(prop, "COPIES", p_copies)
    out["PERMUTE"] = guarded(prop, "PERMUTE", p_permute)
    out["REPEAT"] = guarded(prop, "REPEAT", p_repeat)
    out["ORIG-FIXED"] = guarded(prop, "ORIG-FIXED", p_orig_fixed)
    out["AUDIT4"] = guarded(check_audit4)
    out["R3-REG"] = guarded(check_r3_reg, fault, full)
    ac.FAULT = fault  # (restored by check_r3_reg; kept explicit)
    n = STATE["calls"]
    out["DIAG-SAFE"] = (not STATE["unsafe"], f"{n} calls; unsafe diagnostics or outputs in {len(STATE['unsafe'])}" +
                        (f", first {STATE['unsafe'][:2]!a}" if STATE["unsafe"] else ""), len(STATE["unsafe"]), [])
    out["IDENT"] = (not STATE["ident"], f"{STATE['identcalls']} calls with views checked; " +
                    ("every named fingerprint is the AV-A3 fingerprint" if not STATE["ident"] else f"{len(STATE['ident'])} wrong, first {STATE['ident'][:1]!a}"),
                    len(STATE["ident"]), [])
    out["NOMUTATE"] = (not STATE["mutated"], f"{n} calls; inputs changed in {len(STATE['mutated'])}" +
                       (f", first {STATE['mutated'][:3]!a}" if STATE["mutated"] else ""), len(STATE["mutated"]), [])
    raised = STATE["raised"]
    out["NO-EXCEPTION"] = (not raised, f"{n} calls; " + ("none raised" if not raised else
                           "; ".join(f"{k} x{len(v)} first {v[:2]!a}" for k, v in sorted(raised.items()))), sum(len(v) for v in raised.values()), [])
    hits = dict(ac.HITS)
    ac.FAULT = None
    return out, hits, n


def fault_job(f):
    t = time.time()
    got, hits, calls = run_checks(f, False)
    return f, got, hits, calls, time.time() - t


def hist_r3_start():
    return subprocess.Popen([sys.executable, "-B", os.path.join(A4, "repair-3", "check-a4-r3.py")], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)


def hist_r3_finish(p):
    """HIST-R3 (expectations.md §5): exit 1, the recorded output exactly (timings excepted), exactly the four accepted misses."""
    out, err = p.communicate()
    h = EXPECTED["historicalR3"]
    norm = lambda s: [re.sub(h["timing"], "N s", x) for x in s.splitlines()]
    ref = open(os.path.join(A4, h["reference"].split("AV-A4/", 1)[1]), encoding="utf-8").read()
    got, want = norm(out), norm(ref)
    failing = sorted(re.match(r"FAIL fault (\S+):", x).group(1) for x in out.splitlines() if x.startswith("FAIL fault "))
    other_fail = [x for x in out.splitlines() if x.startswith("FAIL") and not x.startswith("FAIL fault ")]
    last = out.strip().splitlines()[-1] if out.strip() else ""
    why = []
    if p.returncode != h["exit"]:
        why.append(f"exit {p.returncode}")
    if failing != h["failing"]:
        why.append(f"failing faults {failing}")
    if other_fail:
        why.append(f"other failing lines {other_fail[:3]}")
    if last != h["summary"]:
        why.append(f"summary {last!r}")
    if got != want:
        diff = next((i for i, (x, y) in enumerate(zip(got, want)) if x != y), min(len(got), len(want)))
        why.append(f"output differs from {h['reference']} at line {diff + 1} ({len(got)} vs {len(want)} lines)")
    if err.strip():
        why.append(f"stderr {err.strip().splitlines()[-1][:200]}")
    note = (f"exit {p.returncode}; {len(got)} lines equal to the recorded run (timings excepted); failing faults {failing} only "
            f"(D-R3-P1..P4); {last}") if not why else "; ".join(why)
    return not why, note, 0 if not why else 1, []


def main(argv):
    quick = "--quick" in argv
    node = subprocess.run(["node", "--version"], capture_output=True, text=True).stdout.strip()
    print(f"node {node}; python {sys.version.split()[0]}; optimize {sys.flags.optimize}", flush=True)
    hist = None if quick else hist_r3_start()
    order = EXPECTED["checks"]
    t = time.time()
    clean, hits0, calls = run_checks(None, True)
    if hist is not None:
        clean["HIST-R3"] = ("pending",)
    for k in order:
        if k == "HIST-R3":
            continue
        ok, note = clean.get(k, (False, "not run"))[:2]
        print(f"{'ok  ' if ok else 'FAIL'} {k}: {note}", flush=True)
    print(f"     clean run: {calls} calls, {time.time() - t:.1f} s; hits on the clean run {hits0}", flush=True)
    if quick:
        n_ok = sum(1 for k in order if k != "HIST-R3" and clean[k][0])
        print(f"check-a4-r4 --quick: {n_ok}/{len(order) - 1} checks (development mode; not a verification result)")
        return 0 if n_ok == len(order) - 1 and not hits0 else 1
    fault_ok, detected = [], 0
    t = time.time()
    with multiprocessing.get_context("fork").Pool(min(8, os.cpu_count() or 1)) as pool:
        results = pool.map(fault_job, list(EXPECTED["faults"]), chunksize=1)
    for f, got, hits, fcalls, secs in results:
        pred = EXPECTED["faults"][f]
        failing = [k for k in order if k in got and not got[k][0] and (clean[k][0] or got[k][2] > clean[k][2] or got[k][3] != clean[k][3])]
        why = []
        if hits.get(f, 0) == 0:
            why.append("no hit")
        for k, mode in pred.items():
            ok, note, wrong, exc = got[k]
            base = 0 if clean[k][0] else clean[k][2]  # a check that already fails on the clean run must fail MORE
            if ok:
                why.append(f"{k} passed")
            elif mode == "wrong" and wrong <= base:
                why.append(f"{k} failed only by exception {exc}" if not base else f"{k}: no wrong outcome beyond the clean run's {base}")
            elif mode != "wrong" and mode not in exc:
                why.append(f"{k} failed without {mode} (exceptions {exc})")
        other = {h: n for h, n in hits.items() if h != f}
        if other:
            why.append(f"other switches hit {other}")
        det = hits.get(f, 0) > 0 and bool(failing)
        detected += det
        ok = not why
        fault_ok.append(ok)
        extra = [k for k in failing if k not in pred]
        print(f"{'ok  ' if ok else 'FAIL'} fault {f}: hits {hits.get(f, 0)}; detected {'yes' if det else 'NO'}; predicted "
              f"{sum(1 for k in pred if not got[k][0])}/{len(pred)} failing as predicted; extra failing {extra}; {secs:.1f} s"
              + ("" if ok else f"\n      {'; '.join(why)}"), flush=True)
    print(f"     fault campaign: {len(results)} faults, {time.time() - t:.1f} s; detected {detected}/{len(results)}; "
          f"as predicted {sum(fault_ok)}/{len(results)}", flush=True)
    after, hits1, _ = run_checks(None, True)
    keys = [k for k in order if k != "HIST-R3"]
    after_ok = not hits1 and json.dumps([after[k] for k in keys]) == json.dumps([clean[k] for k in keys])
    print(f"{'ok  ' if after_ok else 'FAIL'} clean run after the faults: identical to the first", flush=True)
    clean["HIST-R3"] = hist_r3_finish(hist)
    print(f"{'ok  ' if clean['HIST-R3'][0] else 'FAIL'} HIST-R3: {clean['HIST-R3'][1]}", flush=True)
    clean_ok = [k for k in order if clean[k][0]] if not hits0 else []
    total = len(order) + len(fault_ok) + 1
    passed = len(clean_ok) + sum(fault_ok) + after_ok
    print(f"check-a4-r4: {passed}/{total} as predicted ({len(clean_ok)}/{len(order)} checks, {sum(fault_ok)}/{len(fault_ok)} faults, "
          f"clean rerun {int(after_ok)}/1); not as predicted: {[k for k in order if not clean[k][0]] + [f for f, ok in zip(EXPECTED['faults'], fault_ok) if not ok]}")
    return 0 if passed == total else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
