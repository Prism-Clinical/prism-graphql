#!/usr/bin/env python3
"""AV-A4 Repair 2: writes expected.json from the HAND-DERIVED table below. Written and committed BEFORE any repaired
admission, provenance or accounting code existed (expectations commit). It imports nothing from AV-A4: every value
below was derived by hand from the rules in expectations.md §1 and the documents built by build-r2.py.
  python3 write-expected.py           writes expected.json
  python3 write-expected.py --check   exit 1 if expected.json differs from this table
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
TG = ["applicability", "f.demo", "p.demo", "q.demo"]
EST, MIS = [f"established/{t}" for t in TG], [f"missing/{t}" for t in TG]
VW = {v: [f"visit-{v}/{t}" for t in TG] for v in (1, 2, 3)}

# ---------------------------------------------------------------- reports (inputs to the accounting)
# name -> how check-a4-r2.py obtains it. compare = AV-A4's preserved reference comparator (check-a4.py compare()).
# Documents: B-*, P-*, AR-* from AV-A4/examples or repair-2/examples; ID-10 from repair-1 check-a4-r1.py scenarios().
REPORTS = {
    "R-01": {"committed": "R-01"}, "R-02": {"committed": "R-02"}, "R-03": {"committed": "R-03"},
    "RFe": {"compare": ["B-01", "P-01", "AR-Fe"]}, "RF2": {"compare": ["B-01", "P-01", "AR-F2"]},
    "RSx": {"compare": ["B-01", "P-01", "AR-Sx"]}, "RSy": {"compare": ["B-01", "P-01", "AR-Sy"]},
    "RID10": {"compare": ["B-01", "P-01", "ID-10"]},
    "RX-F": {"compare": ["B-01x", "P-01x", "AR-F"]}, "RX-S": {"compare": ["B-01x", "P-01x", "AR-S"]},
    "RR-S": {"compare": ["B-01r", "P-01r", "AR-S"]}, "RB-S": {"compare": ["B-01b", "P-01", "AR-S"]},
    "RM-S": {"compare": ["B-01m", "P-01", "AR-S"]},
    "RP": {"compare": ["B-01", "P-01", "AR-P"]}, "RC": {"compare": ["B-01", "P-01", "AR-C"]},
    "RK": {"compare": ["B-01", "P-01", "AR-K"]}, "RE": {"compare": ["B-01", "P-01", "AR-E"]},
    # CONSTRUCTED contradictory or relabelled reports: R-01 with the listed edits (JSON Pointer; {"fp": doc} = its fingerprint;
    # {"revision": id} = the synthetic digest ppl-av-prediction-revision/1 of {"revisionId": id}).
    "R-01-pred": {"edit": "R-01", "ops": [["set", "/inputs/predictions", [{"fp": "P-01r"}]]]},
    "R-01-map": {"edit": "R-01", "ops": [["item", "established", "p.demo", "declarationId", "applicability"],
                                         ["item", "missing", "p.demo", "declarationId", "applicability"]]},
    "R-01-rev": {"edit": "R-01", "ops": [["set", "/track", "revised"], ["set", "/inputs/predictions", [{"fp": "P-01"}, {"revision": "rev-1"}]],
                                         ["item", "missing", "applicability", "from", "rev-1"]]},
    "R-01-track": {"edit": "R-01", "ops": [["set", "/track", "revised"]]},
    "R-01-policy": {"edit": "R-01", "ops": [["set", "/policy", "ppl-av-comparison-policy/2"]]},
    "R-01-nobinding": {"edit": "R-01", "ops": [["del", "/inputs/binding"]]},
    "RW0": {"compare": ["B-W", "P-W", "AR-W0"]}, "RW1": {"compare": ["B-W", "P-W", "AR-W1"]},
    "RW2": {"compare": ["B-W", "P-W", "AR-W2"]}, "RW3": {"compare": ["B-W", "P-W", "AR-W3"]},
    "RW4": {"compare": ["B-W2", "P-W2", "AR-W2"]},
}

# Predicted comparator item statuses of every report the scenarios use that is not committed (check RPT).
m, x, ne, nc = "matched", "mismatched", "not-evaluated", "not-compared"
S4 = lambda s: {t: s for t in TG}
def sts(**k):
    return {t: k.get(t.replace(".", "_"), m) for t in TG}
W1 = sts(f_demo=x)  # visit-1 under P-W: f.demo predicted False, actual True
W3 = sts(p_demo=x)  # visit-3 under P-W: p.demo predicted Unknown{Missing}, actual True
REPORT_STATUSES = {
    "RFe": {"established": S4(ne), "missing": S4(m)}, "RF2": {"established": S4(ne), "missing": S4(ne)},
    "RSx": {"established": S4(m), "missing": sts(f_demo=x)}, "RSy": {"established": sts(f_demo=x), "missing": S4(m)},
    "RID10": {"established": S4(m), "missing": S4(ne)},
    "RX-F": {"established": S4(m), "missing": S4(ne)}, "RX-S": {"established": S4(m), "missing": sts(applicability=x)},
    "RR-S": {"established": S4(m), "missing": S4(m)}, "RB-S": {"established": S4(m), "missing": S4(m)},
    "RM-S": {"established": S4(m), "missing": sts(applicability=x, p_demo=x)},
    "RP": {"established": S4(nc), "missing": S4(nc)}, "RC": {"established": S4(m), "missing": S4(nc)},
    "RK": {"established": S4(nc), "missing": S4(nc)}, "RE": {"established": S4(m), "missing": S4(m)},
    "RW0": {"visit-1": W1, "visit-2": S4(ne), "visit-3": S4(ne)},
    "RW1": {"visit-1": W1, "visit-2": S4(m), "visit-3": S4(ne)},
    "RW2": {"visit-1": W1, "visit-2": S4(ne), "visit-3": W3},
    "RW3": {"visit-1": W1, "visit-2": sts(f_demo=x), "visit-3": W3},
    "RW4": {"visit-1": W1, "visit-2": S4(ne), "visit-3": S4(m)},
}

# ---------------------------------------------------------------- scenarios
O = {"attemptId": "a0", "sequence": 0, "report": "R-03"}  # the measured original: R-03 (EX-03, engine defect in `missing`)


def R(i, seq, report, retryOf="a0", **kw):
    return dict({"attemptId": i, "sequence": seq, "retryOf": retryOf, "report": report}, **kw)


def meas(counts, d):
    ne_ = counts.get("not-evaluated", 0)
    status = "complete" if ne_ == 0 else "not-evaluated" if ne_ == d else "partial"
    n = counts.get("match", 0)
    return {"denominator": d, "status": status, "numerator": n, "score": f"{n}/{d}" if status == "complete" else None,
            "counts": {k: v for k, v in sorted(counts.items()) if v}}


ORIG_F = meas({"match": 4, "not-evaluated": 4}, 8)  # R-03, RX-F, RID10 originals


def items(spec):
    """spec: [(keys, primary, attempt, recovered)] -> {key: {...}}"""
    out = {}
    for keys, p, a, r in spec:
        for k in keys:
            out[k] = {"primary": p, "attempt": a, "recovered": r}
    return out


def view(spec, admitted, contributing, inconsistent=(), conflicts=()):
    it = items(spec)
    counts = {}
    for v in it.values():
        counts[v["primary"]] = counts.get(v["primary"], 0) + 1
    return {"measure": meas(counts, len(it)), "admitted": admitted, "contributing": contributing, "items": it,
            "inconsistent": list(inconsistent), "conflicts": list(conflicts)}


def refused(i, seq, *reasons):
    return {"attemptId": i, "sequence": seq, "reasons": list(reasons)}


FULL_A1 = view([(EST, "match", "a0", False), (MIS, "match", "a1", True)], ["a1"], ["a1"])
CASES = {}


def case(cid, original, retries, expected_original, ref, retry, baseline="P-01", note=""):
    CASES[cid] = {"note": note, "baseline": baseline, "original": original, "retries": retries,
                  "expect": {"original": expected_original, "refused": ref, "retry": retry}}


# R1: retry admission binds the original execution AND comparison identities.
case("R1-01", O, [R("a1", 1, "R-01")], ORIG_F, [], FULL_A1, note="identical execution and comparison identities")
case("R1-02", O, [R("a1", 1, "RR-S")], ORIG_F, [refused("a1", 1, "RETRY-BASELINE-DIFFERS", "RETRY-BINDING-DIFFERS")], None,
     note="identical execution; a different locked prediction fingerprint (rationale only) and its binding")
case("R1-02b", O, [R("a1", 1, "R-01-pred")], ORIG_F, [refused("a1", 1, "RETRY-BASELINE-DIFFERS")], None,
     note="constructed: report claims the original binding but a different prediction fingerprint")
case("R1-03", O, [R("a1", 1, "RB-S")], ORIG_F, [refused("a1", 1, "RETRY-BINDING-DIFFERS")], None, note="identical execution; a different binding, same baseline")
case("R1-04", O, [R("a1", 1, "RM-S")], ORIG_F, [refused("a1", 1, "RETRY-BINDING-DIFFERS", "RETRY-MAPPING-DIFFERS")], None,
     note="identical execution; applicability and p.demo mapped to each other's declaration")
case("R1-04b", O, [R("a1", 1, "R-01-map")], ORIG_F, [refused("a1", 1, "RETRY-MAPPING-DIFFERS")], None,
     note="constructed: report claims the original binding; its p.demo items name another declaration")
case("R1-05", O, [R("a1", 1, "R-01-rev")], ORIG_F, [refused("a1", 1, "RETRY-BASELINE-DIFFERS", "RETRY-MAPPING-DIFFERS", "RETRY-TRACK-DIFFERS")], None,
     note="constructed revised-track report: track revised, baseline plus a revision, one item from the revision")
case("R1-05b", O, [R("a1", 1, "R-01-track")], ORIG_F, [refused("a1", 1, "RETRY-TRACK-DIFFERS")], None, note="constructed: only the track relabelled")
case("R1-06", O, [R("a1", 1, "R-01-policy")], ORIG_F, [refused("a1", 1, "RETRY-POLICY-DIFFERS")], None, note="constructed: policy /2")
case("R1-07", O, [R("a1", 1, "RP")], ORIG_F, [refused("a1", 1, "RETRY-INPUTS-DIFFER")], None, note="changed program bytes")
case("R1-08", O, [R("a1", 1, "RC")], ORIG_F, [refused("a1", 1, "RETRY-INPUTS-DIFFER")], None, note="changed case input")
case("R1-09", O, [R("a1", 1, "RK")], ORIG_F, [refused("a1", 1, "RETRY-INPUTS-DIFFER")], None, note="changed configuration")
case("R1-10", O, [R("a1", 1, "RE")], ORIG_F, [refused("a1", 1, "RETRY-INPUTS-DIFFER")], None, note="changed engine identity; every item matched")
case("R1-11", O, [R("a1", 1, "RE", execution={"executionOf": "R-03"})], ORIG_F, [refused("a1", 1, "ATTEMPT-REPORT-CONTRADICTS", "RETRY-INPUTS-DIFFER")], None,
     note="attempt declares the original execution fingerprint; its report is of another execution")
case("R1-11b", O, [R("a1", 1, "R-03", actualResults={"actualResultsOf": "R-01"})], ORIG_F, [refused("a1", 1, "ATTEMPT-REPORT-CONTRADICTS")], None,
     note="attempt declares AR-S's actual results; its report is of AR-F")
CASES["R1-11c"] = {"note": "the original's declared execution contradicts its report", "baseline": "P-01",
                   "original": dict(O, execution={"executionOf": "R-02"}), "retries": [R("a1", 1, "R-01")], "expect": {"raises": "ORIGINAL-INVALID"}}
case("R1-12", O, [R("a1", 1, "R-01-nobinding")], ORIG_F, [refused("a1", 1, "RETRY-REPORT-INVALID")], None, note="report without its binding identity")
OX = {"attemptId": "a0", "sequence": 0, "report": "RX-F"}
case("R1-13", OX, [R("a1", 1, "R-01")], ORIG_F, [refused("a1", 1, "RETRY-BASELINE-DIFFERS", "RETRY-BINDING-DIFFERS")], None, baseline="P-01x",
     note="re-review 1 counterexample: a different prediction would improve the retry score (8/8)")
case("R1-14", O, [R("a1", 1, "RX-S")], ORIG_F, [refused("a1", 1, "RETRY-BASELINE-DIFFERS", "RETRY-BINDING-DIFFERS")], None,
     note="a different prediction that would worsen the retry score (7/8)")
case("R1-15", {"attemptId": "a0", "sequence": 0, "report": "RID10"}, [R("a1", 1, "R-01")], ORIG_F, [], FULL_A1,
     note="unchanged baseline; genuine external failure (ID-10, LIMIT-TOTAL-TIME); valid successful retry")

# Re-review 1's exact construction (P-01x/B-01x = the reviewer's p and b), as permanent regressions.
REV_VIEW = lambda adm, sup: view([(EST, "match", "orig", False), (MIS[:1], "mismatch", sup, True), (MIS[1:], "match", sup, True)], adm, [sup])
OR = {"attemptId": "orig", "sequence": 0, "report": "RX-F"}
case("REV-1", OR, [R("next", 1, "RX-S", retryOf="orig")], ORIG_F, [], REV_VIEW(["next"], "next"), baseline="P-01x",
     note="reviewer: retry with the locked prediction baseline: 7/8")
case("REV-2", OR, [R("next", 1, "R-01", retryOf="orig")], ORIG_F, [refused("next", 1, "RETRY-BASELINE-DIFFERS", "RETRY-BINDING-DIFFERS")], None,
     baseline="P-01x", note="reviewer: retry compared with different predictions: was 8/8, now refused")
case("REV-3", OR, [R("retry-1", 1, "RX-F", retryOf="orig"), R("retry-2", 2, "RX-S", retryOf="orig")], ORIG_F, [],
     REV_VIEW(["retry-1", "retry-2"], "retry-2"), baseline="P-01x", note="reviewer: retry-1 failed again, retry-2 supplied every recovered item")
case("REV-4", OR, [R("next", 1, "RX-S", retryOf="orig"), R("next2", 2, "R-01", retryOf="orig")], ORIG_F,
     [refused("next2", 2, "RETRY-BASELINE-DIFFERS", "RETRY-BINDING-DIFFERS")], REV_VIEW(["next"], "next"), baseline="P-01x",
     note="both reviewer comparisons in one history: the different-prediction one cannot improve the view")
case("REV-4r", OR, [R("next2", 1, "R-01", retryOf="orig"), R("next", 2, "RX-S", retryOf="orig")], ORIG_F,
     [refused("next2", 1, "RETRY-BASELINE-DIFFERS", "RETRY-BINDING-DIFFERS")], REV_VIEW(["next"], "next"), baseline="P-01x",
     note="as REV-4 with the different-prediction comparison first")

# R2: attempt model and per-item provenance.
case("R2-01", O, [R("a1", 1, "R-01")], ORIG_F, [], FULL_A1, note="one failed original, one successful retry")
case("R2-02", O, [R("a1", 1, "R-03"), R("a2", 2, "R-01")], ORIG_F, [],
     view([(EST, "match", "a0", False), (MIS, "match", "a2", True)], ["a1", "a2"], ["a2"]), note="failed retry, then a successful retry")
O2 = {"attemptId": "a0", "sequence": 0, "report": "RF2"}
ORIG_F2 = meas({"not-evaluated": 8}, 8)
case("R2-03", O2, [R("a1", 1, "R-03"), R("a2", 2, "RFe")], ORIG_F2, [],
     view([(EST, "match", "a1", True), (MIS, "match", "a2", True)], ["a1", "a2"], ["a1", "a2"]), note="two retries recover different items")
case("R2-04", O2, [R("a1", 1, "RFe"), R("a2", 2, "RFe")], ORIG_F2, [],
     view([(EST, "not-evaluated", "a0", False), (MIS, "match", "a1", True)], ["a1", "a2"], ["a1"]), note="a partial retry, then another partial retry")
C5 = {"key": "missing/f.demo", "credited": "a1", "attempt": "a2", "creditedPrimary": "match", "observedPrimary": "mismatch"}
case("R2-05", O, [R("a1", 1, "R-01"), R("a2", 2, "RSx")], ORIG_F, [],
     view([(EST, "match", "a0", False), (MIS, "match", "a1", True)], ["a1", "a2"], ["a1"], conflicts=[C5]),
     note="a later retry disagrees with an already recovered result")
C5r = {"key": "missing/f.demo", "credited": "a1", "attempt": "a2", "creditedPrimary": "mismatch", "observedPrimary": "match"}
case("R2-05r", O, [R("a1", 1, "RSx"), R("a2", 2, "R-01")], ORIG_F, [],
     view([(EST, "match", "a0", False), (["missing/applicability"], "match", "a1", True), (["missing/f.demo"], "mismatch", "a1", True),
           (["missing/p.demo", "missing/q.demo"], "match", "a1", True)], ["a1", "a2"], ["a1"], conflicts=[C5r]),
     note="the first recovery is unfavourable; a later favourable result cannot replace it")
case("R2-06", O, [R("a1", 1, "RSy")], ORIG_F, [],
     view([(EST, "match", "a0", False), (MIS, "match", "a1", True)], ["a1"], ["a1"],
          inconsistent=[{"key": "established/f.demo", "attempt": "a1", "original": "match", "observed": "mismatch"}]),
     note="a retry disagrees with an originally evaluated result")
case("R2-07", O, [R("a1", 1, "R-03"), R("a2", 2, "R-01", retryOf="a1")], ORIG_F, [refused("a2", 2, "RETRY-LINK-INVALID")],
     view([(EST, "match", "a0", False), (MIS, "not-evaluated", "a0", False)], ["a1"], []), note="retryOf names a retry, not the original")
case("R2-08", O, [R("a1", 1, "R-01", retryOf=None)], ORIG_F, [refused("a1", 1, "RETRY-LINK-MISSING")], None, note="no retryOf")
case("R2-09", O, [R("a1", 1, "R-01", retryOf="a9")], ORIG_F, [refused("a1", 1, "RETRY-ORIGINAL-UNKNOWN")], None, note="retryOf names no known attempt")
case("R2-10", O, [R("a1", 1, "R-01"), R("a1", 1, "R-01")], ORIG_F, [refused("a1", 1, "ATTEMPT-ID-DUPLICATE"), refused("a1", 1, "ATTEMPT-ID-DUPLICATE")], None,
     note="the same attempt record twice")
case("R2-11", O, [R("a1", 1, "R-03"), R("a1", 2, "R-01")], ORIG_F, [refused("a1", 1, "ATTEMPT-ID-CONFLICT"), refused("a1", 2, "ATTEMPT-ID-CONFLICT")], None,
     note="two different attempts with the same ID")
case("R2-11b", O, [R("a0", 1, "R-01", retryOf="a0")], ORIG_F, [refused("a0", 1, "ATTEMPT-ID-CONFLICT", "RETRY-SELF-REFERENCE")], None,
     note="a retry reusing the original's ID")
case("R2-12", O, [R("a1", 1, "R-01", retryOf="a1")], ORIG_F, [refused("a1", 1, "RETRY-SELF-REFERENCE")], None, note="an attempt referencing itself")
case("R2-13", O, [R("a1", 1, "R-01", retryOf="a2"), R("a2", 2, "R-01", retryOf="a1")], ORIG_F,
     [refused("a1", 1, "RETRY-LINK-INVALID"), refused("a2", 2, "RETRY-LINK-INVALID")], None, note="a cycle between two retries")
case("R2-14", O, [R("a1", 1, "R-02")], ORIG_F,
     [refused("a1", 1, "RETRY-BASELINE-DIFFERS", "RETRY-BINDING-DIFFERS", "RETRY-INPUTS-DIFFER", "RETRY-REPORT-INVALID")], None,
     note="retry of another evaluation (EX-02) submitted against this original")
case("R2-15", O, [R("a2", 2, "RSx"), R("a1", 1, "R-01")], ORIG_F, [],
     view([(EST, "match", "a0", False), (MIS, "match", "a1", True)], ["a1", "a2"], ["a1"], conflicts=[C5]),
     note="R2-05 with the retries given in the other input order")
case("R2-16", O, [R("a1", 1, "RR-S"), R("a2", 2, "R-01")], ORIG_F, [refused("a1", 1, "RETRY-BASELINE-DIFFERS", "RETRY-BINDING-DIFFERS")],
     view([(EST, "match", "a0", False), (MIS, "match", "a2", True)], ["a2"], ["a2"]), note="a refused retry, then a valid retry")
case("R2-17", O, [R("a1", 1, "R-03"), R("a2", 2, "RID10")], ORIG_F, [],
     view([(EST, "match", "a0", False), (MIS, "not-evaluated", "a0", False)], ["a1", "a2"], []), note="every retry fails")
case("R2-18", {"attemptId": "a0", "sequence": 0, "report": "R-01"}, [R("a1", 1, "R-01")], meas({"match": 8}, 8),
     [refused("a1", 1, "RETRY-NOT-PERMITTED")], None, note="the original has no externally unevaluated item")
case("R2-19", O, [R("a1", 1, "R-01", score="8/8")], ORIG_F, [refused("a1", 1, "ATTEMPT-RECORD-INVALID")], None,
     note="an attempt record with an unknown member")
case("R2-20", O, [R("a1", 1, "R-03"), R("a2", 1, "R-01")], ORIG_F,
     [refused("a1", 1, "ATTEMPT-SEQUENCE-DUPLICATE"), refused("a2", 1, "ATTEMPT-SEQUENCE-DUPLICATE")], None, note="two attempts with the same sequence")
case("R2-21", O, [R("a1", 0, "R-01")], ORIG_F, [refused("a1", 0, "ATTEMPT-SEQUENCE-INVALID")], None, note="a retry not after the original")
case("R2-22", O, [R("a1", 1, None, execution={"executionOf": "R-01"}, actualResults={"actualResultsOf": "R-01"})], ORIG_F,
     [refused("a1", 1, "ATTEMPT-REPORT-MISSING")], None, note="an attempt without a report")

# The worked example (expectations.md §4).
OW = {"attemptId": "w0", "sequence": 0, "report": "RW0"}
case("W", OW, [R("w1", 1, "RW1", retryOf="w0"), R("w2", 2, "RW2", retryOf="w0"), R("w3", 3, "RW3", retryOf="w0"), R("w4", 4, "RW4", retryOf="w0")],
     meas({"match": 3, "mismatch": 1, "not-evaluated": 8}, 12), [refused("w4", 4, "RETRY-BASELINE-DIFFERS", "RETRY-BINDING-DIFFERS")],
     view([(["visit-1/applicability", "visit-1/p.demo", "visit-1/q.demo"], "match", "w0", False), (["visit-1/f.demo"], "mismatch", "w0", False),
           (VW[2], "match", "w1", True),
           (["visit-3/applicability", "visit-3/f.demo", "visit-3/q.demo"], "match", "w2", True), (["visit-3/p.demo"], "mismatch", "w2", True)],
          ["w1", "w2", "w3"], ["w1", "w2"],
          conflicts=[{"key": "visit-2/f.demo", "credited": "w1", "attempt": "w3", "creditedPrimary": "match", "observedPrimary": "mismatch"}]),
     baseline="P-W", note="worked example: three visits, one original, four later attempts")

# ---------------------------------------------------------------- checks and faults
CASE_IDS = list(CASES)
PROPERTIES = ["P-ORDER", "P-LABEL", "P-PROV", "P-RECON", "P-ORIG", "P-RETAIN", "P-DET"]
CHECKS = ["REV-INPUTS", "RPT", "W-ENGINE"] + CASE_IDS + PROPERTIES
WITH_REFUSED = [k for k, v in CASES.items() if v["expect"].get("refused")]
VIEWS_RECOVERED = [k for k, v in CASES.items() if v["expect"].get("retry") and any(i["recovered"] for i in v["expect"]["retry"]["items"].values())]
FAULTS = {
    "F01": ["R1-02", "R1-02b", "R1-03", "R1-04", "R1-04b", "R1-05", "R1-05b", "R1-06", "R1-13", "R1-14", "REV-2", "REV-4", "REV-4r", "R2-14", "R2-16", "W"],
    "F02": ["R1-02", "R1-02b", "R1-05", "R1-13", "R1-14", "REV-2", "REV-4", "REV-4r", "R2-14", "R2-16", "W"],
    "F03": ["R1-02", "R1-03", "R1-04", "R1-13", "R1-14", "REV-2", "REV-4", "REV-4r", "R2-14", "R2-16", "W"],
    "F04": ["R1-04", "R1-04b", "R1-05"],
    "F05": ["R1-05", "R1-05b"],
    "F06": ["R1-11", "R1-11b"],
    "F07": ["R2-07", "R2-08", "R2-09", "R2-11b", "R2-12", "R2-13"],
    "F08": ["R2-10", "R2-11", "R2-11b"],
    "F09": ["REV-3", "R2-02", "R2-03", "W", "P-PROV"],
    "F10": ["R2-03", "R2-04", "R2-05", "R2-05r", "R2-15", "W", "P-PROV"],
    "F11": ["R2-05r", "P-PROV"],
    "F12": ["R2-06", "P-PROV", "P-RECON"],
    "F13": WITH_REFUSED + ["P-PROV"],
    "F14": ["R2-15", "P-ORDER", "P-PROV"],
    "F15": ["R2-05", "R2-05r", "R2-06", "R2-15", "W"],
    "F16": VIEWS_RECOVERED + ["P-ORIG"],
    "F17": VIEWS_RECOVERED + ["P-RECON"],
    "F18": ["P-PROV"],
}
FAULT_TEXT = {
    "F01": "Admission compares the execution fingerprint only (policy, track, binding, baseline and mapping checks off)",
    "F02": "Prediction-baseline identity ignored", "F03": "Binding identity ignored", "F04": "Target-mapping identity ignored",
    "F05": "A revised-track report accepted as an original-baseline retry",
    "F06": "The attempt's declared execution fingerprint trusted despite its report (no contradiction check; INPUTS-DIFFER on the declared value)",
    "F07": "retryOf ignored", "F08": "Duplicate attempt IDs accepted", "F09": "Every recovered item attributed to the first admitted retry",
    "F10": "Every recovered item attributed to the latest admitted retry",
    "F11": "A later favourable (match) result replaces the first eligible recovered result",
    "F12": "A retry overwrites an originally evaluated item it disagrees with (first such retry; not flagged as recovered)",
    "F13": "Refused retries are fill candidates as well (the admitted list itself is unchanged)",
    "F14": "Admitted retries processed in input order instead of sequence order",
    "F15": "Conflicting and inconsistent observations dropped", "F16": "The original measure replaced by the retry view's measure",
    "F17": "Each recovered item counted twice in the retry view's counts", "F18": "Recovered items carry the original's report fingerprint",
}
for f, fl in FAULTS.items():
    assert all(c in CHECKS for c in fl), (f, [c for c in fl if c not in CHECKS])
EXPECTED = {
    "about": "AV-A4 Repair 2 expectations; hand-derived; written before the repaired accounting existed. See expectations.md.",
    "reports": REPORTS, "reportStatuses": REPORT_STATUSES, "cases": CASES, "checks": CHECKS,
    "faults": {f: {"mutation": FAULT_TEXT[f], "failing": [c for c in CHECKS if c in FAULTS[f]]} for f in FAULTS},
    "propertyCases": {
        "P-ORDER": [k for k, v in CASES.items() if len(v["retries"]) >= 2],
    },
}

if __name__ == "__main__":
    text = json.dumps(EXPECTED, indent=1, ensure_ascii=False) + "\n"
    path = os.path.join(HERE, "expected.json")
    if "--check" in sys.argv:
        same = os.path.exists(path) and open(path, encoding="utf-8").read() == text
        print(f"expected.json equal to this table: {same}")
        sys.exit(0 if same else 1)
    open(path, "w", encoding="utf-8").write(text)
    print(f"wrote expected.json: {len(CASES)} cases, {len(CHECKS)} checks, {len(FAULTS)} faults")
