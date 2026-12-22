#!/usr/bin/env python3
"""AV-A4 Repair 1 evidence helper. Written AFTER the expectations commit (expectations.md, expected.json).

Runs every check of expectations.md §2 and compares each observation with expected.json, which it never writes.
Then runs faults FA-FL: each fault is a switch read by one branch that counts its hits; a fault is detected for the
intended reason only if its branch ran and the set of failing checks equals the intended set exactly.

It contains the reference accounting (AV-A4.md Repair 1 §R5) and exit tables (§R7). They are references for the
specification, not AV-B6, AV-B7 or AV-B9.

  python3 check-a4-r1.py [--lib <libs/pathway-language with dist/>]     exit 0 when every check holds as predicted
"""
import copy
import importlib.util
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
A4 = os.path.dirname(HERE)
REPO = os.path.abspath(os.path.join(HERE, *[".."] * 8))
spec = importlib.util.spec_from_file_location("check_a4", os.path.join(A4, "check-a4.py"))
ca = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ca)
a3 = ca.a3
EXPECTED = json.load(open(os.path.join(HERE, "expected.json"), encoding="utf-8"))
FAULT = None
HITS = {}


def hit(k):
    HITS[k] = HITS.get(k, 0) + 1


def cu(s):
    return s.encode("utf-16-be")


def load4(name):
    return ca.load(name + ".json")


def load_r1(name):
    with open(os.path.join(HERE, "examples", name + ".json"), encoding="utf-8") as f:
        return a3.strict(f.read())


# ---------------------------------------------------------------- accounting (AV-A4.md Repair 1 §R5)

PRIMARY = ["case-withdrawn", "case-revised", "invalid", "incompatible", "unsupported", "missing-target", "not-evaluated", "missing-output", "mismatch", "match"]
ATTRIBUTION = dict(zip(PRIMARY, ["process", "process", "author", "process", "capability", "author", "external", "author", "author", "none"]))


def primary_of(item_status, reasons, withdrawn=False, revised=False):
    """The one primary outcome of a baseline item: the first applicable row of the precedence."""
    if withdrawn:
        return "case-withdrawn"
    if revised:
        return "case-revised"
    if FAULT == "FJ":
        first = next((r for r in reasons if ca.rank_of(r) <= 4), None)
        if first is not None:
            hit("FJ")
            return {1: "invalid", 2: "incompatible", 3: "invalid", 4: "not-evaluated"}[ca.rank_of(first)]
    ranks = {ca.rank_of(r) for r in reasons}
    if ranks & {1, 3}:
        return "invalid"
    if 2 in ranks:
        return "incompatible"
    if item_status == "unsupported":
        return "unsupported"
    if item_status == "missing-target":
        return "missing-target"
    if item_status in ("not-evaluated", "not-compared"):
        if 4 not in ranks:
            raise ValueError(f"an item not evaluated without a reason: {item_status} {reasons}")
        if FAULT == "FG":
            hit("FG")
            return "mismatch"
        return "not-evaluated"
    return {"missing-output": "missing-output", "mismatched": "mismatch", "matched": "match"}[item_status]


def record(item_status, reasons, **kw):
    p = primary_of(item_status, reasons, **kw)
    attribution = "author" if (FAULT == "FG" and p == "mismatch" and item_status in ("not-evaluated", "not-compared")) else ATTRIBUTION[p]
    return {"primary": p, "attribution": attribution, "itemStatus": item_status, "caseReasons": sorted(reasons, key=cu)}


def measure(entries, denominator, independent=True, claimed=True):
    """entries: [(key, record)], one per baseline item. The denominator is fixed by the baseline."""
    counts = {p: 0 for p in PRIMARY}
    for _, r in entries:
        counts[r["primary"]] += 1
    ne = counts["not-evaluated"]
    status = "empty" if denominator == 0 else "complete" if ne == 0 else "not-evaluated" if ne == denominator else "partial"
    numerator = counts["match"] if independent else None
    score = f"{numerator}/{denominator}" if status == "complete" and numerator is not None else None
    return {"denominator": denominator, "counts": counts, "numerator": numerator, "status": status, "score": score, "claimed": claimed}


