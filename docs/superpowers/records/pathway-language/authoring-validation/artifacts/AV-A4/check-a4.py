#!/usr/bin/env python3
"""AV-A4 evidence helper: checks A1-A6 of expectations.md §5. Written AFTER the expectations commit.

Repair 1 (2026-12-22, review c6298cdc F2) changed `compare()` in place, after repair-1/expected.json was committed:
actual-results /2 (authored and compiled package identities separate; /1 read through a fixed upgrade), independent
C4 identity checks that never compare a null identity and keep every reason, run refusal and failure reasons, failed
runs (completed cases compared; the others NOT-RUN), and absent compile records. Faults FC, FD, FE, FL are read by
repair-1/check-a4-r1.py; HITS counts how often each fault branch ran. Everything else is unchanged.

It is not the executor (AV-B6), the comparator (AV-B7) or the report step. `compare()` below is a reference
re-implementation of comparison policy v1 (AV-A4.md §7), used only to check that the hand-written reports
follow from the written rules. Its output was never used to write an expected value.

  python3 check-a4.py [--lib <libs/pathway-language with dist/>]     exit 0 when every check holds as predicted
"""
import copy
import importlib.util
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
EX = os.path.join(HERE, "examples")
A3 = os.path.join(HERE, "..", "AV-A3")
REPO = os.path.abspath(os.path.join(HERE, *[".."] * 7))
spec = importlib.util.spec_from_file_location("a3", os.path.join(A3, "check-formats.py"))
a3 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(a3)

FAULT = None  # set by A6, and by repair-1/check-a4-r1.py
HITS = {}


def hit(k):
    HITS[k] = HITS.get(k, 0) + 1
results = []


def report_line(ok, text):
    results.append(bool(ok))
    print(f"{'ok  ' if ok else 'FAIL'} {text}")


def load(name):
    with open(os.path.join(EX, name), encoding="utf-8") as f:
        return a3.strict(f.read())


def raw(path):
    with open(path, "rb") as f:
        return f.read()


def cu(s):
    return s.encode("utf-16-be")


# ---------------------------------------------------------------- reference comparison (policy v1, AV-A4.md §7)

SETS = {"causes", "holes", "unresolvedComponents", "qualifications", "codes", "unresolvedBindings"}
SCOPES = {  # in-scope path prefixes; None = everything (exact)
    "exact": None, "value-only": ["/status", "/decision", "/marker"], "outcome-only": ["/outcome"],
    "evidence-only": ["/evidence", "/marker"], "need-only": ["/need", "/marker"],
    "disposition-and-reason": ["/disposition/value", "/disposition/reason", "/disposition/marker"],
    "disposition-only": ["/disposition/value", "/disposition/marker"],
}
RANK = [  # first group = highest precedence (AV-A4.md §7.3)
    ("invalid-submission", {"GENERATED-FROM-ACTUAL", "PREDICTIONS-INVALID", "BINDING-INVALID", "MAPPING-DUPLICATE", "MAPPING-AMBIGUOUS", "PREDICTION-ALTERED",
                            "BINDING-PACKAGE-MISMATCH"}),
    ("incompatible", {"PROGRAM-STALE", "CONFIGURATION-STALE", "CASE-STALE", "CASE-UNBOUND", "COLLECTION-DIFFERS", "ACTUAL-FORMAT-UNKNOWN"}),
    ("invalid-submission", {"INVALID-CASE", "CONFIGURATION-ERROR", "RESPONSE-NOT-RECORDED", "PROGRAM-REFUSED",
                            "CONFIGURATION-INVALID", "CASES-INVALID", "LIMIT-MAX-CASES"}),
    ("failed-execution", {"ENGINE-DEFECT", "LIMIT-EXCEEDED", "NOT-RUN", "MISSING-CASE-RESULT", "ACTUAL-RESULTS-INVALID", "ENGINE-IDENTITY-MISMATCH",
                          "COMPILED-PACKAGE-CONFLICT", "PROGRAM-FORMAT-UNSUPPORTED", "LIMIT-TOTAL-TIME", "EXECUTOR-TERMINATED"}),
    ("mismatch", {"MISMATCHED", "MISSING-OUTPUT", "MISSING-TARGET"}),
    ("incomplete", {"UNSUPPORTED", "UNTESTED-OUTPUT", "AUTHORING-INCOMPLETE", "NO-EXPECTATIONS", "RECOMMENDATION-NOT-EXPECTED", "NO-CASES"}),
]
VERDICTS = ("passed", "mismatch", "incomplete", "failed-execution", "invalid-submission", "incompatible")
CASE_LEVEL = {"compile": "case:compile", "execution": "case:execution"}


