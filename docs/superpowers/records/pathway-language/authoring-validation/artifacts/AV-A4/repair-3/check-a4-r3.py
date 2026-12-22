#!/usr/bin/env python3
"""AV-A4 Repair 3 checker: the NORMATIVE verification suite of Repair 3. Written AFTER the expectations commit
0e285042 (expectations.md, expected.json, world.py, oracle.py). It reads those files and never writes them.

It runs the unchanged earlier suites as prerequisites, then every check of expected.json against account3.py, then
the fault campaign F01-F33 (each fault in its own process), then a clean rerun that must equal the first.
A fault is detected only when it hit, every intended check of expected.json fails, those failures are not uncaught
exceptions (except F19/F20, which must fail by their predicted exception), and the clean runs pass.

  python3 check-a4-r3.py [--lib <libs/pathway-language with dist/>] [--quick]
      --quick: no prerequisites, no fault campaign (development only; never the verification result)
"""
import ast
import copy
import importlib.util
import itertools
import json
import multiprocessing
import os
import random
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
A4 = os.path.dirname(HERE)
REPO = os.path.abspath(os.path.join(HERE, *[".."] * 8))


def load(name, path):
    s = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(s)
    s.loader.exec_module(m)
    return m


w = load("world_r3", os.path.join(HERE, "world.py"))
o = load("oracle_r3", os.path.join(HERE, "oracle.py"))
ac = load("account3", os.path.join(HERE, "account3.py"))
r2, ca, a3 = w.r2, w.ca, w.a3
r1 = r2.r1
EXPECTED = json.load(open(os.path.join(HERE, "expected.json"), encoding="utf-8"))
R2EXP = json.load(open(os.path.join(A4, "repair-2", "expected.json"), encoding="utf-8"))
BIG = 10 ** 6
scanon = ac.scanon
OBSERVED = {"matched", "mismatched", "missing-output", "missing-target", "unsupported"}
EDITED = ["RSx2", "RSxy", "RSx-b", "R-03y", "R-01-stale", "R-01-pred2", "R-03c", "R-01c", "CFG", "ID-10b", "ID-01", "ID-02a", "ID-10c",
          "ID-03", "ID-04", "Hn10-fail", "Hn11-fail"]

STATE = {"calls": 0, "mutated": [], "raised": {}}


class Fail(Exception):
    pass


def run(b, k, orig, rs, tag=""):
    """Every call of the implementation goes through here: counts calls, detects input mutation, records exceptions."""
    STATE["calls"] += 1
    before = scanon([b, k, orig, rs])
    try:
        res = ac.account(b, k, orig, rs)
    except Exception as e:
        STATE["raised"].setdefault(type(e).__name__, []).append(tag)
        raise
    if scanon([b, k, orig, rs]) != before:
        STATE["mutated"].append(tag)
    return res


def jl(v):
    return json.loads(json.dumps(v))


def P(res):
    return jl(ac.project(res))


# ---------------------------------------------------------------- populations

def named_assessed():
    return [c for c, e in EXPECTED["cases"].items() if e["outcome"] == "ASSESSED"]


def histories(full):
    """[(tag, builder)]: matrix histories (abstract, concrete builder)."""
    ents = w.matrix()
    return ents if full else w.fault_subset(ents)


def inv_population(full):
    pop = [(c, (lambda c=c: w.named(c))) for c in named_assessed()]
    for name, os_, st in w.matrix():
        if len(st) <= 2 or (full and len(st) == 4):
            if os_ == "IV":
                continue
            pop.append((name, (lambda os_=os_, st=st: w.concrete_history(w.abstract_history(os_, st)))))
    return pop


# ---------------------------------------------------------------- checker-side helpers (independent of account3)

def eligible_obs(rep, cid, tid):
    if not isinstance(rep, dict):
        return False
    case_reasons = {r for c in rep["cases"] for r in c["reasons"]}
    sub_only = [r for r in rep["submission"]["reasons"] if r not in case_reasons and ca.rank_of(r) <= 2]
    for c in rep["cases"]:
        if c["caseId"] != cid:
            continue
        for it in c["items"]:
            if it["targetId"] == tid:
                ranks = {ca.rank_of(r) for r in list(c["reasons"]) + sub_only}
                return not (ranks & {1, 2, 3, 4}) and it["status"] in OBSERVED
    return False