def entries_from_report(keys, report):
    """One record per baseline key, read from a comparison report. Reasons that belong to no case and decide
    validity or compatibility (ranks 1-2, e.g. COLLECTION-DIFFERS) apply to every item."""
    cases = {c["caseId"]: c for c in report["cases"]}
    case_reasons = {r for c in report["cases"] for r in c["reasons"]}
    sub_only = [r for r in report["submission"]["reasons"] if r not in case_reasons and ca.rank_of(r) <= 2]
    out = []
    for cid, tid in keys:
        c = cases[cid]
        item = next(i for i in c["items"] if i["targetId"] == tid)
        reasons = list(c["reasons"]) + sub_only
        r = record(item["status"], reasons)
        weight = max(1, len(reasons)) if FAULT == "FF" else 1
        if weight > 1:
            hit("FF")
        out.extend([(f"{cid}/{tid}", r)] * weight)
    return out


def account(keys, attempts, independent=True):
    """Owner decision Q2. attempts[0] is the original; later ones are documented retries. The original record
    never changes; a retry is admissible only for an original with not-evaluated items and identical inputs, and
    it fills only those items, in a separate view."""
    keys = sorted(keys, key=lambda k: (cu(k[0]), cu(k[1])))
    orig = entries_from_report(keys, attempts[0]["report"])
    measured = orig
    refused, admissible = [], []
    has_ne = any(r["primary"] == "not-evaluated" for _, r in orig)
    for a in attempts[1:]:
        if not has_ne:
            refused.append({"attempt": a["id"], "reason": "RETRY-NOT-PERMITTED"})
        elif a["execution"] != attempts[0]["execution"]:
            refused.append({"attempt": a["id"], "reason": "RETRY-INPUTS-DIFFER"})
        else:
            admissible.append((a, dict(entries_from_report(keys, a["report"]))))
    retry = None
    if admissible:
        view, inconsistent = [], []
        for k, r in orig:
            if r["primary"] != "not-evaluated":
                view.append((k, r))
                if any(e[k]["primary"] != r["primary"] for _, e in admissible):
                    inconsistent.append(k)
                continue
            fill = next((e[k] for _, e in admissible if e[k]["primary"] != "not-evaluated"), r)
            view.append((k, fill))
        retry = {"attempt": admissible[0][0]["id"], "measure": measure(view, len(keys), independent),
                 "items": {k: r["primary"] for k, r in view}, "inconsistent": sorted(set(inconsistent), key=cu)}
        if FAULT == "FH":
            hit("FH")
            measured = list(admissible[-1][1].items())
    return {"measure": measure(measured, len(keys), independent), "items": dict(measured), "retry": retry,
            "refusedRetries": refused, "_entries": measured, "_retryEntries": view if admissible else None}


def categorize(t, lock, q0, x0):
    """SPEC §6.10 with owner decision Q1: a change after the lock and before authorship is category B."""
    if t < lock:
        return None, "draft-before-lock"
    if t < q0:
        return "B", "after-lock-before-authorship"
    if t < x0:
        return "B", "after-authorship-before-execution"
    return "C", "after-execution"