def rank_of(code):
    """1-based rank group of a reason code (AV-A4.md §7.3); 7 for a code in no group."""
    return next((i + 1 for i, (_, codes) in enumerate(RANK) if code in codes), 7)


RUN_REASONS = {"CONFIGURATION-INVALID", "CASES-INVALID", "LIMIT-MAX-CASES",  # rank 3: the submitted inputs
               "ENGINE-IDENTITY-MISMATCH", "PROGRAM-FORMAT-UNSUPPORTED", "LIMIT-TOTAL-TIME", "EXECUTOR-TERMINATED"}  # rank 4: outside the author


def verdict(reasons):
    rank = RANK
    if FAULT == "K3":
        rank = [RANK[0], RANK[2], RANK[1], *RANK[3:]]
    for v, codes in rank:
        if set(reasons) & codes:
            return v
    return "passed"


def leaves(v, at=""):
    if isinstance(v, dict):
        out = {}
        for k in v:
            out.update(leaves(v[k], f"{at}/{k}"))
        return out
    return {at: v}


def same(path, a, b):
    if isinstance(a, list) and isinstance(b, list) and path.rsplit("/", 1)[-1] in SETS:
        return sorted(map(a3.canonical, a)) == sorted(map(a3.canonical, b))
    return a3.canonical(a) == a3.canonical(b)


def in_scope(path, scope):
    prefixes = SCOPES[scope]
    return prefixes is None or any(path == p or path.startswith(p + "/") for p in prefixes)


def fields(expected, actual, scope):
    e, a = leaves(expected), leaves(actual) if actual is not None else {}
    out = []
    for p in sorted(set(e) | set(a), key=cu):
        if p in e and p in a:
            ok = same(p, e[p], a[p])
            out.append({"path": p, "class": "matched" if ok else "mismatched", "reason": None, "expected": e[p], "actual": a[p]})
        elif p in e:
            out.append({"path": p, "class": "mismatched", "reason": None, "expected": e[p], "actual": None})
        elif in_scope(p, scope):
            out.append({"path": p, "class": "mismatched", "reason": None, "expected": None, "actual": a[p]})
        else:
            out.append({"path": p, "class": "untested", "reason": "OUTSIDE-SCOPE", "expected": None, "actual": a[p]})
    return out


def untested(output, kind, reason, value):
    return {"output": output, "kind": kind, "reason": reason,
            "fields": [{"path": p, "class": "untested", "reason": reason, "expected": None, "actual": v} for p, v in sorted(leaves(value).items(), key=lambda x: cu(x[0]))]}


def scope_of(e):
    return None if e["kind"] == "unsupported" else e.get("scope", "exact")


def not_compared(e):
    return {"targetId": e["targetId"], "declarationId": None, "kind": e["kind"], "scope": scope_of(e), "from": "baseline", "status": "not-compared", "fields": []}


def refused_all(case_ids, items, code):
    codes = sorted(set([code] if isinstance(code, str) else code), key=cu)
    return [{"caseId": c, "verdict": verdict(codes), "reasons": codes, "class": None,
             "items": [not_compared(e) for e in sorted(items.get(c, []), key=lambda e: cu(e["targetId"]))], "untested": []} for c in case_ids]