def rev_reasons(rec):
    rec = copy.deepcopy(rec)
    rep = rec.get("report") if isinstance(rec, dict) else None
    if isinstance(rep, dict):
        for c in rep.get("cases", []) if isinstance(rep.get("cases"), list) else []:
            if isinstance(c, dict) and isinstance(c.get("reasons"), list):
                c["reasons"].reverse()
        if isinstance(rep.get("submission"), dict) and isinstance(rep["submission"].get("reasons"), list):
            rep["submission"]["reasons"].reverse()
    return rec


def rev_lists(rec):
    rec = copy.deepcopy(rec)
    rep = rec.get("report") if isinstance(rec, dict) else None
    if isinstance(rep, dict) and isinstance(rep.get("cases"), list):
        rep["cases"].reverse()
        for c in rep["cases"]:
            if isinstance(c, dict) and isinstance(c.get("items"), list):
                c["items"].reverse()
                for it in c["items"]:
                    if isinstance(it, dict) and isinstance(it.get("fields"), list):
                        it["fields"].reverse()
    return rec


def share(v, memo):
    """Every canonically equal subtree becomes ONE shared object."""
    key = scanon(v)
    if isinstance(v, (dict, list)):
        if key in memo:
            return memo[key]
        out = {k: share(x, memo) for k, x in v.items()} if isinstance(v, dict) else [share(x, memo) for x in v]
        memo[key] = out
        return out
    return v


def failed_report(rep):
    rep = copy.deepcopy(rep)
    for c in rep["cases"]:
        c.update({"class": "engine-defect", "reasons": ["ENGINE-DEFECT"]})
        for it in c["items"]:
            it.update({"status": "not-evaluated", "fields": []})
    return w.finalize(rep)


def record_like(orig, aid, seq, rep):
    return {"attemptId": aid, "sequence": seq, "retryOf": orig["attemptId"], "execution": copy.deepcopy(rep["inputs"]["execution"]),
            "actualResults": copy.deepcopy(rep["inputs"]["actualResults"]), "report": rep}


def find_record(rs, aid):
    """The record with this attemptId, or an empty record (so a check reports a missing supplier instead of raising)."""
    return next((r for r in rs if isinstance(r, dict) and r.get("attemptId") == aid), {"report": None})


# ---------------------------------------------------------------- invariance checks