def worked(withdraw_case=None):
    """AC-5/AC-6: measures 1, 2 and 3 of the AV-A3 worked chronology. withdraw_case = (caseId, before run n)."""
    W = os.path.join(ca.A3, "worked")
    base = a3.parse(os.path.join(W, "predictions.baseline.json"))
    keys = [(e["caseId"], e["targetId"]) for e in base["expectations"]]
    revs = [(n, a3.parse(os.path.join(W, f"revision-{n}.json"))) for n in ("b1", "c1", "c2")]
    runs = {1: ("run-1.txt", "binding-1.json", ["b1"]), 2: ("run-2.txt", "binding-2.json", ["b1", "c1", "c2"])}
    revised_withdrawals = {(w["caseId"], w["targetId"]): r["revisionId"] for _, r in revs for w in r["withdrawals"]}
    out = {}
    for n, (run_file, binding_file, bound) in runs.items():
        st = ca.worked_statuses(run_file, a3.parse(os.path.join(W, binding_file)))
        gone = withdraw_case is not None and withdraw_case[1] <= n

        def rec(status, cid):
            return record(status, [], withdrawn=gone and cid == withdraw_case[0])
        ents = []
        for cid, tid in keys:
            s = st[("predictions.baseline.json", cid, tid)]
            if FAULT == "FI":
                for rn in bound:
                    if (f"revision-{rn}.json", cid, tid) in st:
                        hit("FI")
                        s = st[(f"revision-{rn}.json", cid, tid)]
            ents.append((f"{cid}/{tid}", rec(s, cid)))
        m = {"measure": measure(ents, len(keys)), "items": {k: r["primary"] for k, r in ents}, "_entries": ents}
        notes = {}
        if withdraw_case is not None and not gone:
            for cid, tid in keys:
                if cid == withdraw_case[0]:
                    notes.setdefault(f"{cid}/{tid}", []).append("case-withdrawn-after-measured-run")
        for (cid, tid), rid in revised_withdrawals.items():
            notes.setdefault(f"{cid}/{tid}", []).append(f"expectation-withdrawn-in-revised-track:{rid}")
        m["annotations"] = notes
        out[f"m{n}"] = m
        latest, withdrawn = {}, set()
        for rn, r in revs:
            if rn not in bound:
                continue
            for e in r["expectations"]:
                latest[(e["caseId"], e["targetId"])] = st[(f"revision-{rn}.json", e["caseId"], e["targetId"])]
            for w in r["withdrawals"]:
                withdrawn.add((w["caseId"], w["targetId"]))
        ents3 = [(f"{c}/{t}", rec(s, c)) for (c, t), s in latest.items() if (c, t) not in withdrawn]
        out[f"m3-run{n}"] = {"measure": measure(ents3, len(ents3), claimed=False), "items": {k: r["primary"] for k, r in ents3},
                             "withdrawn": sorted((f"{c}/{t}" for c, t in withdrawn), key=cu), "_entries": ents3}
    return out


def spec_example(with_revisions=True):
    """AC-4: SPEC §6.10 k1/k2 with P3 replaced by P3q, made after the lock L and before Q0 (owner decision Q1)."""
    T = {"L": 1, "P3q": 2, "Q0": 3, "X0": 5}
    baseline = {"k1": {"status": {"value": "False"}}, "k2": {"status": {"causes": ["Missing"], "value": "Unknown"}}}
    e1 = {"k1": {"status": {"value": "True"}}, "k2": {"status": {"causes": ["Missing"], "value": "Unknown"}}}
    revisions = [{"id": "P3q", "created": T["P3q"], "items": {"k1": {"status": {"value": "True"}}}}] if with_revisions else []
    st = lambda exp, k: "matched" if a3.canonical(exp) == a3.canonical(e1[k]) else "mismatched"
    ents = []
    for k in ("k1", "k2"):
        exp = baseline[k]
        if FAULT == "FI":
            for r in revisions:
                if k in r["items"]:
                    hit("FI")
                    exp = r["items"][k]
        ents.append((f"{k}/finding:storm-risk", record(st(exp, k), [])))
    latest = {}
    for r in revisions:
        latest.update(r["items"])
    ents3 = [(f"{k}/finding:storm-risk", record(st(v, k), [])) for k, v in latest.items()]
    cats = []
    for r in revisions:
        cat, chron = categorize(r["created"], T["L"], T["Q0"], T["X0"])
        cats.append({"id": r["id"], "category": cat, "chronology": chron, "authority": "owner decision Q1 (AV-A4 Repair 1)"})
    return {"m1": {"measure": measure(ents, 2), "items": {k: r["primary"] for k, r in ents}, "_entries": ents},
            "m3": {"measure": measure(ents3, len(ents3), claimed=False), "items": {k: r["primary"] for k, r in ents3}, "withdrawn": [], "_entries": ents3},
            "revisions": cats}


# ---------------------------------------------------------------- exit tables (AV-A4.md Repair 1 §R7)

COMPARISON_EXIT = {"passed": 0, "mismatch": 10, "incomplete": 11, "failed-execution": 12, "invalid-submission": 13, "incompatible": 14}
INPUT_REFUSALS = {"CONFIGURATION-INVALID", "CASES-INVALID", "LIMIT-MAX-CASES"}


def comparison_exit(v):
    if FAULT == "FK" and v == "incomplete":
        hit("FK")
        return 0
    return COMPARISON_EXIT[v]


def executor_exit(doc, usage=False, internal=False):
    if usage:
        return 64
    if internal:
        return 70
    run = doc.get("run", {"status": "completed", "reasons": []})
    if run["status"] == "refused" and set(run["reasons"]) & INPUT_REFUSALS:
        return 23
    if run["status"] in ("refused", "failed"):
        return 24
    if any(c["class"] in ("engine-defect", "limit-exceeded", "not-run") for c in doc["cases"]):
        return 22
    return 0