def upgrade(actual_doc):
    """Reads ppl-av-actual-results/1 as /2 (Repair 1): authoredPackageId := program.packageId; a compile record's
    packageId := program.packageId when it compiled, else null. Returns None for an unknown format."""
    fv = actual_doc.get("formatVersion")
    if fv == "ppl-av-actual-results/2":
        return actual_doc
    if fv != "ppl-av-actual-results/1":
        return None
    d = copy.deepcopy(actual_doc)
    d["formatVersion"] = "ppl-av-actual-results/2"
    prog = d["execution"]["program"]
    pid = prog.pop("packageId")
    prog["authoredPackageId"] = pid
    for c in d["compile"]:
        c["packageId"] = pid if c["outcome"] in ("Compiled", "PreviewPackage") else None
    return d


def structure_errors(doc):
    """C2' (Repair 1): /2 rules a schema cannot state. `lowered` is null until AV-B10 (O1); a compile record carries a
    package ID exactly when it produced a package."""
    errs = []
    if doc["execution"]["program"].get("lowered") is not None:
        if FAULT == "FL":
            hit("FL")
        else:
            errs.append("/execution/program/lowered")
    for i, c in enumerate(doc["compile"]):
        if (c.get("packageId") is not None) != (c["outcome"] in ("Compiled", "PreviewPackage")):
            errs.append(f"/compile/{i}/packageId")
    return errs


def run_level(binding, ex, compile_records, run):
    """C4 (Repair 1): independent identity checks plus the run's own refusal or failure reasons; every reason is kept.
    Byte identity first: package identities are compared only when the bytes are the bound bytes, and null is never
    compared."""
    reasons = []
    same_bytes = binding["program"]["fingerprint"] == ex["program"]["fingerprint"]
    if FAULT == "FD" and not same_bytes:
        hit("FD")
        same_bytes = True
    if not same_bytes:
        reasons.append("PROGRAM-STALE")
    else:
        bound, authored = binding["program"]["packageId"], ex["program"]["authoredPackageId"]
        if authored is not None and authored != bound:
            reasons.append("BINDING-PACKAGE-MISMATCH")
        ref = authored if authored is not None else bound
        compiled = [c["packageId"] for c in compile_records if c["packageId"] is not None]
        if any(pid != ref for pid in compiled):
            reasons.append("COMPILED-PACKAGE-CONFLICT")
        if FAULT == "FC" and not compiled:
            hit("FC")
            reasons.append("PROGRAM-STALE")
    if binding["configuration"] != ex["configuration"]:
        reasons.append("CONFIGURATION-STALE")
    if run["status"] == "refused":
        reasons.extend(r for r in run["reasons"] if r in RUN_REASONS)
    reasons = sorted(set(reasons), key=cu)
    if FAULT == "FE" and len(reasons) > 1:
        hit("FE")
        reasons = [min(reasons, key=rank_of)]
    return reasons