def inv_checks(full):
    pop = inv_population(full)
    res = {f"INV-{i:02d}": [0, []] for i in list(range(1, 16))}
    for tag, build in pop:
        b, k, orig, rs = build()
        base = run(b, k, orig, rs, tag)
        bf, bp = scanon(base), P(base)

        def bad(n, why):
            res[n][1].append(f"{tag}: {why}")

        def count(n):
            res[n][0] += 1
        # INV-01 permutations
        n = len(rs)
        perms = list(itertools.permutations(range(n))) if n <= 3 else [random.Random(f"{tag}:{i}").sample(range(n), n) for i in range(6)]
        for pm in perms:
            b2, k2, o2, rs2 = build()
            if scanon(run(b2, k2, o2, [rs2[i] for i in pm], tag)) != bf:
                bad("INV-01", f"permutation {list(pm)}")
        count("INV-01")
        b2, k2, o2, rs2 = build()
        if P(run(b2, k2, rev_reasons(o2), [rev_reasons(r) for r in rs2], tag)) != bp:
            bad("INV-02", "reason lists reversed")
        count("INV-02")
        b2, k2, o2, rs2 = build()
        if P(run(b2, k2, rev_lists(o2), [rev_lists(r) for r in rs2], tag)) != bp:
            bad("INV-03", "case/item/field lists reversed")
        count("INV-03")
        b2, k2, o2, rs2 = build()
        if scanon(run(copy.deepcopy(b2), copy.deepcopy(k2), copy.deepcopy(o2), [copy.deepcopy(r) for r in rs2], tag)) != bf:
            bad("INV-04", "independent deep copies")
        sh = share([b2, k2, o2, rs2], {})
        if scanon(run(sh[0], sh[1], sh[2], sh[3], tag)) != bf:
            bad("INV-04", "shared equal subtrees")
        count("INV-04")
        b2, k2, o2, rs2 = jl(build())
        if scanon(run(b2, k2, o2, rs2, tag)) != bf:
            bad("INV-05", "JSON round trip")
        count("INV-05")
        # INV-06
        b2, k2, o2, rs2 = build()
        mal = {"attemptId": "zzmal", "sequence": BIG, "retryOf": o2["attemptId"], "execution": copy.deepcopy(o2["execution"]),
               "actualResults": copy.deepcopy(o2["actualResults"]), "report": "bad"}
        got = P(run(b2, k2, o2, rs2 + [mal], tag))
        mine = [e for e in got["refused"] if e[0] == "zzmal"]
        rest = dict(got, refused=[e for e in got["refused"] if e[0] != "zzmal"])
        if rest != bp or len(mine) != 1 or "RETRY-REPORT-INVALID" not in mine[0][2]:
            bad("INV-06", "fresh malformed retry")
        if bp["retry"] is not None:
            reuse = bp["retry"]["admitted"][0]
            b2, k2, o2, rs2 = build()
            got = P(run(b2, k2, o2, rs2 + [dict(mal, attemptId=reuse)], tag))
            ent = [e for e in got["refused"] if e[0] == reuse]
            if len(ent) != 2 or any("ATTEMPT-ID-CONFLICT" not in e[2] for e in ent) or (got["retry"] and reuse in got["retry"]["admitted"]):
                bad("INV-06", f"malformed retry reusing {reuse}")
        count("INV-06")
        view = base["retry"]
        if view is not None and view["contributing"]:
            # INV-07
            b2, k2, o2, rs2 = build()
            sup = find_record(rs2, view["contributing"][0])
            cp = dict(copy.deepcopy(sup), attemptId="zzcopy", sequence=BIG)
            got = P(run(b2, k2, o2, rs2 + [cp], tag))
            if got["retry"] is None or got["retry"]["items"] != bp["retry"]["items"] or got["retry"]["conflicts"] != bp["retry"]["conflicts"]:
                bad("INV-07", "a copy of a supplier changed credit or conflicts")
            count("INV-07")
            # INV-08
            if not view["conflicts"]:
                it = next(i for i in view["items"] if i["recovered"])
                b2, k2, o2, rs2 = build()
                rep = copy.deepcopy(find_record(rs2, it["attempt"])["report"])
                key = f"{it['caseId']}/{it['targetId']}"
                if not isinstance(rep, dict):
                    bad("INV-08", f"supplier {it['attempt']} of {key} not found")
                else:
                    f0 = next(f for f in w.item_of(rep, it["caseId"], it["targetId"])["fields"] if f["path"])
                    w.mismatch(rep, it["caseId"], it["targetId"], f0["path"], "Zdiff-INV-08")
                    w.finalize(rep)
                    got = P(run(b2, k2, o2, rs2 + [record_like(o2, "zzdiff", BIG, rep)], tag))
                    v = got["retry"]
                    new = [] if v is None else [c for c in v["conflicts"] if c not in bp["retry"]["conflicts"]]
                    if (v is None or v["items"] != bp["retry"]["items"] or len(new) != 1 or new[0][:3] != [key, it["attempt"], "zzdiff"]
                            or "EVALUATED-RESULT-CONFLICT" not in v["measure"]["withheld"] or v["measure"]["score"] is not None or v["measure"]["claimed"]):
                        bad("INV-08", f"a differing observation of {key}")
                count("INV-08")
        # INV-09
        b2, k2, o2, rs2 = build()
        oseq = o2["sequence"]
        shifted = []
        for r in rs2:
            r = copy.deepcopy(r)
            if isinstance(r, dict) and type(r.get("sequence")) is int and r["sequence"] > oseq:
                r["sequence"] += 1
            shifted.append(r)
        fr = record_like(o2, "zzfail", oseq + 1, failed_report(o2["report"]))
        got = P(run(b2, k2, o2, [fr] + shifted, tag))
        sel = lambda p: None if p["retry"] is None else {x: p["retry"][x] for x in ("items", "conflicts", "inconsistent", "measure")}
        if bp["retry"] is not None or got["retry"] is not None:
            if got["retry"] is None or (bp["retry"] is not None and sel(got) != sel(bp)) or (
                    bp["retry"] is None and any(v[2] for v in got["retry"]["items"].values())):
                bad("INV-09", "an inserted external failure changed the view")
        count("INV-09")
        # INV-10
        b2, k2, o2, rs2 = build()
        rep = copy.deepcopy(o2["report"])
        rep["inputs"]["predictions"] = [{"scheme": "ppl-av-predictions/1", "sha256": w.h("INV-10 another baseline")}]
        got = P(run(b2, k2, o2, rs2 + [record_like(o2, "zzpred", BIG, rep)], tag))
        mine = [e for e in got["refused"] if e[0] == "zzpred"]
        if got["original"] != bp["original"] or got["retry"] != bp["retry"] or len(mine) != 1 or "RETRY-BASELINE-DIFFERS" not in mine[0][2]:
            bad("INV-10", "a changed-prediction attempt")
        count("INV-10")
        # INV-11
        b2, k2, o2, rs2 = build()
        if P(run(b2, k2, o2, [], tag))["original"] != bp["original"]:
            bad("INV-11", "original changed by the history")
        count("INV-11")
        # INV-12, INV-13, INV-14
        if view is not None:
            refused_ids = {scanon(e["attemptId"]) for e in base["refused"]}
            admitted = view["admitted"]
            for it in view["items"]:
                elig = [a for a in admitted if eligible_obs(find_record(rs, a)["report"], it["caseId"], it["targetId"])]
                if it["recovered"]:
                    if it["attempt"] not in admitted or not elig or elig[0] != it["attempt"]:
                        bad("INV-12", f"{it['caseId']}/{it['targetId']} supplier {it['attempt']} vs eligible {elig}")
                elif it["primary"] == "not-evaluated" and elig:
                    bad("INV-12", f"{it['caseId']}/{it['targetId']} not recovered though {elig} observed it")
                if it["recovered"] and scanon(it["attempt"]) in refused_ids:
                    bad("INV-13", "a refused supplier")
            for e in view["conflicts"] + view["inconsistent"]:
                if e["observed"]["attempt"] not in admitted or scanon(e["observed"]["attempt"]) in refused_ids:
                    bad("INV-13", "a refused observation")
            if set(map(scanon, admitted)) & refused_ids:
                bad("INV-13", "admitted and refused share an identifier")
            count("INV-12")
            count("INV-13")
        keyset = sorted(scanon(list(x)) for x in k)
        for m, items in ((base["original"], None), (view["measure"] if view else None, view["items"] if view else None)):
            if m is None:
                continue
            if sum(m["counts"].values()) != m["denominator"] or m["denominator"] != len(k) or m["numerator"] != m["counts"]["match"]:
                bad("INV-14", "counts do not sum to the baseline")
            if items is not None and sorted(scanon([i["caseId"], i["targetId"]]) for i in items) != keyset:
                bad("INV-14", "view items are not the baseline keys")
        count("INV-14")
        b2, k2, o2, rs2 = build()
        if scanon(run(b2, k2, o2, rs2, tag)) != bf:
            bad("INV-15", "a second run differs")
        count("INV-15")
    out = {}
    for n, (cnt, bads) in res.items():
        out[n] = (not bads and cnt > 0, f"{cnt} histories" + (f"; {len(bads)} failures, first: {bads[:3]}" if bads else ""))
    return out


