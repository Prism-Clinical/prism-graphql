#!/usr/bin/env python3
"""AV-A4 Repair 3 input builder. Committed with the expectations, BEFORE the repaired accounting (account3.py) exists.

It builds INPUTS only: comparison reports, attempt records and histories. It never decides an admission, an
eligibility, a supplier, a conflict or a score, and it never imports account3.py.

Three kinds of report:
  * real: committed AV-A4 reports and reports made by the preserved reference comparator (check-a4.py compare(),
    unchanged) from committed AV-A4 / Repair 1 / Repair 2 inputs, reached through repair-2/check-a4-r2.py report()
    and repair-1/check-a4-r1.py scenarios() (both unedited);
  * constructed edits of real reports (EDITS below), each re-finalized so that verdicts, submission reasons and
    counts follow AV-A4 §7.3/§7.5 (finalize());
  * synthetic worlds M, Y, Z, K (fictional; small) for the generated matrix and for the property cases.
"""
import copy
import hashlib
import importlib.util
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
A4 = os.path.dirname(HERE)
_spec = importlib.util.spec_from_file_location("check_a4_r2", os.path.join(A4, "repair-2", "check-a4-r2.py"))
r2 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(r2)
r1, ca, a3 = r2.r1, r2.ca, r2.a3

VERDICTS = ca.VERDICTS


def h(tag):
    return hashlib.sha256(tag.encode()).hexdigest()


def fpx(scheme, tag):
    return {"scheme": scheme, "sha256": h(tag)}


def canon(v):
    return a3.canonical(v)


def finalize(rep, extra=()):
    """Recomputes case verdicts, submission reasons, verdict and counts from the case reasons (AV-A4 §7.3, §7.5)."""
    for c in rep["cases"]:
        c["reasons"] = sorted(set(c["reasons"]), key=lambda s: s.encode("utf-16-be"))
        c["verdict"] = ca.verdict(c["reasons"])
    keep = [x for x in rep["submission"]["reasons"] if x in ("COLLECTION-DIFFERS", "RECOMMENDATION-NOT-EXPECTED", "NO-CASES")]
    reasons = sorted(set(x for c in rep["cases"] for x in c["reasons"]) | set(keep) | set(extra), key=lambda s: s.encode("utf-16-be"))
    rep["submission"] = {"verdict": ca.verdict(reasons), "reasons": reasons,
                         "cases": {v: sum(1 for c in rep["cases"] if c["verdict"] == v) for v in VERDICTS}}
    rep["cases"].sort(key=lambda c: c["caseId"].encode("utf-16-be"))
    for c in rep["cases"]:
        c["items"].sort(key=lambda i: i["targetId"].encode("utf-16-be"))
    return rep


def item_of(rep, cid, tid):
    return next(i for c in rep["cases"] if c["caseId"] == cid for i in c["items"] if i["targetId"] == tid)


def case_of(rep, cid):
    return next(c for c in rep["cases"] if c["caseId"] == cid)


def retag(rep, tag):
    """A constructed report stands for other actual results: its actual-results fingerprint is made distinct."""
    rep["inputs"]["actualResults"] = fpx(rep["inputs"]["actualResults"]["scheme"], "constructed:" + tag)
    return rep


# ---------------------------------------------------------------- real reports (world R and the H-n worlds)

def real(name):
    return r2.report(name)


_SC = None


def scen(name):
    global _SC
    if _SC is None:
        _SC = r1.scenarios()
    sc, cs = _SC
    b, p, d = sc[name]
    return copy.deepcopy(b), copy.deepcopy(p), copy.deepcopy(d), cs


def compared(name, run=None, drop_cases=False):
    b, p, d, cs = scen(name)
    if run is not None:
        d["run"] = run
    if drop_cases:
        d["cases"] = []
    return ca.compare(b, p, d, None, cs)


def mismatch(rep, cid, tid, path, actual):
    i = item_of(rep, cid, tid)
    f = next(f for f in i["fields"] if f["path"] == path)
    f["class"], f["actual"] = "mismatched", actual
    i["status"] = "mismatched"
    case_of(rep, cid)["reasons"].append("MISMATCHED")
    return rep


def stale_case(rep, cid):
    c = case_of(rep, cid)
    c.update({"class": None, "reasons": ["CASE-STALE"], "untested": []})
    for i in c["items"]:
        i.update({"declarationId": None, "status": "not-compared", "fields": []})
    return rep


def add_execution_item(rep, cid, status, actual):
    """Constructed (D-R3-1): a case:execution item, as the comparator writes one (AV-A4 §6.2 C6, case-level target)."""
    c = case_of(rep, cid)
    cls = "matched" if status == "matched" else "mismatched"
    c["items"].append({"targetId": "case:execution", "declarationId": None, "kind": "execution", "scope": "exact", "from": "baseline",
                       "status": status, "fields": [{"path": "/class", "class": cls, "reason": None, "expected": "evaluated", "actual": actual}]})
    c["untested"] = [u for u in c["untested"] if u["output"] != "case:execution"]
    if status == "mismatched":
        c["reasons"].append("MISMATCHED")
    return rep


