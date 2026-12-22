# Applies each row of submitted AV-A4.md §9.1 literally and lists every accounting status an item meets.
import json, sys
A = sys.argv[1]
R1 = {"GENERATED-FROM-ACTUAL","PREDICTIONS-INVALID","BINDING-INVALID","MAPPING-DUPLICATE","MAPPING-AMBIGUOUS","PREDICTION-ALTERED"}
R2 = {"PROGRAM-STALE","CONFIGURATION-STALE","SOURCE-STALE","CASE-STALE","CASE-UNBOUND","COLLECTION-DIFFERS","ACTUAL-FORMAT-UNKNOWN"}
R3 = {"INVALID-CASE","CONFIGURATION-ERROR","RESPONSE-NOT-RECORDED","PROGRAM-REFUSED","CASES-INVALID","CONFIGURATION-INVALID"}
R4 = {"ENGINE-DEFECT","LIMIT-EXCEEDED","NOT-RUN","MISSING-CASE-RESULT","ACTUAL-RESULTS-INVALID","ENGINE-IDENTITY-MISMATCH"}
for rep in ("R-03", "R-11"):
    r = json.load(open(f"{A}/examples/{rep}.json"))
    for c in r["cases"]:
        rs = set(c["reasons"])
        for it in c["items"]:
            met = []
            if it["status"] == "matched" and not rs & (R1|R2|R3|R4): met.append("match")
            if it["status"] == "mismatched": met.append("mismatch")
            if it["status"] in ("missing-target","missing-output","unsupported"): met.append(it["status"])
            if rs & R4: met.append("failed")
            if it["status"] == "not-evaluated": met.append("not-evaluated")
            if rs & R2: met.append("incompatible")
            if rs & (R1|R3): met.append("invalid")
            flag = "  <-- OVERLAP" if len(met) != 1 else ""
            print(f"{rep} {c['caseId']}/{it['targetId']}: case reasons {sorted(rs)} item {it['status']} -> {met}{flag}")