def inv_named():
    out = {}
    z1, z2 = P(run(*w.named("Z-01"), "Z-01")), P(run(*w.named("Z-02"), "Z-02"))
    b, k, orig, rs = w.named("Z-01")
    full = run(b, k, orig, rs, "Z-01")
    it = next(i for i in full["retry"]["items"] if i["caseId"] == "c2")
    rep = rs[0]["report"]
    vals = sorted(scanon(f["actual"]) for f in w.item_of(rep, "c2", "q")["fields"])
    ok = (z1 == EXPECTED["cases"]["Z-01"] and z2 == EXPECTED["cases"]["Z-02"] and it["report"] == a3.fingerprint(rep)
          and vals == sorted(map(scanon, [[], 0, "", False])))
    out["INV-16"] = (ok, f"Z-01/Z-02 as expected; credited c2/q values {vals}")
    kres = run(*w.named("K-01"), "K-01")
    ok = P(kres) == EXPECTED["cases"]["K-01"] and sorted((i["caseId"], i["targetId"]) for i in kres["retry"]["items"]) == [("a", "b.c"), ("a.b", "c")]
    out["INV-17"] = (ok, "K-01 keys distinct" if ok else f"K-01 {P(kres)}")
    bads = []
    for c in ("R5-23", "R5-24"):
        res = run(*w.named(c), c)
        if res["retry"] is not None:
            bads.append(c)
    b, k, orig, r, f = w.malformed_base()
    n = 0
    for (p, ft, role, v) in w.catalogue():
        mut, ap = w.mutate(r, p, ft, v, role)
        if not ap or o.retry_codes(p, ft, v) is None:
            continue
        n += 1
        res = run(b, k, orig, [mut], f"INV-18 {p} {v}")
        if res["retry"] is not None:
            bads.append(f"{p} {v}")
    out["INV-18"] = (not bads, f"R5-23, R5-24 and {n} malformed-only histories: no view" + (f"; views in {bads[:3]}" if bads else ""))
    return out