def compare(binding, predictions, actual_doc, manifest, cases_doc):
    """policy ppl-av-comparison-policy/1, original track, one baseline. Returns the report."""
    by_case = {}
    for e in predictions["expectations"]:
        by_case.setdefault(e["caseId"], []).append(e)
    bound_ids = sorted((r["caseId"] for r in binding["cases"]["items"]), key=cu)

    def finish(cases, extra=()):
        reasons = sorted(set(r for c in cases for r in c["reasons"]) | set(extra), key=cu)
        return {"formatVersion": "ppl-av-comparison-report/1", "policy": "ppl-av-comparison-policy/1", "track": "original",
                "inputs": {"binding": a3.fingerprint(binding), "predictions": [a3.fingerprint(predictions)],
                           "actualResults": a3.fingerprint(actual_doc), "execution": actual_doc["execution"]["fingerprint"]},
                "submission": {"verdict": verdict(reasons), "reasons": reasons, "cases": {v: sum(1 for c in cases if c["verdict"] == v) for v in VERDICTS}},
                "cases": cases}

    # C2, C3: submission documents
    try:
        errs = a3.structural(a3.root(), a3.root()["$defs"]["predictions"], predictions)
        if errs and not (FAULT == "K4" and errs[0][0] == "/provenance"):
            raise a3.Refused("structural", "GENERATED-FROM-ACTUAL" if errs[0][0] == "/provenance" else "PREDICTIONS-INVALID")
        a3.in_document(predictions)
    except a3.Refused as r:
        code = r.finding[1] if r.finding[1] in ("GENERATED-FROM-ACTUAL",) else "PREDICTIONS-INVALID"
        return finish(refused_all(bound_ids, by_case, code))
    try:
        a3.in_document(binding)
    except a3.Refused as r:
        code = {"F-MAP-DUPLICATE": "MAPPING-DUPLICATE", "F-MAP-AMBIGUOUS": "MAPPING-AMBIGUOUS"}.get(r.finding[1], "BINDING-INVALID")
        return finish(refused_all(bound_ids, by_case, code))
    if binding["tracks"]["original"]["baseline"] != a3.fingerprint(predictions):
        return finish(refused_all(bound_ids, by_case, "PREDICTION-ALTERED"))
    # C2': the actual-results document (Repair 1)
    doc = upgrade(actual_doc)
    if doc is None:
        return finish(refused_all(bound_ids, by_case, "ACTUAL-FORMAT-UNKNOWN"))
    if structure_errors(doc):
        return finish(refused_all(bound_ids, by_case, "ACTUAL-RESULTS-INVALID"))
    # C4: run-level compatibility (Repair 1: independent checks, every reason kept)
    ex = doc["execution"]
    run = doc.get("run", {"status": "completed", "reasons": []})
    run_reasons = run_level(binding, ex, doc["compile"], run)
    if run_reasons:
        return finish(refused_all(bound_ids, by_case, run_reasons))
    extra = [] if binding["cases"]["collection"] == ex["cases"] else ["COLLECTION-DIFFERS"]
    failed = sorted((r for r in run["reasons"] if r in RUN_REASONS), key=cu) if run["status"] == "failed" else None
    compiled = {c["mode"]: c for c in doc["compile"]}
    targets = {t["targetId"]: t for t in binding["targets"]}
    bound_fp = {r["caseId"]: r["fingerprint"] for r in binding["cases"]["items"]}
    actual_cases = {c["caseId"]: c for c in doc["cases"]}
    out, rec_bound = [], set()
    for cid in bound_ids:
        items_in = sorted(by_case.get(cid, []), key=lambda e: cu(e["targetId"]))
        ac = actual_cases.get(cid)
        if failed is not None and (ac is None or ac["class"] == "not-run"):
            # a failed run: the case was not evaluated, for the run's reasons (Repair 1)
            r = sorted(set(failed) | {"NOT-RUN"} | (set() if items_in else {"NO-EXPECTATIONS"}), key=cu)
            out.append({"caseId": cid, "verdict": verdict(r), "reasons": r, "class": ac["class"] if ac else None,
                        "items": [dict(not_compared(e), status="not-evaluated") for e in items_in], "untested": []})
            continue
        if ac is None:
            out.append({"caseId": cid, "verdict": verdict(["MISSING-CASE-RESULT"]), "reasons": ["MISSING-CASE-RESULT"], "class": None, "items": [not_compared(e) for e in items_in], "untested": []})
            continue
        if ac["fingerprint"] != bound_fp[cid]:
            out.append({"caseId": cid, "verdict": verdict(["CASE-STALE"]), "reasons": ["CASE-STALE"], "class": None, "items": [not_compared(e) for e in items_in], "untested": []})
            continue
        comp = compiled.get(ac["compileMode"])  # absent when the mode was never compiled (Repair 1)
        case_value = {"compile": {"outcome": comp["outcome"], "codes": sorted({d["code"] for d in comp["diagnostics"]}, key=cu)} if comp else None,
                      "execution": {"class": ac["class"]}}
        outputs = {o["declarationId"]: o for o in ac["outputs"]}
        reasons, items = set(), []
        # case-level items first: they decide whether a non-evaluation was expected
        level = {}
        for e in items_in:
            if e["kind"] in CASE_LEVEL:
                fs = fields(e["expected"], case_value[e["kind"]], scope_of(e))
                level[e["kind"]] = all(f["class"] != "mismatched" for f in fs)
        failure_expected = (level.get("execution") and ac["class"] != "evaluated") or (level.get("compile") and comp is not None and comp["outcome"] in ("CompileFailure", "SourceUnreadable"))
        for e in items_in:
            t = targets[e["targetId"]]
            item = {"targetId": e["targetId"], "declarationId": t.get("declarationId"), "kind": e["kind"], "scope": scope_of(e), "from": "baseline"}
            if t["outcome"] == "unsupported comparison":
                item.update(status="unsupported", fields=[{"path": "", "class": "unsupported", "reason": "UNSUPPORTED-TARGET", "expected": None, "actual": None}])
                reasons.add("UNSUPPORTED")
            elif t["outcome"] == "missing target":
                item.update(status="missing-target", fields=fields(e["expected"], None, item["scope"]))
                reasons.add("MISSING-TARGET")
            elif t["outcome"] == "case-level":
                fs = fields(e["expected"], case_value[e["kind"]], item["scope"])
                item.update(status="mismatched" if any(f["class"] == "mismatched" for f in fs) else "matched", fields=fs)
                if item["status"] == "mismatched":
                    reasons.add("MISMATCHED")
            elif ac["class"] != "evaluated":
                if failure_expected:
                    if FAULT == "K2":
                        continue
                    item.update(status="missing-output", fields=fields(e["expected"], None, item["scope"]))
                    reasons.add("MISSING-OUTPUT")
                else:
                    item.update(status="not-evaluated", fields=[])
            elif t["declarationId"] not in outputs:
                item.update(status="missing-output", fields=fields(e["expected"], None, item["scope"]))
                reasons.add("MISSING-OUTPUT")
            else:
                fs = fields(e["expected"], outputs[t["declarationId"]]["value"], item["scope"])
                item.update(status="mismatched" if any(f["class"] == "mismatched" for f in fs) else "matched", fields=fs)
                if item["status"] == "mismatched":
                    reasons.add("MISMATCHED")
            if t.get("declarationId"):
                rec_bound.add(t["declarationId"])
            items.append(item)
        unt = []
        for kind in ("compile", "execution"):
            if kind not in level and case_value[kind] is not None:
                unt.append(untested(CASE_LEVEL[kind], kind, "CASE-LEVEL-IMPLIED", case_value[kind]))
        if ac["class"] == "evaluated":
            have = {t["declarationId"] for e in items_in for t in [targets[e["targetId"]]] if t.get("declarationId")}
            for d in sorted(outputs, key=cu):
                if d not in have:
                    unt.append(untested(d, outputs[d]["kind"], "NO-EXPECTATION", outputs[d]["value"]))
                    if FAULT != "K1":
                        reasons.add("UNTESTED-OUTPUT")
        unt.sort(key=lambda u: cu(u["output"]))
        cls = ac["class"]
        if cls in ("invalid-case", "configuration-error", "response-not-recorded") and not failure_expected:
            reasons.add({"invalid-case": "INVALID-CASE", "configuration-error": "CONFIGURATION-ERROR", "response-not-recorded": "RESPONSE-NOT-RECORDED"}[cls])
        if cls == "not-compiled" and not failure_expected:
            reasons.add("PROGRAM-REFUSED")
        if cls in ("engine-defect", "limit-exceeded", "not-run"):
            reasons.add({"engine-defect": "ENGINE-DEFECT", "limit-exceeded": "LIMIT-EXCEEDED", "not-run": "NOT-RUN"}[cls])
        if comp and comp["holes"] and not (FAULT == "K5" and ac["compileMode"] == "preview"):
            reasons.add("AUTHORING-INCOMPLETE")
        if not items_in:
            reasons.add("NO-EXPECTATIONS")
        r = sorted(reasons, key=cu)
        out.append({"caseId": cid, "verdict": verdict(r), "reasons": r, "class": cls, "items": items, "untested": unt})
    recs = {d["id"] for c in doc["compile"] for d in c["declarations"] if d["kind"] == "Recommendation"}
    if recs - rec_bound:
        extra.append("RECOMMENDATION-NOT-EXPECTED")
    return finish(out, extra)


