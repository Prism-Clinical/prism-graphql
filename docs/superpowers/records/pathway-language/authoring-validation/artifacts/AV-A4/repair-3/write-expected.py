#!/usr/bin/env python3
"""AV-A4 Repair 3: the HAND-TYPED expected results of every named case, written to expected.json.

Committed with the expectations, BEFORE account3.py exists. Nothing here is computed by the accounting under test.
The helpers below only expand a hand-typed shorthand (which keys were recovered, from which attempt, with which
primary) into the full projection of expectations.md §3; counts are the tally of the typed primaries.
  python3 write-expected.py            writes expected.json
  python3 write-expected.py --check    exit 1 if expected.json differs
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
T4 = ["applicability", "f.demo", "p.demo", "q.demo"]
E = [f"established/{t}" for t in T4]
M = [f"missing/{t}" for t in T4]
WK = [f"visit-{v}/{t}" for v in (1, 2, 3) for t in T4]
D = "ATTEMPT-ID-DUPLICATE"
C = "ATTEMPT-ID-CONFLICT"
CF = "EVALUATED-RESULT-CONFLICT"
IN = "ORIGINAL-RESULT-INCONSISTENT"


def tally(primaries):
    out = {}
    for p in primaries:
        out[p] = out.get(p, 0) + 1
    return dict(sorted(out.items()))


def original(orig_items):
    """orig_items: {key: primary}. Status, numerator and score typed by rule of AV-A4 §R5 measure record."""
    prims = list(orig_items.values())
    ne = prims.count("not-evaluated")
    status = "complete" if ne == 0 else "not-evaluated" if ne == len(prims) else "partial"
    num = prims.count("match")
    return {"status": status, "numerator": num, "score": f"{num}/{len(prims)}" if status == "complete" else None, "counts": tally(prims)}


def case(orig_items, orig_id, refused=(), view=None):
    """view: None, or dict(admitted, recovered={key: (primary, supplier)}, attempts=[[id, supplied, eligible]],
    conflicts=[[key, credited, attempt, diffs]], inconsistent=[[key, attempt, diffs]], status, score, diag)."""
    out = {"outcome": "ASSESSED", "original": original(orig_items), "refused": [list(r) for r in refused], "retry": None}
    if view is None:
        return out
    items = {}
    for k, p in orig_items.items():
        if k in view["recovered"]:
            prim, sup = view["recovered"][k]
            items[k] = [prim, sup, True]
        else:
            items[k] = [p, orig_id, False]
    contributing = [a for a in view["admitted"] if any(s == a for _, s in view["recovered"].values())]
    withheld = (["EVALUATED-RESULT-CONFLICT"] if view.get("conflicts") else []) + (["ORIGINAL-RESULT-INCONSISTENT"] if view.get("inconsistent") else [])
    prims = [v[0] for v in items.values()]
    out["retry"] = {"admitted": view["admitted"], "contributing": contributing, "attempts": view["attempts"],
                    "items": dict(sorted(items.items())), "conflicts": view.get("conflicts", []), "inconsistent": view.get("inconsistent", []),
                    "measure": {"status": view["status"], "numerator": prims.count("match"), "counts": tally(prims),
                                "diagnosticScore": view["diag"], "score": view["score"], "withheld": withheld, "claimed": not withheld}}
    return out


def invalid(outcome):
    return {"outcome": outcome, "original": None, "refused": [], "retry": None}


R03 = {**{k: "match" for k in E}, **{k: "not-evaluated" for k in M}}
RF2 = {k: "not-evaluated" for k in E + M}
REC_M = lambda sup, f="match": {"missing/applicability": ("match", sup), "missing/f.demo": (f, sup), "missing/p.demo": ("match", sup), "missing/q.demo": ("match", sup)}
REC_E = lambda sup, f="match": {"established/applicability": ("match", sup), "established/f.demo": (f, sup), "established/p.demo": ("match", sup), "established/q.demo": ("match", sup)}
FULL8 = dict(status="complete", score="8/8", diag="8/8")
PART4 = dict(status="partial", score=None, diag=None)
DIF_CAUSES = ["#status", "/status/causes"]

CASES = {}
# ---- R3
CASES["R3-01"] = case(R03, "a0", view=dict(admitted=["a1"], recovered={}, attempts=[["a1", 0, 0]], **PART4))
CASES["R3-02"] = case(R03, "a0", view=dict(admitted=["a1"], recovered={}, attempts=[["a1", 0, 0]], **PART4))
CASES["R3-03"] = case(R03, "a0", view=dict(admitted=["a1", "a2"], recovered=REC_M("a2"), attempts=[["a1", 0, 0], ["a2", 4, 8]], **FULL8))
CASES["R3-04"] = case(R03, "a0", view=dict(admitted=["a1", "final"], recovered=REC_M("final"), attempts=[["a1", 0, 0], ["final", 4, 8]], **FULL8))
CASES["R3-05"] = case(R03, "a0", view=dict(admitted=["a1", "final"], recovered=REC_M("final"), attempts=[["a1", 0, 0], ["final", 4, 8]], **FULL8))
CASES["R3-06"] = case(R03, "a0", view=dict(admitted=["a1", "a2", "a3", "a4"], recovered=REC_M("a4"),
                                          attempts=[["a1", 0, 0], ["a2", 0, 0], ["a3", 0, 4], ["a4", 4, 8]], **FULL8))
CASES["R3-07"] = case(R03, "a0", view=dict(admitted=["a1", "a2", "a3", "a4"], recovered=REC_M("a4", "mismatch"),
                                          attempts=[["a1", 0, 0], ["a2", 0, 0], ["a3", 0, 4], ["a4", 4, 8]], status="complete", score="7/8", diag="7/8"))
CASES["R3-08"] = case(RF2, "a0", view=dict(admitted=["a1", "a2", "a3"], recovered={**REC_E("a2"), **REC_M("a3")},
                                          attempts=[["a1", 0, 0], ["a2", 4, 4], ["a3", 4, 4]], **FULL8))
CASES["R3-09"] = case(R03, "a0", view=dict(admitted=["a1"], recovered={}, attempts=[["a1", 0, 0]], **PART4))
CASES["R3-10"] = case({"unfinished-rule-normal/case:compile": "not-evaluated"}, "a0",
                      view=dict(admitted=["a1"], recovered={"unfinished-rule-normal/case:compile": ("match", "a1")}, attempts=[["a1", 1, 1]],
                                status="complete", score="1/1", diag="1/1"))
CASES["R3-11"] = case({"unfinished-rule-normal/f.demo": "not-evaluated"}, "a0",
                      view=dict(admitted=["a1"], recovered={}, attempts=[["a1", 0, 0]], status="not-evaluated", score=None, diag=None))
CASES["R3-12"] = case(R03, "a0", view=dict(admitted=["a1", "a2"], recovered=REC_M("a1"), attempts=[["a1", 4, 8], ["a2", 0, 4]], **FULL8))
CASES["R3-13"] = case(R03, "a0", view=dict(admitted=["a1", "a2", "a3"], recovered=REC_M("a1"), attempts=[["a1", 4, 8], ["a2", 0, 0], ["a3", 0, 8]], **FULL8))
CASES["R3-14"] = case(R03, "a0", view=dict(admitted=["a1", "a2", "a3"], recovered=REC_M("a1"), attempts=[["a1", 4, 8], ["a2", 0, 0], ["a3", 0, 8]],
                                          conflicts=[["missing/f.demo", "a1", "a3", DIF_CAUSES]], status="complete", score=None, diag="8/8"))
CASES["R3-15"] = case(R03, "a0", view=dict(admitted=["a1", "a2"], recovered=REC_M("a2"), attempts=[["a1", 0, 4], ["a2", 4, 8]], **FULL8))
# ---- R4
CASES["R4-01"] = case(R03, "a0", view=dict(admitted=["a1", "a2"], recovered=REC_M("a1"), attempts=[["a1", 4, 8], ["a2", 0, 8]],
                                          conflicts=[["missing/f.demo", "a1", "a2", DIF_CAUSES]], status="complete", score=None, diag="8/8"))
CASES["R4-02"] = case(R03, "a0", view=dict(admitted=["a1"], recovered=REC_M("a1"), attempts=[["a1", 4, 8]],
                                          inconsistent=[["established/f.demo", "a1", ["#status", "/status/value"]]], status="complete", score=None, diag="8/8"))
CASES["R4-03"] = case(R03, "a0", view=dict(admitted=["a1", "a2"], recovered=REC_M("a1"), attempts=[["a1", 4, 8], ["a2", 0, 8]], **FULL8))
CASES["R4-04"] = case(R03, "a0", view=dict(admitted=["a1", "a2"], recovered=REC_M("a2"), attempts=[["a1", 0, 4], ["a2", 4, 8]], **FULL8))
CASES["R4-05"] = case(R03, "a0", view=dict(admitted=["a1", "a2"], recovered=REC_M("a2", "mismatch"), attempts=[["a1", 0, 4], ["a2", 4, 8]],
                                          status="complete", score="7/8", diag="7/8"))
CASES["R4-06"] = case(R03, "a0", view=dict(admitted=["a1", "a2"], recovered=REC_M("a1", "mismatch"), attempts=[["a1", 4, 8], ["a2", 0, 8]],
                                          conflicts=[["missing/f.demo", "a1", "a2", ["/status/causes"]]], status="complete", score=None, diag="7/8"))
Y0 = {**{f"c1/{t}": "match" for t in "fqr"}, **{f"c2/{t}": "not-evaluated" for t in "fqr"}}
YREC = {f"c2/{t}": ("match", "y1") for t in "fqr"}
CASES["R4-07"] = case(Y0, "y0", view=dict(admitted=["y1", "y2"], recovered=YREC, attempts=[["y1", 3, 6], ["y2", 0, 6]],
                                         conflicts=[["c2/f", "y1", "y2", ["/urgency"]]], status="complete", score=None, diag="6/6"))
CASES["R4-08"] = case(Y0, "y0", view=dict(admitted=["y1", "y2"], recovered=YREC, attempts=[["y1", 3, 6], ["y2", 0, 6]],
                                         conflicts=[["c2/r", "y1", "y2", ["/disposition/reason"]]], status="complete", score=None, diag="6/6"))
CASES["R4-NORM"] = case(Y0, "y0", view=dict(admitted=["y1", "y2"], recovered=YREC, attempts=[["y1", 3, 6], ["y2", 0, 6]],
                                           status="complete", score="6/6", diag="6/6"))
CASES["R4-09"] = case(R03, "a0", view=dict(admitted=["a1", "a2", "a3"], recovered=REC_M("a1"), attempts=[["a1", 4, 8], ["a2", 0, 8], ["a3", 0, 8]],
                                          conflicts=[["missing/f.demo", "a1", "a2", DIF_CAUSES]], status="complete", score=None, diag="8/8"))
CASES["R4-10"] = case(R03, "a0", view=dict(admitted=["a1", "a2"], recovered=REC_M("a1"), attempts=[["a1", 4, 8], ["a2", 0, 8]],
                                          conflicts=[["missing/f.demo", "a1", "a2", DIF_CAUSES], ["missing/p.demo", "a1", "a2", ["#status", "/decision/value"]]],
                                          inconsistent=[["established/f.demo", "a2", ["#status", "/status/value"]]], status="complete", score=None, diag="8/8"))
CASES["R4-11"] = case(R03, "a0", refused=[["a2", 2, ["RETRY-BINDING-DIFFERS"]]],
                      view=dict(admitted=["a1"], recovered=REC_M("a1"), attempts=[["a1", 4, 8]], **FULL8))
CASES["R4-12"] = case(R03, "a0", view=dict(admitted=["a1", "a2", "a3"], recovered=REC_M("a1"), attempts=[["a1", 4, 8], ["a2", 0, 4], ["a3", 0, 8]], **FULL8))
CASES["R4-13"] = CASES["R4-01"]
CASES["R4-13b"] = case(R03, "a0", view=dict(admitted=["a1", "a2"], recovered=REC_M("a1", "mismatch"), attempts=[["a1", 4, 8], ["a2", 0, 8]],
                                           conflicts=[["missing/f.demo", "a1", "a2", DIF_CAUSES]], status="complete", score=None, diag="7/8"))
CASES["R4-14"] = case(RF2, "a0", view=dict(admitted=["a1", "a2"], recovered=REC_E("a1"), attempts=[["a1", 4, 4], ["a2", 0, 4]],
                                          conflicts=[["established/f.demo", "a1", "a2", ["#status", "/status/value"]]], status="partial", score=None, diag=None))
W0 = {k: ("mismatch" if k == "visit-1/f.demo" else "match") if k.startswith("visit-1/") else "not-evaluated" for k in WK}
WREC = {**{f"visit-2/{t}": ("match", "w1") for t in T4}, **{f"visit-3/{t}": ("mismatch" if t == "p.demo" else "match", "w2") for t in T4}}
CASES["R4-15"] = case(W0, "w0", refused=[["w4", 4, ["RETRY-BASELINE-DIFFERS", "RETRY-BINDING-DIFFERS"]]],
                      view=dict(admitted=["w1", "w2", "w3"], recovered=WREC, attempts=[["w1", 4, 8], ["w2", 4, 8], ["w3", 0, 12]],
                                conflicts=[["visit-2/f.demo", "w1", "w3", DIF_CAUSES]], status="complete", score=None, diag="10/12"))
# ---- R5
for c in ("R5-01", "R5-02", "R5-03", "R5-04", "R5-05", "R5-25", "R5-26"):
    CASES[c] = invalid("ORIGINAL-INVALID")
for c in ("R5-27", "R5-28", "R5-29"):
    CASES[c] = invalid("ACCOUNTING-INPUT-INVALID")
OKV = dict(admitted=["a2"], recovered=REC_M("a2"), attempts=[["a2", 4, 8]], **FULL8)
R5_REFUSED = {"R5-06": ["ATTEMPT-RECORD-INVALID", "RETRY-REPORT-INVALID"], "R5-07": ["ATTEMPT-RECORD-INVALID"], "R5-08": ["ATTEMPT-RECORD-INVALID"],
              "R5-09": ["RETRY-REPORT-INVALID"], "R5-10": ["ATTEMPT-REPORT-MISSING"], "R5-11": ["RETRY-REPORT-INVALID"],
              "R5-12": ["RETRY-REPORT-INVALID"], "R5-13": ["RETRY-REPORT-INVALID"], "R5-14": ["RETRY-REPORT-INVALID"],
              "R5-15": ["RETRY-REPORT-INVALID"], "R5-16": ["RETRY-REPORT-INVALID"], "R5-17": ["RETRY-REPORT-INVALID"],
              "R5-18": ["ATTEMPT-SEQUENCE-INVALID"], "R5-19": ["ATTEMPT-RECORD-INVALID"], "R5-20": ["RETRY-REPORT-INVALID"],
              "R5-21": ["ATTEMPT-RECORD-INVALID", "RETRY-REPORT-INVALID"], "R5-22": ["ATTEMPT-RECORD-INVALID"],
              "R5-31": ["RETRY-REPORT-INVALID"], "R5-32": ["RETRY-REPORT-INVALID"]}
SEQ1 = {"R5-18": True}
for c, rs in R5_REFUSED.items():
    aid = "   " if c == "R5-19" else "a1"
    CASES[c] = case(R03, "a0", refused=[[aid, True if c in SEQ1 else 1, rs]], view=OKV)
CASES["R5-23"] = case(R03, "a0", refused=[["a1", 1, ["RETRY-REPORT-INVALID"]]])
CASES["R5-24"] = case(R03, "a0", refused=[["a1", 1, ["ATTEMPT-RECORD-INVALID", "RETRY-REPORT-INVALID"]]])
CASES["R5-30"] = case(R03, "a0", refused=[[None, None, ["ATTEMPT-RECORD-INVALID"]]], view=OKV)
# ---- R6
CASES["R6-01"] = CASES["R6-02"] = CASES["R6-03"] = CASES["R6-04"] = case(R03, "a0", refused=[["a1", 1, [D]], ["a1", 1, [D]]])
CASES["R6-05"] = case(R03, "a0", refused=[["a1", 1, [D]]] * 3)
CASES["R6-06"] = case(R03, "a0", refused=[["a1", 1, [C]], ["a1", 2, [C]]])
CASES["R6-07"] = case(R03, "a0", refused=[["a1", 1, [C]], ["a1", 1, [C]]])
CASES["R6-08"] = case(R03, "a0", refused=[["a1", 1, ["ATTEMPT-SEQUENCE-DUPLICATE"]], ["a2", 1, ["ATTEMPT-SEQUENCE-DUPLICATE"]]])
CASES["R6-09"] = case(R03, "a0", refused=[["a0", 1, [C, "RETRY-SELF-REFERENCE"]]])
CASES["R6-10"] = case(R03, "a0", refused=[["a1", 1, [D]], ["a1", 1, [D]]])
CASES["R6-11"] = case(R03, "a0", refused=[["a1", 1, [D]], ["a1", 1, [D]]], view=OKV)
CASES["R6-12"] = case(R03, "a0", refused=[["a1", 1, [C]], ["a1", 1, [C]]], view=OKV)
# ---- audit additions
D1 = {**R03, "missing/case:execution": "not-evaluated"}
CASES["D1-01"] = case(D1, "a0", view=dict(admitted=["a1"], recovered={**REC_M("a1"), "missing/case:execution": ("match", "a1")}, attempts=[["a1", 5, 9]],
                                         status="complete", score="9/9", diag="9/9"))
CASES["PRED-01"] = case(R03, "a0", refused=[["a1", 1, ["RETRY-BASELINE-DIFFERS", "RETRY-BINDING-DIFFERS"]]])
Z0 = {"c1/q": "match", "c2/q": "not-evaluated"}
CASES["Z-01"] = case(Z0, "z0", view=dict(admitted=["z1"], recovered={"c2/q": ("match", "z1")}, attempts=[["z1", 1, 2]], status="complete", score="2/2", diag="2/2"))
CASES["Z-02"] = case(Z0, "z0", view=dict(admitted=["z1", "z2"], recovered={"c2/q": ("match", "z1")}, attempts=[["z1", 1, 2], ["z2", 0, 2]],
                                        conflicts=[["c2/q", "z1", "z2", ["#status", "/evidence/value"]]], status="complete", score=None, diag="2/2"))
CASES["K-01"] = case({"a/b.c": "match", "a.b/c": "not-evaluated"}, "k0",
                     view=dict(admitted=["k1"], recovered={"a.b/c": ("mismatch", "k1")}, attempts=[["k1", 1, 2]], status="complete", score="1/2", diag="1/2"))

# ---- Repair 2's 50 cases under Repair 3 (check R2-REG): Repair 2's own expected.json, unchanged, except these
# intentional differences (expectations.md §7). Compared on the reduced projection of §7.
R2_OVERRIDES = {
    "R1-06": {"refused": [["a1", 1, ["RETRY-REPORT-INVALID"]]]},          # policy /2 is unsupported: structural, not a comparison difference
    "R1-11c": "ORIGINAL-INVALID",                                         # a controlled outcome, not an exception
    "R2-05": {"score": None}, "R2-05r": {"score": None}, "R2-06": {"score": None}, "R2-15": {"score": None}, "W": {"score": None},  # J-R2-1
}

NAMED = list(CASES)

# ---- fault campaign: each fault's INTENDED failing checks (expectations.md §8); detection requires every one to fail
FAULTS = {
    "F01": ["R3-01", "R3-03", "R3-04", "R3-05", "MATRIX"], "F02": ["R3-01", "R3-03", "R3-05", "MATRIX"], "F03": ["R3-15", "MATRIX"],
    "F04": ["R3-04", "R3-06", "MATRIX"], "F05": ["R3-10"], "F06": ["R4-13b", "MATRIX"],
    "F07": ["R4-01", "R4-06", "R4-07", "R4-08", "R4-15", "R3-14", "MATRIX", "INV-08"], "F08": ["R4-02", "MATRIX"],
    "F09": ["R4-06", "R4-07", "R4-08", "MATRIX"], "F10": ["R4-06", "R4-07", "R4-08", "MATRIX"], "F11": ["R4-01", "R4-15", "MATRIX"],
    "F12": ["R3-12", "R4-12", "MATRIX"], "F13": ["R5-01", "R5-02"], "F14": ["R5-06", "R5-24", "MALFORMED-RETRY"],
    "F15": ["MALFORMED-RETRY", "MALFORMED-ORIGINAL"], "F16": ["R5-22", "MALFORMED-RETRY", "MALFORMED-ORIGINAL"],
    "F17": ["R5-03", "R5-04", "R5-05", "MALFORMED-ORIGINAL"], "F18": ["R5-11", "R5-16", "MALFORMED-RETRY"],
    "F19": ["R5-07", "R5-08", "NO-EXCEPTION"], "F20": ["R5-09", "NO-EXCEPTION"], "F21": ["R6-01", "R6-05", "R6-EQUIV", "INV-04"],
    "F22": ["R6-06", "R6-07"], "F23": ["R6-08", "MATRIX"], "F24": ["R4-13", "R6-12", "INV-01"], "F25": ["R3-04", "INV-12"],
    "F26": ["R3-04", "INV-11", "MATRIX"], "F27": ["PRED-01", "INV-10", "R2-REG"], "F28": ["R3-04", "INV-14", "MATRIX"], "F29": ["NOMUTATE"],
    "F30": ["R5-01", "MALFORMED-ORIGINAL"], "F31": ["D1-01", "PRIMARY-AUDIT"], "F32": ["K-01", "INV-17"], "F33": ["R6-10"],
}
EXCEPTION_FAULTS = {"F19": "TypeError", "F20": "AttributeError"}  # the only faults whose intended failure is an uncaught exception

CHECKS = (["REAL-VALID", "PRIMARY-AUDIT", "REPORTS3", "AUDIT-IDENTITY"] + NAMED + ["R6-EQUIV", "R2-REG", "MATRIX", "MALFORMED-RETRY", "MALFORMED-ORIGINAL"]
          + [f"INV-{i:02d}" for i in range(1, 19)] + ["NOMUTATE", "NO-EXCEPTION"])

# Reports expected to fail context-free structural validation (check REAL-VALID); every other evidence report must pass.
REAL_INVALID = ["R-01-nobinding", "R-01-policy"]
# Comparator verdicts of the new comparator-made reports (check REPORTS3)
REPORTS3 = {"CFG": "invalid-submission", "ID-10b": "invalid-submission", "ID-01": "invalid-submission", "ID-02a": "failed-execution",
            "ID-03": "incomplete", "ID-04": "invalid-submission", "Hn10-fail": "failed-execution", "Hn11-fail": "failed-execution"}


def document():
    import importlib.util
    s = importlib.util.spec_from_file_location("world", os.path.join(HERE, "world.py"))
    w = importlib.util.module_from_spec(s)
    s.loader.exec_module(w)
    ents = w.matrix()
    cat = w.catalogue()
    return {"about": "AV-A4 Repair 3 hand-typed expectations; see expectations.md. Written before account3.py existed.",
            "checks": CHECKS, "cases": CASES, "r2Overrides": R2_OVERRIDES, "faults": FAULTS, "exceptionFaults": EXCEPTION_FAULTS,
            "realInvalid": REAL_INVALID, "reports3": REPORTS3,
            "counts": {"matrix": len(ents), "matrixByLength": {str(n): sum(1 for e in ents if len(e[2]) == n) for n in range(5)},
                       "faultSubset": len(w.fault_subset(ents)), "catalogue": len(cat)}}


def main(argv):
    text = json.dumps(document(), indent=1, ensure_ascii=False) + "\n"
    path = os.path.join(HERE, "expected.json")
    if "--check" in argv:
        same = os.path.exists(path) and open(path, encoding="utf-8").read() == text
        print("write-expected: expected.json " + ("equal" if same else "DIFFERS"))
        return 0 if same else 1
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)
    print(f"write-expected: wrote {len(CASES)} named cases, {len(FAULTS)} faults")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