def summary_line(report):
    v = report["submission"]["verdict"]
    return f"verdict: {v} (exit {comparison_exit(v)})"


# ---------------------------------------------------------------- identity scenarios (expectations.md §4)

def as2(doc):
    return ca.upgrade(doc)


def scenarios():
    b01, p01, ars, csS = load4("B-01"), load4("P-01"), load4("AR-S"), load4("cases-S")
    s = {}
    d = as2(ars)
    d["compile"], d["cases"] = [], [dict(c, **{"class": "invalid-case", "reasons": ["CASE-INPUT-REFUSED"], "outputs": []}) for c in d["cases"]]
    s["ID-01"] = (b01, p01, d)
    d = copy.deepcopy(ars)
    d["execution"]["program"]["packageId"] = None
    d["compile"], d["cases"], d["run"] = [], [], {"status": "refused", "reasons": ["ENGINE-IDENTITY-MISMATCH"]}
    s["ID-02a"] = (b01, p01, d)
    d = as2(ars)
    d["compile"], d["cases"], d["run"] = [], [], {"status": "refused", "reasons": ["ENGINE-IDENTITY-MISMATCH"]}
    s["ID-02b"] = (b01, p01, d)
    arhn = load_r1("AR-Hn")
    s["ID-03"] = (load_r1("B-10n"), load_r1("P-10n"), arhn)
    s["ID-04"] = (load_r1("B-11n"), load_r1("P-11n"), arhn)
    s["ID-05"] = (load4("B-10"), load4("P-10"), as2(load4("AR-H")))
    d = as2(load4("AR-H"))
    d["compile"][1] = {"mode": "preview", "outcome": "CompileFailure", "diagnostics": [{"code": "TYPE_MISMATCH", "location": "/nodes/0", "hole": None}],
                       "declarations": [], "holes": [], "packageId": None}
    for c in d["cases"]:
        if c["compileMode"] == "preview":
            c.update({"class": "not-compiled", "reasons": ["COMPILE-FAILED"], "outputs": []})
    s["ID-06"] = (load4("B-10"), load4("P-10"), d)
    s["ID-07"] = (load4("B-07"), p01, ars)
    d = as2(ars)
    d["compile"][0]["packageId"] = "schematic.other"
    s["ID-08"] = (b01, p01, d)
    b = copy.deepcopy(b01)
    b["program"]["packageId"] = "schematic.wrong"
    s["ID-08b"] = (b, p01, as2(ars))
    b = copy.deepcopy(b01)
    b["configuration"] = a3.fingerprint(load4("configuration-both"))
    s["ID-09"] = (b, p01, ars)
    d = as2(ars)
    d["run"] = {"status": "failed", "reasons": ["LIMIT-TOTAL-TIME"]}
    for c in d["cases"]:
        if c["caseId"] == "missing":
            c.update({"class": "not-run", "reasons": ["LIMIT-TOTAL-TIME"], "outputs": []})
    s["ID-10"] = (b01, p01, d)
    d = as2(ars)
    d["compile"], d["cases"], d["run"] = [], [], {"status": "refused", "reasons": ["LIMIT-MAX-CASES"]}
    s["ID-10b"] = (b01, p01, d)
    d = as2(ars)
    d["cases"], d["run"] = [], {"status": "failed", "reasons": ["EXECUTOR-TERMINATED"]}
    s["ID-10c"] = (b01, p01, d)
    d = as2(ars)
    d["compile"], d["cases"], d["run"] = [], [], {"status": "refused", "reasons": ["ENGINE-IDENTITY-MISMATCH"]}
    s["ID-11"] = (load4("B-07"), p01, d)
    d = as2(ars)
    d["execution"]["program"]["lowered"] = {"scheme": "ppl-av-lowered/1", "sha256": "0" * 64}
    s["O1-1"] = (b01, p01, d)
    return s, csS


def summarize(report):
    return {"submission": {"verdict": report["submission"]["verdict"], "reasons": report["submission"]["reasons"]},
            "cases": {c["caseId"]: {"verdict": c["verdict"], "reasons": c["reasons"], "items": {i["targetId"]: i["status"] for i in c["items"]}}
                      for c in report["cases"]}}


# ---------------------------------------------------------------- the checks