def edited(name):
    """Constructed edits of real reports. Each returns a fresh document."""
    if name == "RSx2":  # RSx with another mismatching observed value for missing/f.demo (same primary, same field paths)
        r = real("RSx")
        item_of(r, "missing", "f.demo")["fields"][0]["actual"] = ["Missing", "Conflicting"]
        return retag(finalize(r), name)
    if name == "RSxy":  # R-01 with three items changed: two recovered keys and one key the original evaluated
        r = real("R-01")
        mismatch(r, "missing", "f.demo", "/status/causes", ["Conflicting"])
        mismatch(r, "missing", "p.demo", "/decision/value", "True")
        mismatch(r, "established", "f.demo", "/status/value", "False")
        return retag(finalize(r), name)
    if name == "RSx-b":  # RSx reported against another binding (B-01b)
        r = real("RSx")
        r["inputs"]["binding"] = a3.fingerprint(r2.doc("B-01b"))
        return r
    if name == "R-03y":  # R-03 with established/f.demo mismatching
        r = real("R-03")
        mismatch(r, "established", "f.demo", "/status/value", "False")
        return retag(finalize(r), name)
    if name == "R-01-stale":  # R-01 whose `missing` case is CASE-STALE (an incompatible, not-compared case)
        r = stale_case(real("R-01"), "missing")
        return retag(finalize(r), name)
    if name == "R-01-pred2":  # R-01 claiming another prediction document (P-01r) and its binding (B-01r)
        r = real("R-01")
        r["inputs"]["predictions"] = [a3.fingerprint(r2.doc("P-01r"))]
        r["inputs"]["binding"] = a3.fingerprint(r2.doc("B-01r"))
        return r
    if name == "R-03c":  # D-R3-1 original: case:execution expected `evaluated`, observed `engine-defect`
        r = add_execution_item(real("R-03"), "missing", "mismatched", "engine-defect")
        return retag(finalize(r), name)
    if name == "R-01c":  # D-R3-1 retry: the same item observed `evaluated`
        r = add_execution_item(real("R-01"), "missing", "matched", "evaluated")
        return retag(finalize(r), name)
    if name == "CFG":  # ID-10b inputs with the run refused CONFIGURATION-INVALID (a configuration refusal, rank 3)
        return compared("ID-10b", run={"status": "refused", "reasons": ["CONFIGURATION-INVALID"]})
    if name in ("ID-10b", "ID-01", "ID-02a", "ID-10c", "ID-03", "ID-04"):
        return compared(name)
    if name == "Hn10-fail":  # ID-03 inputs; the run failed (EXECUTOR-TERMINATED) before any case
        return compared("ID-03", run={"status": "failed", "reasons": ["EXECUTOR-TERMINATED"]}, drop_cases=True)
    if name == "Hn11-fail":
        return compared("ID-04", run={"status": "failed", "reasons": ["EXECUTOR-TERMINATED"]}, drop_cases=True)
    raise KeyError(name)


def get_report(name):
    try:
        return edited(name)
    except KeyError:
        return real(name)


def attempt(aid, seq, rep, retry_of="a0", **over):
    """An attempt record. Declared fingerprints are the report's own unless overridden."""
    rec = {"attemptId": aid, "sequence": seq, "retryOf": retry_of,
           "execution": copy.deepcopy(rep["inputs"]["execution"]) if isinstance(rep, dict) else None,
           "actualResults": copy.deepcopy(rep["inputs"]["actualResults"]) if isinstance(rep, dict) else None,
           "report": rep}
    rec.update(over)
    return rec


def keys_of_report(rep):
    return [[c["caseId"], i["targetId"]] for c in rep["cases"] for i in c["items"]]


def world_r(orig="R-03"):
    o = get_report(orig)
    base = o["inputs"]["predictions"][0]
    return copy.deepcopy(base), keys_of_report(o), attempt("a0", 0, o, retry_of=None)


# ---------------------------------------------------------------- synthetic worlds

EXEC = fpx("ppl-av-execution/1", "M-execution")
EXEC2 = fpx("ppl-av-execution/1", "M-execution-other")
BIND = fpx("ppl-av-binding/1", "M-binding")
BIND2 = fpx("ppl-av-binding/1", "M-binding-other")


def field(path, cls, expected, actual, reason=None):
    return {"path": path, "class": cls, "reason": reason, "expected": expected, "actual": actual}


def syn_item(tid, kind, status, fields, scope="exact", decl=True):
    return {"targetId": tid, "declarationId": tid if decl else None, "kind": kind, "scope": scope, "from": "baseline", "status": status, "fields": fields}


def syn_report(world, cases, binding=None, execution=None, tag=None):
    rep = {"formatVersion": "ppl-av-comparison-report/1", "policy": "ppl-av-comparison-policy/1", "track": "original",
           "inputs": {"binding": copy.deepcopy(binding or world["binding"]), "predictions": [copy.deepcopy(world["baseline"])],
                      "actualResults": fpx("ppl-av-actual-results/2", world["name"] + ":" + (tag if tag is not None else canon(cases))),
                      "execution": copy.deepcopy(execution or world["execution"])},
           "submission": {"verdict": "passed", "reasons": [], "cases": {}}, "cases": copy.deepcopy(cases)}
    return finalize(rep)