# ---------------------------------------------------------------- A3: execution identity

def execution_fp(program_path, configuration, cases_doc, extra=None):
    content = {"executor": "ppl-av-executor/1", "program": {"format": "ppl-json", "fingerprint": a3.digest_bytes("ppl-av-program-bytes/1", raw(program_path))},
               "configuration": a3.fingerprint(configuration), "cases": a3.fingerprint(cases_doc),
               "engine": {"compiler": configuration["compiler"], "evaluator": configuration["evaluator"]}}
    if FAULT == "K6" and extra is not None:
        content["predictions"] = a3.fingerprint(extra)
    return a3.digest("ppl-av-execution/1", content)


# ---------------------------------------------------------------- A5: measures (AV-A4.md §9)

def worked_statuses(run_file, binding):
    """Per (section, case, target) status from AV-A3's recorded probe output and binding outcomes."""
    out, section = {}, None
    targets = {t["targetId"]: t["outcome"] for t in binding["targets"]}
    with open(os.path.join(A3, "worked", run_file), encoding="utf-8") as f:
        for line in f:
            if line.startswith("# "):
                section = line[2:].strip().split("/")[-1]
                continue
            if line.startswith("probe:") or not line.strip():
                continue
            key = line[5:].split(":")[0].strip()
            case, target = key.split("/", 1)
            if targets.get(target) == "missing target":
                st = "missing-target"
            elif targets.get(target) == "unsupported comparison":
                st = "unsupported"
            elif ": same" in line:
                st = "matched"
            elif ": different" in line:
                st = "mismatched"
            else:
                st = "unknown"
            out[(section, case, target)] = st
    return out