def subset_top(exp, got):
    def walk(e, g, name):
        if isinstance(e, dict):
            if not isinstance(g, dict):
                return False
            if name in ("items", "counts", "annotations") and set(e) != set(g):
                return False
            return all(k in g and walk(v, g[k], k) for k, v in e.items())
        return a3.canonical(e) == a3.canonical(g)
    return walk(exp, got, "")


def run_checks(lib, static):
    """Returns {check id: (ok, note)} for every check of expected.json except the subprocess prerequisites."""
    out = {}
    env = dict(os.environ)
    if FAULT in ("FA", "FB"):
        env["A4R1_FAULT"] = FAULT
    probe = subprocess.run(["node", os.path.join(HERE, "probe-r1.cjs"), lib, "corpus"], capture_output=True, text=True, env=env)
    inj = subprocess.run(["node", os.path.join(HERE, "probe-r1.cjs"), lib, "inject"], capture_output=True, text=True, env=env)
    if probe.returncode or inj.returncode:
        raise SystemExit(f"probe failed: {probe.stderr[:400]} {inj.stderr[:400]}")
    corpus, injections = json.loads(probe.stdout), json.loads(inj.stdout)
    for k, v in {**corpus["hits"], **injections["hits"]}.items():
        if v:
            HITS[k] = HITS.get(k, 0) + v
    # R0
    differ = ca.reports_differing()
    out["R0"] = (not differ, f"12 reports recomputed; differ {differ}")
    # G1-G3, G9 (static; computed once)
    out.update(static)
    # G4, G5
    out["G4"] = (not corpus["violations"], f"{len(corpus['violations'])} violations; {corpus['stats']}; {corpus['examples']} program examples, {corpus['gerdScenarios']} gerd scenarios"
                 + (f"; first {corpus['violations'][:3]}" if corpus["violations"] else ""))
    out["G5"] = (not corpus["projectionDiffs"], f"{len(corpus['projectionDiffs'])} differences between compared leaves and projection")
    # G6
    for name, doc in corpus["documents"].items():
        want = load_r1(name) if name == "AR-Hn" else load4(name)
        v2 = want["formatVersion"].endswith("/2")
        diffs = []
        got_compile = [c if v2 else {k: x for k, x in c.items() if k != "packageId"} for c in doc["compile"]]
        if a3.canonical(got_compile) != a3.canonical(want["compile"]):
            diffs.append("compile")
        if v2 and doc["authoredPackageId"] != want["execution"]["program"]["authoredPackageId"]:
            diffs.append("authoredPackageId")
        wc = [{k: c[k] for k in ("caseId", "compileMode", "class", "outputs")} for c in want["cases"]]
        gc = [{k: c[k] for k in ("caseId", "compileMode", "class", "outputs")} for c in doc["cases"]]
        if a3.canonical(wc) != a3.canonical(gc):
            diffs.append("cases " + ", ".join(f"{g['caseId']}:{g['class']}" for w, g in zip(wc, gc) if a3.canonical(w) != a3.canonical(g)))
        for c in doc["cases"]:
            if c["class"] == "configuration-error":
                w = next(x for x in want["cases"] if x["caseId"] == c["caseId"])["reasons"]
                if w != [c["errorClass"]]:
                    diffs.append(f"{c['caseId']} error class")
        out[f"G6-{name}"] = (not diffs, "projection equal" if not diffs else "DIFFERS: " + "; ".join(diffs))
    # G7
    for k, want in EXPECTED["injections"].items():
        got = injections["injections"][k]
        out[f"G7-{k}"] = (got["control"] == [] and got["violations"] == want, f"observed {got['violations']} control {got['control']}")
    # H2
    scen, cases_s = scenarios()
    reports = {}
    for k, (b, p, d) in scen.items():
        reports[k] = ca.compare(b, p, d, None, cases_s)
        if k == "O1-1":
            continue
        got = summarize(reports[k])
        out[f"H2-{k}"] = (got == EXPECTED["identity"][k], json.dumps(got["submission"]))
    got = summarize(reports["O1-1"])
    out["O1-1"] = (got == EXPECTED["identity"]["O1-1"], json.dumps(got["submission"]))
    # J1
    keys = lambda p: [(e["caseId"], e["targetId"]) for e in p["expectations"]]
    att = lambda i, r: {"id": i, "report": r, "execution": r["inputs"]["execution"]}
    r01, r03, r11, p01 = load4("R-01"), load4("R-03"), load4("R-11"), load4("P-01")
    r03b = copy.deepcopy(r03)
    est = next(c for c in r03b["cases"] if c["caseId"] == "established")
    est["reasons"], est["verdict"] = ["MISMATCHED"], "mismatch"
    next(i for i in est["items"] if i["targetId"] == "f.demo")["status"] = "mismatched"
    other = dict(att("a2", r01), execution=load4("AR-M")["execution"]["fingerprint"])
    acs = {
        "AC-1": (keys(p01), [att("a1", r03)]),
        "AC-2": (keys(p01), [att("a1", r03), att("a2", r01)]),
        "AC-2b": (keys(p01), [att("a1", r03b), att("a2", r01)]),
        "AC-2c": (keys(p01), [att("a1", r03), other]),
        "AC-2d": (keys(p01), [att("a1", r01), att("a2", r01)]),
        "AC-3": (keys(load4("P-11")), [att("a1", r11)]),
        "AC-7": (keys(p01), [att("a1", reports["ID-10"])]),
        "AC-8": (keys(p01), [att("a1", reports["ID-02a"])]),
        "AC-9": (keys(p01), [att("a1", reports["ID-11"])]),
    }
    results = {k: account(*v) for k, v in acs.items()}
    results["AC-4"] = spec_example()
    results["AC-5"] = worked()
    results["AC-6"] = worked(withdraw_case=("rash-other-visit", 2))
    for k in EXPECTED["accounting"]:
        out[f"J1-{k}"] = (subset_top(EXPECTED["accounting"][k], results[k]), note_of(results[k]))
    # J2: order of baseline items, report cases and items
    def reorder(report, f):
        r = copy.deepcopy(report)
        r["cases"] = f(r["cases"])
        for c in r["cases"]:
            c["items"] = f(c["items"])
        return r
    rev = lambda xs: list(reversed(xs))
    rot = lambda xs: xs[1:] + xs[:1]
    j2 = []
    for k in ("AC-1", "AC-3", "AC-9"):
        ks, ats = acs[k]
        base = strip(results[k])
        for f in (rev, rot):
            alt = account(f(list(ks)), [dict(a, report=reorder(a["report"], f)) for a in ats])
            j2.append(strip(alt) == base)
    out["J2"] = (all(j2), f"{sum(j2)}/{len(j2)} reorderings identical")
    j3 = []
    for k in ("AC-1", "AC-3", "AC-9"):
        ks, ats = acs[k]
        alt = []
        for a in ats:
            r = copy.deepcopy(a["report"])
            for c in r["cases"]:
                c["reasons"] = list(reversed(c["reasons"]))
            alt.append(dict(a, report=r))
        j3.append(strip(account(ks, alt)) == strip(results[k]))
    out["J3"] = (all(j3), f"{sum(j3)}/{len(j3)} reason reversals identical")
    j4 = [strip(account(acs[k][0], acs[k][1][:1]))["measure"] == strip(results[k])["measure"]
          and strip(account(acs[k][0], acs[k][1][:1]))["items"] == strip(results[k])["items"] for k in ("AC-2", "AC-2b")]
    out["J4"] = (all(j4), f"{sum(j4)}/2 original records unchanged by the retry")
    j5 = [strip(spec_example(False)["m1"]) == strip(results["AC-4"]["m1"])]
    no_rev = worked_without_revisions()
    j5.append(strip(no_rev["m1"]) == strip(results["AC-5"]["m1"]) and strip(no_rev["m2"]) == strip(results["AC-5"]["m2"]))
    out["J5"] = (all(j5), f"{sum(j5)}/2 measure-1/2 results unchanged without revisions")
    measures_all = list(all_measures(results))
    j6 = [len({k for k, _ in ents}) == len(ents) == m["denominator"] for m, ents in measures_all]
    out["J6"] = (all(j6), f"{sum(j6)}/{len(j6)} measures: every baseline key once, count = denominator")
    j7 = [sum(m["counts"].values()) == m["denominator"] and m["numerator"] in (m["counts"]["match"], None) for m, _ in measures_all]
    out["J7"] = (all(j7), f"{sum(j7)}/{len(j7)} measures reconcile")
    j8 = []
    for k, r in results.items():
        for m, ents in all_measures({k: r}):
            for key, rec in ents:
                rs = rec["caseReasons"]
                if rs and all(ca.rank_of(x) == 4 for x in rs) and rec["itemStatus"] in ("not-evaluated", "not-compared"):
                    j8.append(rec["primary"] == "not-evaluated" and rec["attribution"] == "external")
    out["J8"] = (bool(j8) and all(j8), f"{sum(j8)}/{len(j8)} externally unevaluated items: not-evaluated, external")
    # O2
    rep_exits = {r: comparison_exit(load4(r)["submission"]["verdict"]) for r in ca.EXAMPLES}
    table = {v: comparison_exit(v) for v in ca.VERDICTS}
    out["O2-1"] = (rep_exits == EXPECTED["exitsReports"] and table == EXPECTED["exitsComparisonTable"], f"reports {rep_exits}")
    docs = {n: load4(n) for n in ("AR-S", "AR-M", "AR-V", "AR-H", "AR-F")}
    docs["AR-Hn"] = load_r1("AR-Hn")
    for k in ("ID-01", "ID-02b", "ID-10", "ID-10b", "ID-10c"):
        docs[k] = scen[k][2]
    ex_exits = {k: executor_exit(docs[k]) for k in EXPECTED["exitsExecutor"]}
    out["O2-2"] = (ex_exits == EXPECTED["exitsExecutor"], f"{ex_exits}")
    o3 = []
    for r in ca.EXAMPLES:
        rep = load4(r)
        m = re.fullmatch(r"verdict: ([a-z-]+) \(exit (\d+)\)", summary_line(rep))
        o3.append(bool(m) and m.group(1) == rep["submission"]["verdict"] and int(m.group(2)) == EXPECTED["exitsComparisonTable"][m.group(1)])
    out["O2-3"] = (all(o3), f"{sum(o3)}/12 summary lines consistent")
    return out, corpus