def unevaluated_case(cid, targets, cls, reason, status):
    items = [syn_item(t, k, status, [], scope=s, decl=status != "not-compared") for t, k, s in targets]
    return {"caseId": cid, "verdict": "", "reasons": [reason], "class": cls, "items": items, "untested": []}


# ---- world M (the generated matrix): cases c1, c2; targets f (finding), p (predicate); every expected value "True"

M = {"name": "M", "baseline": fpx("ppl-av-predictions/1", "M-baseline"), "binding": BIND, "execution": EXEC,
     "keys": [["c1", "f"], ["c1", "p"], ["c2", "f"], ["c2", "p"]]}
M_TARGETS = [("f", "finding", "exact"), ("p", "predicate", "exact")]
M_PATH = {"f": "/status/value", "p": "/decision/value"}
M_ACTUAL = {"A": "True", "B": "False", "B2": "Unknown"}


def m_case(cid, sym):
    """sym: ('E', fval, pval) with values A/B/B2, or 'NE' (engine defect), 'INV' (invalid case), 'INC' (stale case)."""
    if sym == "NE":
        return unevaluated_case(cid, M_TARGETS, "engine-defect", "ENGINE-DEFECT", "not-evaluated")
    if sym == "INV":
        return unevaluated_case(cid, M_TARGETS, "invalid-case", "INVALID-CASE", "not-evaluated")
    if sym == "INC":
        return unevaluated_case(cid, M_TARGETS, None, "CASE-STALE", "not-compared")
    _, fv, pv = sym
    items, reasons = [], []
    for (t, k, s), v in zip(M_TARGETS, (fv, pv)):
        cls = "matched" if v == "A" else "mismatched"
        items.append(syn_item(t, k, cls, [field(M_PATH[t], cls, "True", M_ACTUAL[v])]))
        if v != "A":
            reasons.append("MISMATCHED")
    return {"caseId": cid, "verdict": "", "reasons": reasons, "class": "evaluated", "items": items, "untested": []}


def m_report(content, binding=None):
    """content: (sym for c1, sym for c2)."""
    return syn_report(M, [m_case("c1", content[0]), m_case("c2", content[1])], binding=binding)


# ---- world Y (R4-07, R4-08, R4-NORM): fields outside the declared scope and declared set-valued members

Y = {"name": "Y", "baseline": fpx("ppl-av-predictions/1", "Y-baseline"), "binding": fpx("ppl-av-binding/1", "Y-binding"),
     "execution": fpx("ppl-av-execution/1", "Y-execution"), "keys": [[c, t] for c in ("c1", "c2") for t in ("f", "q", "r")]}
Y_TARGETS = [("f", "finding", "value-only"), ("q", "query", "exact"), ("r", "recommendation", "disposition-only")]


def y_case(cid, urgency="routine", reason="reason-a", causes=("Conflicting", "Missing"), reverse=False):
    items = [
        syn_item("f", "finding", "matched", [field("/status/value", "matched", "True", "True"),
                                             field("/urgency", "untested", None, urgency, "OUTSIDE-SCOPE")], scope="value-only"),
        syn_item("q", "query", "matched", [field("/evidence/causes", "matched", ["Conflicting", "Missing"], list(causes)),
                                           field("/evidence/status", "matched", "Unresolved", "Unresolved")]),
        syn_item("r", "recommendation", "matched", [field("/disposition/reason", "untested", None, reason, "OUTSIDE-SCOPE"),
                                                    field("/disposition/value", "matched", "Recommended", "Recommended")], scope="disposition-only"),
    ]
    if reverse:
        items = list(reversed(items))
        for i in items:
            i["fields"] = list(reversed(i["fields"]))
    return {"caseId": cid, "verdict": "", "reasons": [], "class": "evaluated", "items": items, "untested": []}


def y_report(c2=None, c2_failed=False, reverse=False, tag=None):
    c1 = y_case("c1")
    c2c = unevaluated_case("c2", Y_TARGETS, "engine-defect", "ENGINE-DEFECT", "not-evaluated") if c2_failed else y_case("c2", **(c2 or {}), reverse=reverse)
    rep = syn_report(Y, [c1, c2c], tag=tag)
    if reverse:  # the same report with every list reversed (finalize() sorted cases and items; reverse them again)
        rep["cases"] = list(reversed(rep["cases"]))
        for c in rep["cases"]:
            c["items"] = list(reversed(c["items"]))
            for i in c["items"]:
                i["fields"] = list(reversed(i["fields"]))
    return rep


# ---- world Z (INV-16): legitimate false, zero and empty values