# ---------------------------------------------------------------- the other checks

def check_real_valid():
    names = list(R2EXP["reports"]) + EDITED
    invalid = sorted(n for n in names if ac.report_diagnostics(w.get_report(n)))
    return invalid == sorted(EXPECTED["realInvalid"]), f"{len(names)} reports; invalid {invalid}"


def check_primary_audit():
    names = [n for n in list(R2EXP["reports"]) + EDITED if not ac.report_diagnostics(w.get_report(n))]
    diffs, n = [], 0
    for name in names:
        rep = w.get_report(name)
        case_reasons = {r for c in rep["cases"] for r in c["reasons"]}
        sub_only = [r for r in rep["submission"]["reasons"] if r not in case_reasons and ca.rank_of(r) <= 2]
        for c in rep["cases"]:
            reasons = list(c["reasons"]) + sub_only
            for it in c["items"]:
                n += 1
                p3 = ac.primary_of(it["status"], {ca.rank_of(x) for x in reasons})
                try:
                    p1 = r1.record(it["status"], reasons)["primary"]
                except ValueError as e:
                    p1 = f"raises {e}"
                if p1 != p3:
                    diffs.append([name, c["caseId"], it["targetId"], p1, p3])
    want = [["R-03c", "missing", "case:execution", "mismatch", "not-evaluated"]]
    return diffs == want, f"{n} items of {len(names)} reports; differences {diffs}"


def check_reports3():
    got = {n: w.get_report(n)["submission"]["verdict"] for n in EXPECTED["reports3"]}
    return got == EXPECTED["reports3"], json.dumps(got)


def check_audit_identity():
    src = open(os.path.join(HERE, "account3.py"), encoding="utf-8").read()
    tree = ast.parse(src)
    skip = set()
    for node in ast.walk(tree):  # the inert fault-switch branches (`if FAULT == "Fnn":`) are outside the audited path
        if isinstance(node, ast.If) and isinstance(node.test, ast.Compare) and isinstance(node.test.left, ast.Name) and node.test.left.id == "FAULT":
            for sub in node.body:
                for x in ast.walk(sub):
                    skip.add(id(x))
    found = []
    for node in ast.walk(tree):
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
    return not found, "no object-identity use outside fault switches" if not found else "; ".join(found)


def check_named(cid):
    got = P(run(*w.named(cid), cid))
    want = EXPECTED["cases"][cid]
    if got == want:
        r = got["retry"]
        return True, ("outcome " + got["outcome"] if got["original"] is None else
                      f"refused {[(e[0], e[2]) for e in got['refused']]}; " + ("no view" if r is None else
                      f"view {r['measure']['status']} score {r['measure']['score']} diagnostic {r['measure']['diagnosticScore']} withheld {r['measure']['withheld']}"))
    return False, f"\n      got  {json.dumps(got)}\n      want {json.dumps(want)}"


def check_r6_equiv():
    outs = [scanon(run(*w.named(c), c)) for c in ("R6-01", "R6-02", "R6-03", "R6-04")]
    return len(set(outs)) == 1, f"{len(set(outs))} distinct full outputs over R6-01..R6-04"


def r2_reduced(res):
    if res["outcome"] != "ASSESSED":
        return {"outcome": res["outcome"]}
    def m(x):
        return {"status": x["status"], "numerator": x["numerator"], "score": x["score"], "counts": {k: v for k, v in sorted(x["counts"].items()) if v}}
    v = res["retry"]
    return jl({"original": m(res["original"]), "refused": [[e["attemptId"], e["sequence"], e["reasons"]] for e in res["refused"]],
               "retry": None if v is None else {
                   "measure": m(v["measure"]), "admitted": v["admitted"], "contributing": v["contributing"],
                   "items": {f"{i['caseId']}/{i['targetId']}": [i["primary"], i["attempt"], i["recovered"]] for i in v["items"]},
                   "inconsistent": [[f"{e['caseId']}/{e['targetId']}", e["observed"]["attempt"]] for e in v["inconsistent"]],
                   "conflicts": [[f"{e['caseId']}/{e['targetId']}", e["credited"]["attempt"], e["observed"]["attempt"]] for e in v["conflicts"]]}})