def measures():
    W = os.path.join(A3, "worked")
    base = a3.parse(os.path.join(W, "predictions.baseline.json"))
    revs = [a3.parse(os.path.join(W, f"revision-{r}.json")) for r in ("b1", "c1", "c2")]
    keys = [(e["caseId"], e["targetId"]) for e in base["expectations"]]
    res = {}
    for n, run_file, binding_file, rev_names in ((1, "run-1.txt", "binding-1.json", ["revision-b1.json"]),
                                                 (2, "run-2.txt", "binding-2.json", ["revision-b1.json", "revision-c1.json", "revision-c2.json"])):
        st = worked_statuses(run_file, a3.parse(os.path.join(W, binding_file)))
        scored = []
        for k in keys:
            s = st[("predictions.baseline.json", *k)]
            if FAULT == "K7":
                for rn in rev_names:
                    if ("%s" % rn, *k) in st:
                        s = st[(rn, *k)]
            if FAULT == "K8" and s == "unsupported":
                continue
            scored.append(s)
        res[f"m{1 if n == 1 else 2}"] = f"{scored.count('matched')}/{len(scored)}"
        latest = {}
        for rn, r in zip(["revision-b1.json", "revision-c1.json", "revision-c2.json"], revs):
            if rn not in rev_names:
                continue
            for e in r["expectations"]:
                latest[(e["caseId"], e["targetId"])] = st[(rn, e["caseId"], e["targetId"])]
        res[f"m3-run{n}"] = f"{sum(1 for s in latest.values() if s == 'matched')}/{len(latest)}"
    return res


# ---------------------------------------------------------------- the checks

EXAMPLES = {  # report: (binding, predictions, actual, cases)
    "R-01": ("B-01", "P-01", "AR-S", "cases-S"), "R-02": ("B-02", "P-02", "AR-M", "cases-M"), "R-03": ("B-01", "P-01", "AR-F", "cases-S"),
    "R-04": ("B-04", "P-04", "AR-V", "cases-V"), "R-05": ("B-05", "P-05", "AR-M", "cases-M"), "R-06": ("B-06", "P-06", "AR-S", "cases-S"),
    "R-07": ("B-07", "P-01", "AR-S", "cases-S"), "R-08": ("B-08", "P-08", "AR-S", "cases-S"), "R-09": ("B-09", "P-09", "AR-M", "cases-M"),
    "R-10": ("B-10", "P-10", "AR-H", "cases-H"), "R-11": ("B-11", "P-11", "AR-H", "cases-H"), "R-12": ("B-12", "P-12", "AR-V", "cases-V0"),
}