Z = {"name": "Z", "baseline": fpx("ppl-av-predictions/1", "Z-baseline"), "binding": fpx("ppl-av-binding/1", "Z-binding"),
     "execution": fpx("ppl-av-execution/1", "Z-execution"), "keys": [["c1", "q"], ["c2", "q"]]}


def z_case(cid, value=False, failed=False):
    if failed:
        return unevaluated_case(cid, [("q", "query", "exact")], "engine-defect", "ENGINE-DEFECT", "not-evaluated")
    cls = "matched" if value is False else "mismatched"
    fs = [field("/evidence/causes", "matched", [], []), field("/evidence/count", "matched", 0, 0),
          field("/evidence/note", "matched", "", ""), field("/evidence/value", cls, False, value)]
    return {"caseId": cid, "verdict": "", "reasons": [] if cls == "matched" else ["MISMATCHED"], "class": "evaluated",
            "items": [syn_item("q", "query", "matched" if cls == "matched" else "mismatched", fs)], "untested": []}


def z_report(c2_value=False, c2_failed=False):
    return syn_report(Z, [z_case("c1"), z_case("c2", c2_value, c2_failed)])


# ---- world K (INV-17): case/target pairs that collide under concatenation with "."

K = {"name": "K", "baseline": fpx("ppl-av-predictions/1", "K-baseline"), "binding": fpx("ppl-av-binding/1", "K-binding"),
     "execution": fpx("ppl-av-execution/1", "K-execution"), "keys": [["a", "b.c"], ["a.b", "c"]]}


def k_report(ab_failed, ab_value="A"):
    a = {"caseId": "a", "verdict": "", "reasons": [], "class": "evaluated",
         "items": [syn_item("b.c", "finding", "matched", [field("/status/value", "matched", "True", "True")])], "untested": []}
    if ab_failed:
        ab = unevaluated_case("a.b", [("c", "finding", "exact")], "engine-defect", "ENGINE-DEFECT", "not-evaluated")
    else:
        cls = "matched" if ab_value == "A" else "mismatched"
        ab = {"caseId": "a.b", "verdict": "", "reasons": [] if cls == "matched" else ["MISMATCHED"], "class": "evaluated",
              "items": [syn_item("c", "finding", cls, [field("/status/value", cls, "True", M_ACTUAL[ab_value])])], "untested": []}
    return syn_report(K, [a, ab])


def syn_attempt(world, aid, seq, rep, retry_of, **over):
    rec = {"attemptId": aid, "sequence": seq, "retryOf": retry_of, "execution": copy.deepcopy(rep["inputs"]["execution"]),
           "actualResults": copy.deepcopy(rep["inputs"]["actualResults"]), "report": rep}
    rec.update(over)
    return rec


# ---------------------------------------------------------------- named hand-authored histories

def R(orig="R-03"):
    return world_r(orig)