def r2_want(cid):
    e = R2EXP["cases"][cid]["expect"]
    ov = EXPECTED["r2Overrides"].get(cid)
    if ov == "ORIGINAL-INVALID":
        return {"outcome": "ORIGINAL-INVALID"}
    def m(x):
        return {k: x[k] for k in ("status", "numerator", "score", "counts")}
    v = e["retry"]
    want = {"original": m(e["original"]), "refused": [[x["attemptId"], x["sequence"], x["reasons"]] for x in e["refused"]],
            "retry": None if v is None else {
                "measure": m(v["measure"]), "admitted": v["admitted"], "contributing": v["contributing"],
                "items": {k: [i["primary"], i["attempt"], i["recovered"]] for k, i in v["items"].items()},
                "inconsistent": [[x["key"], x["attempt"]] for x in v["inconsistent"]],
                "conflicts": [[x["key"], x["credited"], x["attempt"]] for x in v["conflicts"]]}}
    if isinstance(ov, dict):
        if "refused" in ov:
            want["refused"] = ov["refused"]
        if "score" in ov:
            want["retry"]["measure"]["score"] = ov["score"]
    return jl(want)


def check_r2_reg():
    bad, n = [], 0
    for cid in R2EXP["cases"]:
        n += 1
        got = r2_reduced(run(*w.named("R2:" + cid), "R2:" + cid))
        if got != r2_want(cid):
            bad.append(f"{cid}: got {json.dumps(got)[:400]} want {json.dumps(r2_want(cid))[:400]}")
    return not bad, f"{n} Repair 2 cases; {len(EXPECTED['r2Overrides'])} intentional differences" + (f"; {len(bad)} differ: {bad[:2]}" if bad else "")


def check_matrix(full):
    ents = histories(full)
    bad, exc = [], set()
    for name, os_, st in ents:
        ab = w.abstract_history(os_, st)
        try:
            got = P(run(*w.concrete_history(ab), name))
        except Exception as e:
            exc.add(type(e).__name__)
            bad.append(f"{name}: {type(e).__name__}")
            continue
        if got != jl(o.matrix_expect(ab)):
            bad.append(name)
    return not bad, f"{len(ents)} histories equal the oracle" if not bad else f"{len(bad)}/{len(ents)} differ, first {bad[:3]}", exc


def diag_pointers(diags):
    return [d.split(": ", 1)[0] for d in diags]


def check_malformed_retry():
    b, k, orig, r, f = w.malformed_base()
    bad, n, exc = [], 0, set()
    for (p, ft, role, v) in w.catalogue():
        mut, ap = w.mutate(r, p, ft, v, role)
        codes = o.retry_codes(p, ft, v)
        if not ap or codes is None:
            continue
        n += 1
        try:
            res = run(b, k, orig, [mut, f], f"MR {p} {v}")
        except Exception as e:
            exc.add(type(e).__name__)
            bad.append(f"{p} {v}: {type(e).__name__}")
            continue
        v_ = res["retry"]
        ok = (len(res["refused"]) == 1 and res["refused"][0]["reasons"] == codes and v_ is not None and v_["admitted"] == ["r2"]
              and v_["contributing"] == ["r2"] and v_["measure"]["score"] == "4/4" and not v_["conflicts"])
        if ok and o.needs_location(codes, v):
            ok = o.located(diag_pointers(res["refused"][0]["diagnostics"]), p)
        if not ok:
            bad.append(f"{p} {v}: {[(e['reasons'], e['diagnostics'][:2]) for e in res['refused']]}")
    return not bad, f"{n} malformed retries refused as predicted, each followed by a valid recovery" if not bad else f"{len(bad)}/{n} wrong, first {bad[:3]}", exc