def worked_without_revisions():
    """Measures 1 and 2 of the worked chronology with every revision file ignored (J5)."""
    saved = ca.worked_statuses

    def only_baseline(run_file, binding):
        return {k: v for k, v in saved(run_file, binding).items() if k[0] == "predictions.baseline.json"}
    ca.worked_statuses = only_baseline  # worked_partial reads baseline rows only; the swap keeps that explicit
    try:
        res = worked_partial()
    finally:
        ca.worked_statuses = saved
    return res


def worked_partial():
    W = os.path.join(ca.A3, "worked")
    base = a3.parse(os.path.join(W, "predictions.baseline.json"))
    keys = [(e["caseId"], e["targetId"]) for e in base["expectations"]]
    out = {}
    for n, (run_file, binding_file) in {1: ("run-1.txt", "binding-1.json"), 2: ("run-2.txt", "binding-2.json")}.items():
        st = ca.worked_statuses(run_file, a3.parse(os.path.join(W, binding_file)))
        ents = [(f"{c}/{t}", record(st[("predictions.baseline.json", c, t)], [])) for c, t in keys]
        out[f"m{n}"] = {"measure": measure(ents, len(keys)), "items": {k: r["primary"] for k, r in ents}}
    return out


def strip(r):
    if isinstance(r, dict):
        return {k: strip(v) for k, v in r.items() if not k.startswith("_") and k not in ("annotations",)}
    return r