def named(cid):
    """Returns (baseline, keys, original, retries) for a named case. Records are freshly built on every call."""
    T = get_report
    if cid.startswith("R2:"):  # Repair 2's own case, built by Repair 2's builder (unchanged)
        b, k, o, rs = r2.build_case(cid[3:])
        return b, [list(x) for x in k], o, rs
    b, k, o = R()
    a = lambda i, s, rep, **kw: attempt(i, s, T(rep) if isinstance(rep, str) else rep, **kw)
    # ---- R3: recovery needs a genuine observation
    if cid == "R3-01":
        return b, k, o, [a("a1", 1, "ID-01")]
    if cid == "R3-02":
        return b, k, o, [a("a1", 1, "CFG")]
    if cid == "R3-03":
        return b, k, o, [a("a1", 1, "ID-01"), a("a2", 2, "R-01")]
    if cid in ("R3-04", "R3-05"):  # re-review 2's exact construction: dict(r, report=rep, ...) then dict(r, attemptId='final', sequence=2)
        _, _, _, (r,) = r2.build_case("R2-01")
        rep = T("ID-10b" if cid == "R3-04" else "ID-01")
        bad = dict(r, report=rep, execution=rep["inputs"]["execution"], actualResults=rep["inputs"]["actualResults"])
        return b, k, o, [bad, dict(r, attemptId="final", sequence=2)]
    if cid in ("R3-06", "R3-07"):
        return b, k, o, [a("a1", 1, "ID-10b"), a("a2", 2, "ID-01"), a("a3", 3, "R-03"), a("a4", 4, "R-01" if cid == "R3-06" else "RSx")]
    if cid == "R3-08":
        b, k, o = R("RF2")
        return b, k, o, [a("a1", 1, "ID-01"), a("a2", 2, "R-03"), a("a3", 3, "RFe")]
    if cid == "R3-09":
        return b, k, o, [a("a1", 1, "ID-02a")]
    if cid in ("R3-10", "R3-11"):
        b, k, o = R("Hn10-fail" if cid == "R3-10" else "Hn11-fail")
        return b, k, o, [a("a1", 1, "ID-03" if cid == "R3-10" else "ID-04")]
    if cid == "R3-12":
        return b, k, o, [a("a1", 1, "R-01"), a("a2", 2, "R-03")]
    if cid == "R3-13":
        return b, k, o, [a("a1", 1, "R-01"), a("a2", 2, "ID-01"), a("a3", 3, "R-01")]
    if cid == "R3-14":
        return b, k, o, [a("a1", 1, "R-01"), a("a2", 2, "ID-10b"), a("a3", 3, "RSx")]
    if cid == "R3-15":
        return b, k, o, [a("a1", 1, "R-01-stale"), a("a2", 2, "R-01")]
    # ---- R4: conflicts withhold the retry score
    if cid == "R4-01":
        return b, k, o, [a("a1", 1, "R-01"), a("a2", 2, "RSx")]
    if cid == "R4-02":
        return b, k, o, [a("a1", 1, "RSy")]
    if cid == "R4-03":
        return b, k, o, [a("a1", 1, "R-01"), a("a2", 2, "R-01")]
    if cid == "R4-04":
        return b, k, o, [a("a1", 1, "R-03"), a("a2", 2, "R-01")]
    if cid == "R4-05":
        return b, k, o, [a("a1", 1, "R-03"), a("a2", 2, "RSx")]
    if cid == "R4-06":
        return b, k, o, [a("a1", 1, "RSx"), a("a2", 2, "RSx2")]
    if cid in ("R4-07", "R4-08", "R4-NORM"):
        o = syn_attempt(Y, "y0", 0, y_report(c2_failed=True), None)
        if cid == "R4-07":
            r1_, r2_ = y_report({"urgency": "routine"}), y_report({"urgency": "urgent"})
        elif cid == "R4-08":
            r1_, r2_ = y_report({"reason": "reason-a"}), y_report({"reason": "reason-b"})
        else:
            r1_, r2_ = y_report({"causes": ("Conflicting", "Missing")}), y_report({"causes": ("Missing", "Conflicting")}, reverse=True, tag="norm")
            r2_["inputs"]["actualResults"] = copy.deepcopy(r1_["inputs"]["actualResults"])  # representation-only: the same actual results
        return copy.deepcopy(Y["baseline"]), copy.deepcopy(Y["keys"]), o, [syn_attempt(Y, "y1", 1, r1_, "y0"), syn_attempt(Y, "y2", 2, r2_, "y0")]
    if cid == "R4-09":
        return b, k, o, [a("a1", 1, "R-01"), a("a2", 2, "RSx"), a("a3", 3, "R-01")]
    if cid == "R4-10":
        return b, k, o, [a("a1", 1, "R-01"), a("a2", 2, "RSxy")]
    if cid == "R4-11":
        return b, k, o, [a("a1", 1, "R-01"), a("a2", 2, "RSx-b")]
    if cid == "R4-12":
        return b, k, o, [a("a1", 1, "R-01"), a("a2", 2, "R-03"), a("a3", 3, "R-01")]
    if cid == "R4-13":
        return b, k, o, [a("a2", 2, "RSx"), a("a1", 1, "R-01")]
    if cid == "R4-13b":
        return b, k, o, [a("a1", 1, "RSx"), a("a2", 2, "R-01")]
    if cid == "R4-14":
        b, k, o = R("RF2")
        return b, k, o, [a("a1", 1, "R-03"), a("a2", 2, "R-03y")]
    if cid == "R4-15":
        return named("R2:W")
    # ---- R5: structural validation before accounting
    _, _, _, (r,) = r2.build_case("R2-01")
    ok2 = a("a2", 2, "R-01")
    if cid in ("R5-01", "R5-02", "R5-03", "R5-04", "R5-05", "R5-25", "R5-26"):
        bad = copy.deepcopy(o)
        if cid == "R5-01":
            del bad["actualResults"], bad["report"]["inputs"]["actualResults"]
        elif cid == "R5-02":
            del bad["execution"], bad["report"]["inputs"]["execution"]
        elif cid == "R5-03":
            del bad["report"]["inputs"]["binding"]
        elif cid == "R5-04":
            del bad["report"]["policy"]
        elif cid == "R5-05":
            del bad["report"]["inputs"]["predictions"]
        elif cid == "R5-25":
            bad["report"] = "bad"
        else:
            bad = None
        return b, k, bad, [copy.deepcopy(r)]
    if cid in ("R5-06", "R5-24"):
        empty = copy.deepcopy(r)
        empty["actualResults"] = empty["report"]["inputs"]["actualResults"] = dict(scheme="", sha256="")
        return b, k, o, [empty] + ([ok2] if cid == "R5-06" else [])
    simple = {"R5-07": lambda x: x.update(retryOf=[]), "R5-08": lambda x: x.update(retryOf={}), "R5-09": lambda x: x.update(report="bad"),
              "R5-10": lambda x: x.update(report=None), "R5-11": lambda x: x["report"].update(cases={}),
              "R5-12": lambda x: x["report"]["cases"][1].update(items="x"),
              "R5-13": lambda x: x["report"]["cases"][1]["items"].append(copy.deepcopy(x["report"]["cases"][1]["items"][0])),
              "R5-14": lambda x: x["report"]["cases"][0].pop("caseId"),
              "R5-15": lambda x: x["report"]["cases"][1]["items"][0].pop("targetId"),
              "R5-16": lambda x: x["report"]["cases"][1]["items"][1].update(status="bogus"),
              "R5-17": lambda x: [i.update(fields=[]) for c in x["report"]["cases"] for i in c["items"]],
              "R5-18": lambda x: x.update(sequence=True), "R5-19": lambda x: x.update(attemptId="   "),
              "R5-20": lambda x: x["report"]["cases"][1].update(reasons="ENGINE-DEFECT"),
              "R5-21": lambda x: (x.update(execution=dict(scheme="ppl-av-binding/1", sha256=x["execution"]["sha256"])),
                                  x["report"]["inputs"].update(execution=dict(x["execution"]))),
              "R5-22": lambda x: x.update(actualResults=dict(scheme=x["actualResults"]["scheme"], sha256="g" * 64)),
              "R5-31": lambda x: x["report"]["cases"][1]["items"][0]["fields"][0].update(actual="False"),
              "R5-32": lambda x: x["report"]["cases"][1].update({"class": "engine-defect", "reasons": ["ENGINE-DEFECT"]})}
    if cid in simple:
        x = copy.deepcopy(r)
        simple[cid](x)
        if cid == "R5-32":
            finalize(x["report"])
        return b, k, o, [x, ok2]
    if cid == "R5-23":
        return b, k, o, [dict(copy.deepcopy(r), report="bad")]
    if cid == "R5-27":
        return b, k, o, {"a1": copy.deepcopy(r)}
    if cid == "R5-28":
        return b, k + [list(k[0])], o, [copy.deepcopy(r)]
    if cid == "R5-29":
        return {"scheme": "ppl-av-predictions/1", "sha256": "0" * 63}, k, o, [copy.deepcopy(r)]
    if cid == "R5-30":
        return b, k, o, ["a1", ok2]
    # ---- R6: occurrences, not object identity
    if cid == "R6-01":
        return b, k, o, [r, r]
    if cid == "R6-02":
        return b, k, o, [r2.build_case("R2-01")[3][0], r2.build_case("R2-01")[3][0]]
    if cid == "R6-03":
        return b, k, o, [r, copy.deepcopy(r)]
    if cid == "R6-04":
        return b, k, o, json.loads(json.dumps([r, r]))
    if cid == "R6-05":
        return b, k, o, [r, r, r]
    if cid == "R6-06":
        return b, k, o, [a("a1", 1, "R-01"), a("a1", 2, "R-01")]
    if cid == "R6-07":
        return b, k, o, [a("a1", 1, "R-01"), a("a1", 1, "RSx")]
    if cid == "R6-08":
        return b, k, o, [a("a1", 1, "R-01"), a("a2", 1, "R-01")]
    if cid == "R6-09":
        return b, k, o, [a("a0", 1, "R-01")]
    if cid == "R6-10":
        return b, k, o, [a("a1", 1, "R-01", label="first"), a("a1", 1, "R-01", label="second")]
    if cid == "R6-11":
        return b, k, o, [r, r, ok2]
    if cid == "R6-12":
        return b, k, o, [ok2, a("a1", 1, "RSx"), a("a1", 1, "R-01")]
    # ---- additional defects found by the audit
    if cid == "D1-01":
        b, k, o = R("R-03c")
        return b, k, o, [a("a1", 1, "R-01c")]
    if cid == "PRED-01":  # a changed-prediction comparison after the original (INV-10 named instance)
        return b, k, o, [a("a1", 1, "R-01-pred2")]
    if cid in ("Z-01", "Z-02"):
        o = syn_attempt(Z, "z0", 0, z_report(c2_failed=True), None, label="")
        rs = [syn_attempt(Z, "z1", 1, z_report(), "z0")]
        if cid == "Z-02":
            rs.append(syn_attempt(Z, "z2", 2, z_report(c2_value=None), "z0"))
        return copy.deepcopy(Z["baseline"]), copy.deepcopy(Z["keys"]), o, rs
    if cid == "K-01":
        o = syn_attempt(K, "k0", 0, k_report(True), None)
        return copy.deepcopy(K["baseline"]), copy.deepcopy(K["keys"]), o, [syn_attempt(K, "k1", 1, k_report(False, "B"), "k0")]
    raise KeyError(cid)


