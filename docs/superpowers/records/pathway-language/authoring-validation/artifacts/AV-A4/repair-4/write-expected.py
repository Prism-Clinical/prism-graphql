#!/usr/bin/env python3
"""AV-A4 Repair 4: the HAND-TYPED expected results of every named case, the check list and the fault predictions,
written to expected.json. Committed with the expectations, BEFORE account4.py exists. Nothing here is computed by
the accounting under test; the helpers only expand a typed shorthand into the Repair 3 projection (Repair 3
expectations.md §2.5, unchanged).
  python3 write-expected.py            writes expected.json
  python3 write-expected.py --check    exit 1 if expected.json differs
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ARI, ASI, RRI, CF, IN = "ATTEMPT-RECORD-INVALID", "ATTEMPT-SEQUENCE-INVALID", "RETRY-REPORT-INVALID", "EVALUATED-RESULT-CONFLICT", "ORIGINAL-RESULT-INCONSISTENT"
DUP = "ATTEMPT-ID-DUPLICATE"


def invalid(outcome):
    return {"outcome": outcome, "original": None, "refused": [], "retry": None}


def measure(n, withheld):
    return {"status": "complete", "numerator": n, "counts": {"match": n}, "diagnosticScore": f"{n}/{n}",
            "score": None if withheld else f"{n}/{n}", "withheld": withheld, "claimed": not withheld}


def y_case(admitted=("y1", "y2"), conflicts=(), inconsistent=(), refused=()):
    """World Y: y0 has c1 evaluated (3 match) and c2 engine defect (3 not evaluated); y1 supplies c2."""
    withheld = ([CF] if conflicts else []) + ([IN] if inconsistent else [])
    items = {f"c1/{t}": ["match", "y0", False] for t in "fqr"}
    items.update({f"c2/{t}": ["match", "y1", True] for t in "fqr"})
    return {"outcome": "ASSESSED", "original": {"status": "partial", "numerator": 3, "score": None, "counts": {"match": 3, "not-evaluated": 3}},
            "refused": [list(x) for x in refused],
            "retry": {"admitted": list(admitted), "contributing": ["y1"], "attempts": [[a, 3 if a == "y1" else 0, 6] for a in admitted],
                      "items": dict(sorted(items.items())), "conflicts": [list(x) for x in conflicts], "inconsistent": [list(x) for x in inconsistent],
                      "measure": measure(6, withheld)}}


def r2_case(admitted=("a1",), refused=()):
    """World R2-01: a0 has established evaluated (4 match) and missing engine defect (4 not evaluated); the first
    admitted retry supplies missing."""
    T = ["applicability", "f.demo", "p.demo", "q.demo"]
    sup = admitted[0]
    items = {f"established/{t}": ["match", "a0", False] for t in T}
    items.update({f"missing/{t}": ["match", sup, True] for t in T})
    return {"outcome": "ASSESSED", "original": {"status": "partial", "numerator": 4, "score": None, "counts": {"match": 4, "not-evaluated": 4}},
            "refused": [list(x) for x in refused],
            "retry": {"admitted": list(admitted), "contributing": [sup], "attempts": [[a, 4 if a == sup else 0, 8] for a in admitted],
                      "items": dict(sorted(items.items())), "conflicts": [], "inconsistent": [], "measure": measure(8, [])}}


def no_view(refused):
    c = r2_case()
    c["refused"], c["retry"] = [list(x) for x in refused], None
    return c


U = ["c2/f", "y1", "y2", ["/urgency"]]
CA = ["c2/q", "y1", "y2", ["/evidence/causes"]]
I0 = "/report/cases/0/items/0"
I10 = "/report/cases/1/items/0"
POS, NEG = "positive", "negative"

# id: (projection, control, [diagnostic requirements], note)
#   requirement ["located", P]: some diagnostic pointer of the refused record (or of the invalid original) equals P,
#   lies below P, or lies at most two levels above P (Repair 3 rule); ["exact", P]: some pointer equals P.
CASES = {
    # ---- R7: JSON type-sensitive equality (world Y)
    "R7-01": (y_case(conflicts=[U]), NEG, [], "re-review 3: true vs 1 on c2/f /urgency"),
    "R7-02": (y_case(conflicts=[U]), NEG, [], "re-review 3: false vs 0"),
    "R7-03": (y_case(conflicts=[U]), NEG, [], "re-review 3: [true] vs [1]"),
    "R7-04": (y_case(conflicts=[U]), NEG, [], "re-review 3 control: true vs false"),
    "R7-05": (y_case(conflicts=[U]), NEG, [], '"true" vs true'),
    "R7-06": (y_case(conflicts=[U]), NEG, [], '1 vs "1"'),
    "R7-07": (y_case(conflicts=[U]), NEG, [], 'null vs "routine" (null differs from a present value)'),
    "R7-08": (y_case(), POS, [], "object member order is insignificant"),
    "R7-09": (y_case(conflicts=[U]), NEG, [], "ordinary array order is significant"),
    "R7-10": (y_case(), POS, [], "genuine equality control: true vs true"),
    "R7-11": (y_case(conflicts=[U]), NEG, [], "nested object/array: true vs 1 two levels down"),
    "R7-12": (y_case(), POS, [], "nested equality control"),
    "R7-13": (y_case(), POS, [], "declared multiset: order insignificant"),
    "R7-14": (y_case(conflicts=[CA]), NEG, [], "declared multiset: multiplicity significant"),
    "R7-15": (y_case(conflicts=[CA]), NEG, [], "declared multiset: element type significant ([true] vs [1])"),
    "R7-16": (y_case(), POS, [], "declared multiset: [1, true] vs [true, 1] equal"),
    "R7-17": (y_case(admitted=("y1", "y2", "y3"), conflicts=[U]), NEG, [], "a later agreeing observation (y3 = y1) does not erase the conflict"),
    "R7-18": (y_case(admitted=("y1",), inconsistent=[["c1/f", "y1", ["/urgency"]]]), NEG, [], "type-only difference from an originally evaluated item"),
    "R7-19": (y_case(admitted=("y1",)), POS, [], "original-evaluated control: true vs true"),
    "R7-20": (y_case(admitted=("y1",), refused=[["y2", 2, [RRI]]]), NEG, [["located", "/report/cases/1/items/1/fields/0"]],
              "a matched field whose expected [true] and actual [1] differ only by type is malformed"),
    "R7-21": (y_case(conflicts=[["c2/f", "y1", "y2", ["/status/value"]]]), NEG, [], 'matched field value "True" vs true'),
    # ---- R8: membership, sentinels (world R2-01)
    "R8-01": (invalid("ORIGINAL-INVALID"), NEG, [["exact", I0 + "/scope"]], 're-review 3: scope "<absent>" on both, no retry'),
    "R8-02": (invalid("ORIGINAL-INVALID"), NEG, [["exact", I0 + "/scope"]], 're-review 3: scope "<absent>" on both, with the retry'),
    "R8-03": (invalid("ORIGINAL-INVALID"), NEG, [["exact", I0 + "/from"]], 're-review 3: from "<absent>" on both, no retry'),
    "R8-04": (invalid("ORIGINAL-INVALID"), NEG, [["exact", I0 + "/from"]], 're-review 3: from "<absent>" on both, with the retry'),
    "R8-05": (invalid("ORIGINAL-INVALID"), NEG, [["exact", "/report/cases/1/class"]], 're-review 3: original missing-case class "<absent>"'),
    "R8-06": (r2_case(refused=[["bad", 2, [RRI]]]), NEG, [["exact", I0 + "/scope"]], 'retry scope "<absent>", valid sibling'),
    "R8-07": (r2_case(refused=[["bad", 2, [RRI]]]), NEG, [["exact", I0 + "/from"]], 'retry from "<absent>"'),
    "R8-08": (r2_case(refused=[["bad", 2, [RRI]]]), NEG, [["exact", "/report/cases/1/class"]], 'retry class "<absent>"'),
    "R8-09": (r2_case(refused=[["bad", 2, [RRI]]]), NEG, [["exact", I0 + "/declarationId"]], 'retry declarationId "<absent>"'),
    "R8-10": (invalid("ORIGINAL-INVALID"), NEG, [["exact", I0 + "/declarationId"]], 'original declarationId "<absent>" (observed item)'),
    "R8-11": (invalid("ORIGINAL-INVALID"), NEG, [["exact", I10 + "/declarationId"]], 'original declarationId "<absent>" (unevaluated item; null would be valid)'),
    "R8-12": (r2_case(), POS, [], 'label "<absent>" is free text'),
    "R8-13": (r2_case(), POS, [], 'untested output and reason "<absent>" are free text'),
    "R8-14": (r2_case(), POS, [], 'field values "<absent>" (expected = actual) are legitimate text'),
    "R8-15": (r2_case(), POS, [], 'field reason "<absent>" is free text'),
    "R8-16": (r2_case(refused=[["bad", 2, [RRI]]]), NEG, [["exact", I10 + "/fields/0/reason"]], "field reason member missing (null would be valid)"),
    "R8-17": (r2_case(refused=[["bad", 2, [RRI]]]), NEG, [["exact", "/report/cases/0/untested"]], "case untested member missing"),
    "R8-18": (r2_case(refused=[["bad", 2, [RRI]]]), NEG, [["exact", I10 + "/fields/0/actual"]], "matched field actual missing"),
    "R8-19": (r2_case(refused=[["bad", 2, [RRI]]]), NEG, [["exact", "/report/cases/0/untested/0/fields/0/expected"]], "untested field expected missing (null would be valid)"),
    "R8-20": (r2_case(), POS, [], "empty-string free text"),
    "R8-21": (r2_case(), POS, [], "untested values false, 0 and empty string are present values"),
    "R8-22": (r2_case(), POS, [], "original: class null in the engine-defect case (valid; only unevaluated items)"),
    "R8-23": (r2_case(), POS, [], "original: declarationId null on an unevaluated item (valid)"),
    "R8-24": (invalid("ORIGINAL-INVALID"), NEG, [["exact", I0 + "/declarationId"]], 'two equally invalid declarationId "<absent>" cannot validate one another'),
    "R8-25": (invalid("ACCOUNTING-INPUT-INVALID"), NEG, [["exact", "/baseline/scheme"]], 'baseline scheme "<absent>"'),
    "R8-26": (r2_case(refused=[["bad", 2, [ARI]]]), NEG, [["exact", "/execution/scheme"]], 'declared execution scheme "<absent>"'),
    "R8-27": (r2_case(refused=[["bad", 2, [RRI]]]), NEG, [["exact", "/report/inputs/predictions/0/scheme"]], 'report predictions scheme "<absent>"'),
    "R8-28": (r2_case(refused=[["bad", None, [ARI, ASI]]]), NEG, [["exact", "/sequence"]], "sequence missing"),
    "R8-29": (r2_case(refused=[["bad", None, [ASI]]]), NEG, [["exact", "/sequence"]], "sequence null"),
    "R8-30": (r2_case(refused=[["bad", 2, [ARI]]]), NEG, [["exact", "/retryOf"]], 'retryOf "<absent>"'),
    "R8-31": (r2_case(refused=[["bad", 2, [RRI]]]), NEG, [["located", "/report/cases/0/reasons/0"]], 'case reason code "<absent>"'),
    "R8-32": (r2_case(), POS, [], 'marker-like free text ("!str:x", "None")'),
    "R8-33": (no_view([["a1", 1, [DUP]], ["a1", 1, [DUP]]]), NEG, [], "two occurrences differing only in member order are duplicates"),
    # ---- R9: malformed Unicode (world R2-01; inputs pass through a JSON round trip)
    "R9-01": (r2_case(refused=[["bad", 2, [RRI]]]), NEG, [["located", I0 + "/fields/0/expected"]], "re-review 3: lone high surrogate, valid sibling kept"),
    "R9-02": (r2_case(refused=[["bad", 2, [RRI]]]), NEG, [["located", I10 + "/fields/0/expected"]], "lone low surrogate in a recovered item"),
    "R9-03": (r2_case(refused=[["bad", 2, [RRI]]]), NEG, [["located", I10 + "/fields/0/expected"]], "lone surrogate in a nested member name"),
    "R9-04": (r2_case(refused=[["bad", 2, [RRI]]]), NEG, [["located", I10 + "/fields/0/expected"]], "lone surrogate deep in a nested value"),
    "R9-05": (r2_case(refused=[["bad", 2, [RRI]]]), NEG, [["exact", "/report"]], "lone surrogate as a report member name"),
    "R9-06": (r2_case(refused=[["bad", 2, [ARI]]]), NEG, [["exact", "/label"]], "lone surrogate in the label"),
    "R9-07": (r2_case(refused=[["a\ud800", 2, [ARI]]]), NEG, [["exact", "/attemptId"]], "lone surrogate in the attemptId (echoed exactly)"),
    "R9-08": (invalid("ORIGINAL-INVALID"), NEG, [["located", I0 + "/fields/0/expected"]], "lone surrogate in the original"),
    "R9-09": (r2_case(refused=[["bad", 2, [ARI]]]), NEG, [["exact", ""]], "lone surrogate as an envelope member name"),
    "R9-10": (r2_case(refused=[["bad", 2, [RRI]]]), NEG, [["exact", "/report/cases/0/untested/0/reason"]], "lone surrogate in an untested reason"),
    "R9-11": (r2_case(refused=[["bad", 2, [RRI]]]), NEG, [["located", I10 + "/fields/0/expected"], ["exact", "/report/cases/1/items/1/status"]],
              "lone surrogate together with an unknown status"),
    "R9-12": (r2_case(refused=[["bad", 2, [RRI]], ["bad2", 3, [RRI]]]), NEG, [], "two malformed retries and one valid retry"),
    "R9-13": (r2_case(refused=[["b0", 1, [RRI]]]), NEG, [["located", I10 + "/fields/0/expected"]], "the malformed retry comes first by sequence"),
    "R9-14": (invalid("ORIGINAL-INVALID"), NEG, [["exact", "/label"]], "lone surrogate in the original label"),
    "R9-15": (r2_case(refused=[["bad", 2, [RRI]]]), NEG, [["exact", I10 + "/fields/0/path"]], "lone surrogate in a field path"),
    "R9-P1": (r2_case(), POS, [], "a valid surrogate pair (escaped in JSON) is one supplementary character"),
    "R9-P2": (r2_case(), POS, [], "accented characters"),
    "R9-P3": (y_case(conflicts=[U]), NEG, [], "composed vs decomposed: distinct strings are never normalized"),
    "R9-P4": (y_case(), POS, [], "the same decomposed string is equal"),
    "R9-P5": (r2_case(), POS, [], "a supplementary character as a nested member name"),
    "R9-P6": (r2_case(), POS, [], "supplementary and accented characters in the label"),
}

GENERATED = ["TYPEEQ", "TYPEEQ-ORIG", "TYPEEQ-M", "MSET", "SUBST-RETRY", "SUBST-ORIGINAL", "MULTI"]
PROPERTIES = ["EQUIV-DIFF", "MEMBER-ORDER", "COPIES", "PERMUTE", "REPEAT", "ORIG-FIXED", "DIAG-SAFE", "IDENT", "AUDIT4", "R3-REG",
              "NOMUTATE", "NO-EXCEPTION"]
CHECKS = list(CASES) + GENERATED + PROPERTIES + ["HIST-R3"]

W = "wrong"  # the check fails by a wrong outcome (not by an uncaught exception)
UE = "UnicodeEncodeError"  # the check fails because the accounting raised this exception
TYPE_ONLY = ["R7-01", "R7-02", "R7-03", "R7-11", "R7-15", "R7-18", "TYPEEQ", "TYPEEQ-ORIG", "TYPEEQ-M", "MSET"]
FAULTS = {  # fault: {check: predicted failure mode}
    "G01": {**{c: W for c in TYPE_ONLY}, "EQUIV-DIFF": W},
    "G02": {c: W for c in ["R7-03", "R7-11", "R7-15", "TYPEEQ", "TYPEEQ-ORIG", "TYPEEQ-M", "MSET", "EQUIV-DIFF"]},
    "G03": {**{c: W for c in TYPE_ONLY}, "EQUIV-DIFF": W},
    "G04": {c: W for c in ["R7-15", "R7-20", "MSET", "EQUIV-DIFF"]},
    "G05": {c: W for c in ["R7-14", "MSET", "EQUIV-DIFF"]},
    "G06": {c: W for c in ["R8-01", "R8-02", "R8-06", "SUBST-RETRY", "SUBST-ORIGINAL", "MULTI"]},
    "G07": {c: W for c in ["R8-03", "R8-04", "R8-07", "SUBST-RETRY", "SUBST-ORIGINAL", "MULTI"]},
    "G08": {c: W for c in ["R8-05", "SUBST-ORIGINAL"]},
    "G09": {c: W for c in ["R8-17", "R8-19", "SUBST-RETRY", "SUBST-ORIGINAL"]},
    "G10": {c: W for c in ["R8-16", "R8-19", "SUBST-RETRY", "SUBST-ORIGINAL"]},
    "G11": {c: W for c in ["R7-02", "R8-21", "TYPEEQ", "TYPEEQ-ORIG", "TYPEEQ-M", "SUBST-RETRY", "SUBST-ORIGINAL", "R3-REG"]},
    "G12": {"R9-01": UE, "R9-06": W, "R9-10": W, "MULTI": W, "SUBST-RETRY": UE, "NO-EXCEPTION": W},
    "G13": {"R9-03": UE, "NO-EXCEPTION": W},
    "G14": {c: W for c in ["R9-01", "R9-02", "IDENT", "MULTI", "SUBST-RETRY"]},
    "G15": {c: W for c in ["R9-01", "R9-02", "R9-06", "IDENT", "MULTI", "SUBST-RETRY"]},
    "G16": {c: W for c in ["R9-01", "R9-02", "R9-12", "MULTI", "SUBST-RETRY"]},
    "G17": {c: W for c in ["R8-06", "R8-31", "MULTI", "SUBST-RETRY"]},
    "G18": {c: W for c in TYPE_ONLY},
    "G19": {c: W for c in ["R7-04", "R8-12", "R9-01", "TYPEEQ", "MULTI", "R3-REG"]},
    "G20": {"NOMUTATE": W},
    "G21": {"DIAG-SAFE": W},
    "G22": {"R8-33": W},
    "G23": {"PERMUTE": W},
}

HIST_R3 = {  # the accepted historical Repair 3 result (re-review 3): exit 1, these lines exactly, nothing else failing
    "exit": 1,
    "reference": "artifacts/AV-A4/repair-3/runs/run-final.txt",
    "summary": "check-a4-r3: 148/152 as predicted (110/110 checks, 29/33 faults, 8/8 prerequisites, clean rerun 1/1)",
    "failing": ["F14", "F17", "F18", "F24"],
    "timing": r"\d+\.\d s",
}


def main(argv):
    out = {"about": "AV-A4 Repair 4 hand-typed expectations (expectations.md). Written before account4.py existed.",
           "checks": CHECKS,
           "cases": {k: v[0] for k, v in CASES.items()},
           "controls": {k: v[1] for k, v in CASES.items()},
           "diagnostics": {k: v[2] for k, v in CASES.items() if v[2]},
           "notes": {k: v[3] for k, v in CASES.items()},
           "faults": FAULTS,
           "historicalR3": HIST_R3}
    text = json.dumps(out, indent=1, sort_keys=False) + "\n"
    path = os.path.join(HERE, "expected.json")
    if "--check" in argv:
        same = os.path.exists(path) and open(path, encoding="utf-8").read() == text
        print("write-expected: expected.json equal" if same else "write-expected: expected.json DIFFERS")
        return 0 if same else 1
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(text)
    print(f"write-expected: {len(CASES)} cases, {len(CHECKS)} checks, {len(FAULTS)} faults")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