def all_measures(results):
    for r in results.values():
        if "_entries" in r:
            yield r["measure"], r["_entries"]
            if r.get("_retryEntries"):
                yield r["retry"]["measure"], r["_retryEntries"]
        for v in r.values():
            if isinstance(v, dict) and "_entries" in v:
                yield v["measure"], v["_entries"]


def note_of(r):
    if "measure" in r:
        m = r["measure"]
        extra = f"; retry {r['retry']['measure']['score']} ({r['retry']['measure']['status']})" if r.get("retry") else ""
        extra += f"; refused {[x['reason'] for x in r['refusedRetries']]}" if r.get("refusedRetries") else ""
        return f"{m['status']} {m['numerator']}/{m['denominator']} score {m['score']}{extra}"
    return "; ".join(f"{k} {v['measure']['score']} ({v['measure']['status']})" for k, v in r.items() if isinstance(v, dict) and "measure" in v)


def static_checks(lib):
    out = {}
    p = subprocess.run(["node", os.path.join(HERE, "inventory-build.cjs"), lib], capture_output=True, text=True)
    committed = open(os.path.join(HERE, "output-inventory.json"), encoding="utf-8").read()
    out["G1"] = (p.returncode == 0 and p.stdout == committed, f"inventory regenerated {'byte-equal' if p.stdout == committed else 'DIFFERS'}")
    inv = json.loads(committed)
    out["G2"] = (inv["diagnostics"] == [], f"{len(inv['diagnostics'])} TypeScript diagnostics (TypeScript {inv['typescript']})")
    classes = {"compared", "retained", "excluded", "capability", "delegated", "opaque"}
    positions = [(r, pth, v) for r, ps in inv["roots"].items() for pth, v in ps.items()]
    ok = all(v["class"] in classes for _, _, v in positions) and inv["ruleErrors"] == []
    want = EXPECTED["inventoryClasses"]
    held = all(inv["roots"][k.split(" ", 1)[0]][k.split(" ", 1)[1]]["class"] == c for k, c in want.items())
    counts = {}
    for _, _, v in positions:
        counts[v["class"]] = counts.get(v["class"], 0) + 1
    out["G3"] = (ok and held, f"{len(positions)} positions {dict(sorted(counts.items()))}; rule errors {inv['ruleErrors']}; {len(want)} listed classes hold: {held}")
    c = subprocess.run(["node", os.path.join(HERE, "inventory-build.cjs"), lib], capture_output=True, text=True, env=dict(os.environ, A4R1_TS_CONTROL="1"))
    n = len(json.loads(c.stdout)["diagnostics"]) if c.returncode == 0 else -1
    out["G9"] = (n >= 1, f"control without the preview Finding member: {n} diagnostics")
    return out