# ---------------------------------------------------------------- generated matrix (world M)

ORIGINAL_STATES = {"FE": (("E", "B", "A"), ("E", "A", "A")), "PE": (("E", "A", "A"), "NE"), "NE": ("NE", "NE"), "IV": (("E", "A", "A"), "NE")}
CONTENT = {"VM": (("E", "A", "A"), ("E", "A", "A")), "VX": (("E", "B", "A"), ("E", "A", "A")), "VC": (("E", "B2", "A"), ("E", "A", "A")),
           "VP1": (("E", "A", "A"), "NE"), "VP2": ("NE", ("E", "A", "A")), "EF": ("NE", "NE"), "IS": ("INV", "INV"), "IN": ("INC", "INC")}
RETRY_STATES = ["VM", "VX", "VC", "VP1", "VP2", "EF", "IS", "IN", "IC", "MR", "MF", "DI", "XD", "SC", "WL"]


def abstract_history(orig_state, states):
    """The abstract history the oracle reads: records (id, seq, retryOf, content, report flag, binding flag)."""
    recs = [{"id": "o", "seq": 0, "retryOf": None, "content": ORIGINAL_STATES[orig_state], "report": "ok", "binding": "same",
             "invalid": orig_state == "IV"}]
    for i, s in enumerate(states, 1):
        prev = recs[-1]
        r = {"id": f"r{i}", "seq": i, "retryOf": "o", "content": CONTENT.get(s, CONTENT["VM"]), "report": "ok", "binding": "same", "invalid": False}
        if s == "IC":
            r["binding"] = "other"
        elif s == "MR":
            r["report"] = "missing"
        elif s == "MF":
            r["report"] = "malformed"
        elif s == "DI":
            r["id"] = prev["id"]
        elif s == "XD":
            r = dict(prev)
        elif s == "SC":
            r["seq"] = prev["seq"]
        elif s == "WL":
            r["retryOf"] = "zz"
        recs.append(r)
    return recs