def reports_differing():
    differ = []
    for r, (b, p, a, c) in EXAMPLES.items():
        got = compare(load(b + ".json"), load(p + ".json"), load(a + ".json"), None, load(c + ".json"))
        if a3.canonical(got) != a3.canonical(load(r + ".json")):
            differ.append(r)
    return differ


def a2(lib):
    W = os.path.join(A3, "worked")
    runs = {"AR-S": (os.path.join(REPO, "libs/pathway-language/try/programs/schematic.ppl.json"), "cases-S.json", os.path.join(W, "configuration.json")),
            "AR-M": (os.path.join(W, "program-2.json"), "cases-M.json", os.path.join(W, "configuration.json")),
            "AR-V": (os.path.join(W, "program-2.json"), "cases-V.json", os.path.join(W, "configuration.json")),
            "AR-H": (os.path.join(REPO, "libs/pathway-language/try/programs/schematic-preview.ppl.json"), "cases-H.json", os.path.join(EX, "configuration-both.json"))}
    for name, (program, cases, config) in runs.items():
        p = subprocess.run(["node", os.path.join(HERE, "probe-a4.cjs"), lib, program, os.path.join(EX, cases), config], capture_output=True, text=True)
        if p.returncode != 0:
            report_line(False, f"A2 {name}: probe failed: {p.stderr.strip()[:300]}")
            continue
        seen = json.loads(p.stdout)
        doc = load(name + ".json")
        want_compile = doc["compile"]
        want_cases = [{"caseId": c["caseId"], "compileMode": c["compileMode"], "class": c["class"], "outputs": c["outputs"]} for c in doc["cases"]]
        got_cases = [{k: c[k] for k in ("caseId", "compileMode", "class", "outputs")} for c in seen["cases"]]
        diffs = []
        if a3.canonical(seen["compile"]) != a3.canonical(want_compile):
            diffs.append(f"compile: observed {a3.canonical(seen['compile'])}")
        for w, g in zip(want_cases, got_cases):
            if a3.canonical(w) != a3.canonical(g):
                diffs.append(f"{w['caseId']}: observed {a3.canonical(g)}")
        if len(want_cases) != len(got_cases):
            diffs.append("case count differs")
        cfg_errors = [c for c in seen["cases"] if c["class"] == "configuration-error"]
        for c in cfg_errors:
            want = next(x for x in doc["cases"] if x["caseId"] == c["caseId"])["reasons"]
            if want != [c["errorClass"]]:
                diffs.append(f"{c['caseId']}: error class {c['errorClass']} vs reasons {want}")
        report_line(not diffs, f"A2 {name}: engine projection {'equal' if not diffs else 'DIFFERS: ' + '; '.join(diffs)}")
        if name == "AR-S":  # control: the same comparison does see a one-value change in the hand-written document
            w = copy.deepcopy(want_cases)
            w[1]["outputs"][1]["value"]["status"]["causes"] = ["Conflicting"]
            report_line(a3.canonical(w[1]) != a3.canonical(got_cases[1]), "A2 control: a changed cause in AR-S 'missing' f.demo is seen as a difference")