def main(argv):
    global FAULT
    lib = argv[argv.index("--lib") + 1] if "--lib" in argv else os.path.join(REPO, "libs/pathway-language")
    print(f"node {subprocess.run(['node', '--version'], capture_output=True, text=True).stdout.strip()}; python {sys.version.split()[0]}")
    pre = []
    for cmd, want in (([sys.executable, "-B", os.path.join(A4, "check-a4.py"), "--lib", lib], "check-a4: 11/11 as predicted"),
                      ([sys.executable, "-B", os.path.join(A4, "build-examples.py"), "--check"], None),
                      ([sys.executable, "-B", os.path.join(HERE, "build-r1.py"), "--check"], None)):
        p = subprocess.run(cmd, capture_output=True, text=True)
        last = p.stdout.strip().splitlines()[-1] if p.stdout.strip() else ""
        ok = p.returncode == 0 and (want is None or last == want)
        pre.append(ok)
        print(f"{'ok  ' if ok else 'FAIL'} prerequisite {os.path.basename(cmd[2])}: exit {p.returncode}; {last}")
    static = static_checks(lib)
    base, corpus = run_checks(lib, static)
    order = EXPECTED["checks"]
    for k in order:
        ok, note = base[k]
        print(f"{'ok  ' if ok else 'FAIL'} {k}: {note}")
    cov = corpus["coverage"]
    print(f"info G8 coverage: {cov['observed']}/{cov['positions']} inventory positions observed in the corpus; unobserved by root: "
          + json.dumps({r: sum(1 for u in cov['unobserved'] if u.split(' ', 1)[0] == r) for r in sorted({u.split(' ', 1)[0] for u in cov['unobserved']})}))
    baseline_ok = [k for k in order if base[k][0]]
    # faults
    fault_ok = []
    for f, intended in EXPECTED["faults"].items():
        FAULT = f
        ca.FAULT = f
        HITS.clear()
        ca.HITS.clear()
        try:
            got, _ = run_checks(lib, static)
        finally:
            FAULT = None
            ca.FAULT = None
        failing = [k for k in order if not got[k][0]]
        hits = HITS.get(f, 0) + ca.HITS.get(f, 0)
        ok = hits > 0 and failing == [k for k in order if k in intended]
        fault_ok.append(ok)
        print(f"{'ok  ' if ok else 'FAIL'} fault {f}: branch hits {hits}; failing {failing}" + ("" if ok else f"; intended {intended}"))
    total = len(order) + len(fault_ok) + len(pre)
    passed = len(baseline_ok) + sum(fault_ok) + sum(pre)
    print(f"check-a4-r1: {passed}/{total} as predicted ({len(baseline_ok)}/{len(order)} checks, {sum(fault_ok)}/{len(fault_ok)} faults, {sum(pre)}/{len(pre)} prerequisites)")
    return 0 if passed == total else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