def check_malformed_original():
    b, k, orig, r, f = w.malformed_base()
    bad, n, exc = [], 0, set()
    for (p, ft, role, v) in w.catalogue():
        mut, ap = w.mutate(orig, p, ft, v, role)
        if not ap or not o.original_invalid(p, ft, v):
            continue
        n += 1
        try:
            res = run(b, k, mut, [r], f"MO {p} {v}")
        except Exception as e:
            exc.add(type(e).__name__)
            bad.append(f"{p} {v}: {type(e).__name__}")
            continue
        ok = res["outcome"] == "ORIGINAL-INVALID" and res["original"] is None and res["retry"] is None
        if ok and o.needs_location(True, v):
            ok = o.located(diag_pointers(res["diagnostics"]), p)
        if not ok:
            bad.append(f"{p} {v}: {res['outcome']} {res['diagnostics'][:2]}")
    return not bad, f"{n} malformed originals give ORIGINAL-INVALID" if not bad else f"{len(bad)}/{n} wrong, first {bad[:3]}", exc


# ---------------------------------------------------------------- one run of every check

def guarded(fn, *a):
    """(ok, note, exception-types). An uncaught exception fails the check and is named."""
    try:
        r = fn(*a)
    except Exception as e:
        return False, f"exception {type(e).__name__}: {e}", [type(e).__name__]
    if len(r) == 3:
        return r[0], r[1], sorted(r[2])
    return r[0], r[1], []


def run_checks(fault, full):
    ac.FAULT = fault
    ac.HITS.clear()
    STATE.update(calls=0, mutated=[], raised={})
    out = {}
    out["REAL-VALID"] = guarded(check_real_valid)
    out["PRIMARY-AUDIT"] = guarded(check_primary_audit)
    out["REPORTS3"] = guarded(check_reports3)
    out["AUDIT-IDENTITY"] = guarded(check_audit_identity)
    for cid in EXPECTED["cases"]:
        out[cid] = guarded(check_named, cid)
    out["R6-EQUIV"] = guarded(check_r6_equiv)
    out["R2-REG"] = guarded(check_r2_reg)
    out["MATRIX"] = guarded(check_matrix, full)
    out["MALFORMED-RETRY"] = guarded(check_malformed_retry)
    out["MALFORMED-ORIGINAL"] = guarded(check_malformed_original)
    try:
        inv = inv_checks(full)
        for n_, r_ in inv.items():
            out[n_] = (r_[0], r_[1], [])
    except Exception as e:
        for i in range(1, 16):
            out[f"INV-{i:02d}"] = (False, f"exception {type(e).__name__}: {e}", [type(e).__name__])
    try:
        for n_, r_ in inv_named().items():
            out[n_] = (r_[0], r_[1], [])
    except Exception as e:
        for n_ in ("INV-16", "INV-17", "INV-18"):
            out[n_] = (False, f"exception {type(e).__name__}: {e}", [type(e).__name__])
    out["NOMUTATE"] = (not STATE["mutated"], f"{STATE['calls']} calls; inputs changed in {len(STATE['mutated'])}" +
                       (f", first {STATE['mutated'][:3]}" if STATE["mutated"] else ""), [])
    raised = STATE["raised"]
    out["NO-EXCEPTION"] = (not raised, f"{STATE['calls']} calls; " + ("none raised" if not raised else
                           "; ".join(f"{k} x{len(v)} first {v[:2]}" for k, v in sorted(raised.items()))), sorted(raised))
    hits = dict(ac.HITS)
    ac.FAULT = None
    return out, hits, STATE["calls"]


def fault_job(f):
    t = time.time()
    got, hits, calls = run_checks(f, False)
    return f, got, hits, calls, time.time() - t


def prerequisites(lib):
    pre = []
    for cmd, want in (([sys.executable, "-B", os.path.join(A4, "build-examples.py"), "--check"], None),
                      ([sys.executable, "-B", os.path.join(A4, "check-a4.py"), "--lib", lib], "check-a4: 11/11 as predicted"),
                      ([sys.executable, "-B", os.path.join(A4, "repair-1", "build-r1.py"), "--check"], None),
                      ([sys.executable, "-B", os.path.join(A4, "repair-1", "check-a4-r1.py"), "--lib", lib],
                       "check-a4-r1: 76/76 as predicted (61/61 checks, 12/12 faults, 3/3 prerequisites)"),
                      ([sys.executable, "-B", os.path.join(A4, "repair-2", "build-r2.py"), "--check"], None),
                      ([sys.executable, "-B", os.path.join(A4, "repair-2", "write-expected.py"), "--check"], None),
                      ([sys.executable, "-B", os.path.join(A4, "repair-2", "check-a4-r2.py"), "--lib", lib], "check-a4-r2: 85/85 as predicted"),
                      ([sys.executable, "-B", os.path.join(HERE, "write-expected.py"), "--check"], "write-expected: expected.json equal")):
        p = subprocess.run(cmd, capture_output=True, text=True)
        last = p.stdout.strip().splitlines()[-1] if p.stdout.strip() else ""
        ok = p.returncode == 0 and (want is None or last.startswith(want))
        pre.append(ok)
        print(f"{'ok  ' if ok else 'FAIL'} prerequisite {os.path.relpath(cmd[2], A4)}: exit {p.returncode}; {last}", flush=True)
    return pre