def concrete(rec, is_original=False):
    """The concrete JSON attempt record of one abstract record (deterministic: equal abstract -> equal JSON)."""
    rep = m_report(rec["content"], binding=BIND2 if rec["binding"] == "other" else None)
    out = {"attemptId": rec["id"], "sequence": rec["seq"], "retryOf": rec["retryOf"], "execution": copy.deepcopy(rep["inputs"]["execution"]),
           "actualResults": copy.deepcopy(rep["inputs"]["actualResults"]), "report": rep}
    if rec["report"] == "missing":
        out["report"] = None
    elif rec["report"] == "malformed":
        out["report"]["cases"][0]["items"][0]["status"] = "bogus"
    if rec.get("invalid"):
        out["execution"] = copy.deepcopy(EXEC2)
    return out


def concrete_history(abstract):
    o = concrete(abstract[0])
    return copy.deepcopy(M["baseline"]), copy.deepcopy(M["keys"]), o, [concrete(r) for r in abstract[1:]]


def matrix(seed=20261222, sample4=500):
    """Every history of length 0-3 over every original state (exhaustive), plus a seeded sample of length 4.
    Returns [(name, orig_state, states)]."""
    import itertools
    import random
    out = []
    for o in ORIGINAL_STATES:
        for n in range(4):
            for states in itertools.product(RETRY_STATES, repeat=n):
                out.append((f"M:{o}:{'-'.join(states) or 'none'}", o, list(states)))
    rnd = random.Random(seed)
    origs = list(ORIGINAL_STATES)
    seen = set()
    while len(seen) < sample4:
        o = rnd.choice(origs)
        states = tuple(rnd.choice(RETRY_STATES) for _ in range(4))
        if (o, states) in seen:
            continue
        seen.add((o, states))
        out.append((f"M:{o}:{'-'.join(states)}", o, list(states)))
    return out


def fault_subset(entries):
    """The deterministic subset run under every fault: every history of length <= 2."""
    return [e for e in entries if len(e[2]) <= 2]


# ---------------------------------------------------------------- malformed-input catalogue (R5)

VARIANTS = {
    "missing": "<absent>", "null": None, "empty": "", "space": "   ", "true": True, "int": 1, "float": 1.5, "array": [], "object": {},
}
ROLE_SCHEMES = {"execution": "ppl-av-execution/1", "actualResults": "ppl-av-actual-results/2", "binding": "ppl-av-binding/1",
                "predictions": "ppl-av-predictions/1"}


def _fp_paths(prefix, role):
    return [(prefix, "fp", role), (prefix + "/scheme", "scheme", role), (prefix + "/sha256", "digest", role)]


# (record-rooted JSON pointer, field type, role)
PATHS = ([("/attemptId", "id", None), ("/sequence", "seq", None), ("/retryOf", "link", None), ("/label", "label", None), ("/report", "report", None)]
         + _fp_paths("/execution", "execution") + _fp_paths("/actualResults", "actualResults")
         + [("/report/formatVersion", "enum", None), ("/report/policy", "enum", None), ("/report/track", "enum", None), ("/report/inputs", "object", None)]
         + _fp_paths("/report/inputs/binding", "binding") + [("/report/inputs/predictions", "array", None)]
         + _fp_paths("/report/inputs/predictions/0", "predictions") + _fp_paths("/report/inputs/actualResults", "actualResults")
         + _fp_paths("/report/inputs/execution", "execution")
         + [("/report/submission", "object", None), ("/report/submission/verdict", "enum", None), ("/report/submission/reasons", "codes", None),
            ("/report/submission/cases", "object", None), ("/report/submission/cases/passed", "count", None),
            ("/report/cases", "array", None), ("/report/cases/0", "object", None), ("/report/cases/0/caseId", "id", None),
            ("/report/cases/0/verdict", "enum", None), ("/report/cases/0/reasons", "codes", None), ("/report/cases/0/class", "enum", None),
            ("/report/cases/0/items", "array", None), ("/report/cases/0/untested", "array", None), ("/report/cases/0/items/0", "object", None),
            ("/report/cases/0/items/0/targetId", "id", None), ("/report/cases/0/items/0/declarationId", "decl", None),
            ("/report/cases/0/items/0/kind", "enum", None), ("/report/cases/0/items/0/scope", "enum", None),
            ("/report/cases/0/items/0/from", "from", None), ("/report/cases/0/items/0/status", "enum", None),
            ("/report/cases/0/items/0/fields", "array", None), ("/report/cases/0/items/0/fields/0", "object", None),
            ("/report/cases/0/items/0/fields/0/path", "path", None), ("/report/cases/0/items/0/fields/0/class", "enum", None),
            ("/report/cases/0/items/0/fields/0/reason", "reason", None), ("/report/cases/0/items/0/fields/0/expected", "value", None),
            ("/report/cases/0/items/0/fields/0/actual", "value", None)])