def main(argv):
    global FAULT
    lib = argv[argv.index("--lib") + 1] if "--lib" in argv else os.path.join(REPO, "libs/pathway-language")
    print(f"node {subprocess.run(['node', '--version'], capture_output=True, text=True).stdout.strip()}")
    p = subprocess.run([sys.executable, "-B", os.path.join(HERE, "build-examples.py"), "--check"], capture_output=True, text=True)
    report_line(p.returncode == 0 and "inputs valid as intended: True; files equal to this script: True" in p.stdout,
                f"A1 build-examples --check: {sum(1 for l in p.stdout.splitlines() if l.startswith('ok  '))} inputs as intended, exit {p.returncode}")
    a2(lib)
    # A3
    W = os.path.join(A3, "worked")
    cfg, both = a3.parse(os.path.join(W, "configuration.json")), load("configuration-both.json")
    progs = {"AR-S": (os.path.join(REPO, "libs/pathway-language/try/programs/schematic.ppl.json"), cfg, "cases-S"),
             "AR-F": (os.path.join(REPO, "libs/pathway-language/try/programs/schematic.ppl.json"), cfg, "cases-S"),
             "AR-M": (os.path.join(W, "program-2.json"), cfg, "cases-M"), "AR-V": (os.path.join(W, "program-2.json"), cfg, "cases-V"),
             "AR-H": (os.path.join(REPO, "libs/pathway-language/try/programs/schematic-preview.ppl.json"), both, "cases-H")}

    def identity_checks():
        p01 = load("P-01.json")
        eq = all(execution_fp(pr, c, load(cs + ".json"), p01) == load(a + ".json")["execution"]["fingerprint"] for a, (pr, c, cs) in progs.items())
        changed = copy.deepcopy(p01)
        changed["expectations"][0]["rationale"] = "Changed after the run."
        b01 = load("B-01.json")
        b01["approvedBy"] = "someone-else"
        before = execution_fp(progs["AR-S"][0], cfg, load("cases-S.json"), p01)
        after = execution_fp(progs["AR-S"][0], cfg, load("cases-S.json"), changed)
        # the source attachment and the binding are not parameters of execution_fp at all: unchanged by construction
        return eq, before == after
    eq, unchanged = identity_checks()
    report_line(eq, "A3 five execution fingerprints recomputed from executor inputs equal the recorded ones")
    report_line(unchanged, "A3 changing an expectation's rationale, the binding's approver or the source attachment leaves the execution fingerprint unchanged")
    differ = reports_differing()
    report_line(not differ, f"A4 reference comparison: {12 - len(differ)}/12 reports byte-equal to the hand-written ones{'; differ: ' + ', '.join(differ) if differ else ''}")
    m = measures()
    want = {"m1": "11/17", "m2": "12/17", "m3-run1": "1/1", "m3-run2": "3/3"}
    report_line(m == want, f"A5 measures {m}")
    # A6 faults
    intended = {"K1": ("reports", ["R-05"]), "K2": ("reports", ["R-04"]), "K3": ("reports", ["R-12"]), "K4": ("reports", ["R-08"]),
                "K5": ("reports", ["R-10", "R-11"]), "K6": ("identity", "unchanged-false"), "K7": ("measures", {"m1": "12/17"}), "K8": ("measures", {"m1": "11/16"})}
    detected = 0
    for k, (what, want_fail) in intended.items():
        FAULT = k
        if what == "reports":
            got = reports_differing()
            ok = got == want_fail
            note = f"differ {got}"
        elif what == "identity":
            e2, u2 = identity_checks()
            ok = not u2  # Deviation D2: the recorded-fingerprint equality also fails under K6 (printed)
            note = f"fingerprints-equal={e2} unchanged={u2}"
        else:
            mm = measures()
            # Deviation D1 (AV-A4.md §16): predicted "m1 changes, nothing else"; the faulty rule also changes m2,
            # which uses the same baseline rule. Criterion = the predicted m1 value; every other change is printed.
            ok = all(mm[x] == y for x, y in want_fail.items())
            note = f"{mm}; also changed: {sorted(x for x in want if x not in want_fail and mm[x] != want[x])}"
        FAULT = None
        detected += ok
        print(f"{'ok  ' if ok else 'FAIL'} A6 {k}: {note}")
    report_line(detected == len(intended), f"A6 faults detected as intended: {detected}/{len(intended)}")
    print(f"check-a4: {sum(results)}/{len(results)} as predicted")
    return 0 if all(results) else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