def main(argv):
    lib = argv[argv.index("--lib") + 1] if "--lib" in argv else os.path.join(REPO, "libs/pathway-language")
    quick = "--quick" in argv
    node = subprocess.run(["node", "--version"], capture_output=True, text=True).stdout.strip()
    print(f"node {node}; python {sys.version.split()[0]}; optimize {sys.flags.optimize}", flush=True)
    pre = [] if quick else prerequisites(lib)
    order = EXPECTED["checks"]
    t = time.time()
    clean, hits0, calls = run_checks(None, True)
    missing = [k for k in order if k not in clean]
    for k in order:
        ok, note, _ = clean.get(k, (False, "not run", []))
        print(f"{'ok  ' if ok else 'FAIL'} {k}: {note}")
    print(f"     clean run: {calls} calls, {time.time() - t:.1f} s; hits on the clean run {hits0}", flush=True)
    clean_ok = [k for k in order if k in clean and clean[k][0]] if not hits0 and not missing else []
    if quick:
        print(f"check-a4-r3 --quick: {len(clean_ok)}/{len(order)} checks (development mode; not a verification result)")
        return 0 if len(clean_ok) == len(order) else 1
    fault_ok = []
    t = time.time()
    with multiprocessing.get_context("fork").Pool(min(8, os.cpu_count() or 1)) as pool:
        results = pool.map(fault_job, list(EXPECTED["faults"]), chunksize=1)
    for f, got, hits, fcalls, secs in results:
        intended = EXPECTED["faults"][f]
        failing = [k for k in order if not got[k][0]]
        exc_want = EXPECTED["exceptionFaults"].get(f)
        why = []
        if hits.get(f, 0) == 0:
            why.append("no hit")
        miss = [k for k in intended if got[k][0]]
        if miss:
            why.append(f"intended checks passed: {miss}")
        for k in intended:
            if not got[k][0]:
                ex = got[k][2]
                if exc_want is None and ex:
                    why.append(f"{k} failed by exception {ex}")
                if exc_want is not None and ex != [exc_want]:
                    why.append(f"{k} failed by {ex or 'no exception'}, predicted {exc_want}")
        other_hits = {h: n for h, n in hits.items() if h != f}
        if other_hits:
            why.append(f"other switches hit {other_hits}")
        ok = not why
        fault_ok.append(ok)
        extra = [k for k in failing if k not in intended]
        print(f"{'ok  ' if ok else 'FAIL'} fault {f}: hits {hits.get(f, 0)}; intended {len(intended)}/{len(intended)} "
              f"failing{'' if not miss else ' NOT ALL'}; extra failing {extra}" + (f"; exceptions {exc_want}" if exc_want else "")
              + ("" if ok else f"\n      {'; '.join(why)}"))
    print(f"     fault campaign: {len(results)} faults, {time.time() - t:.1f} s", flush=True)
    after, hits1, _ = run_checks(None, True)
    after_ok = not hits1 and all(after[k][0] for k in order) and json.dumps([after[k] for k in order]) == json.dumps([clean[k] for k in order])
    print(f"{'ok  ' if after_ok else 'FAIL'} clean run after the faults: identical to the first")
    total = len(order) + len(fault_ok) + len(pre) + 1
    passed = len(clean_ok) + sum(fault_ok) + sum(pre) + after_ok
    print(f"check-a4-r3: {passed}/{total} as predicted ({len(clean_ok)}/{len(order)} checks, {sum(fault_ok)}/{len(fault_ok)} faults, "
          f"{sum(pre)}/{len(pre)} prerequisites, clean rerun {int(after_ok)}/1)")
    return 0 if passed == total else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