TYPE_VARIANTS = ["missing", "null", "empty", "space", "true", "int", "float", "array", "object"]
EXTRA = {"id": ["pattern"], "seq": ["negative", "integral-float"], "link": ["pattern"], "fp": ["unknown-property", "wrong-role", "contradicts"],
         "scheme": ["unsupported", "wrong-role"], "digest": ["short", "non-hex", "uppercase"], "enum": ["bogus"],
         "object": ["unknown-property"], "array": ["empty-array"], "codes": ["unknown-code"], "count": ["off-by-one"],
         "value": ["contradicts-class"], "report": [], "label": [], "decl": [], "from": ["bogus"], "path": [], "reason": []}


def variant_value(ftype, variant, old, role):
    if variant in VARIANTS:
        return VARIANTS[variant]
    if variant == "pattern":
        return "a/b"
    if variant == "negative":
        return -1
    if variant == "integral-float":
        return 2.0
    if variant == "unknown-property":
        return dict(old, zz=1)
    if variant == "wrong-role":
        other = "ppl-av-binding/1" if role != "binding" else "ppl-av-execution/1"
        return dict(old, scheme=other) if ftype == "fp" else other
    if variant == "contradicts":
        return dict(old, sha256=h("contradicting:" + old["sha256"]))
    if variant == "unsupported":
        return "ppl-av-unknown/1"
    if variant == "short":
        return old[:63]
    if variant == "non-hex":
        return "g" * 64
    if variant == "uppercase":
        return old.upper()
    if variant == "bogus":
        return "bogus"
    if variant == "empty-array":
        return []
    if variant == "unknown-code":
        return ["BOGUS-CODE"]
    if variant == "off-by-one":
        return old + 1
    if variant == "contradicts-class":
        return "Contradicting"
    raise KeyError(variant)


def mutate(record, pointer, ftype, variant, role):
    """Returns (mutated deep copy, applied). `applied` is False when the variant equals the current value."""
    rec = copy.deepcopy(record)
    parts = pointer.lstrip("/").split("/")
    d = rec
    for p in parts[:-1]:
        d = d[int(p)] if isinstance(d, list) else d[p]
    last = parts[-1]
    key = int(last) if isinstance(d, list) else last
    old = d[key] if (isinstance(d, list) or key in d) else "<absent>"
    new = variant_value(ftype, variant, old, role)
    if new == "<absent>":
        if old == "<absent>":
            return rec, False
        del d[key]
        return rec, True
    if json.dumps(new, sort_keys=True) == json.dumps(old, sort_keys=True) and type(new) is type(old):
        return rec, False
    d[key] = new
    return rec, True


def catalogue():
    """[(pointer, ftype, role, variant)] for every path and every applicable variant, in a fixed order."""
    out = []
    for pointer, ftype, role in PATHS:
        for v in TYPE_VARIANTS + EXTRA[ftype]:
            out.append((pointer, ftype, role, v))
    return out


def malformed_base():
    """World M: original PE (c1 evaluated, c2 engine defect); a valid retry r1#1 (VM) labelled, and a valid follow-up r2#2."""
    o = concrete({"id": "o", "seq": 0, "retryOf": None, "content": ORIGINAL_STATES["PE"], "report": "ok", "binding": "same"})
    r = concrete({"id": "r1", "seq": 1, "retryOf": "o", "content": CONTENT["VM"], "report": "ok", "binding": "same"})
    r["label"] = "Retry"
    o["label"] = "Original"
    f = concrete({"id": "r2", "seq": 2, "retryOf": "o", "content": CONTENT["VM"], "report": "ok", "binding": "same"})
    return copy.deepcopy(M["baseline"]), copy.deepcopy(M["keys"]), o, r, f


if __name__ == "__main__":
    import sys
    ents = matrix()
    print(f"matrix histories {len(ents)}; fault subset {len(fault_subset(ents))}; catalogue entries {len(catalogue())}")
    sys.exit(0)
