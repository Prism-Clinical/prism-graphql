# After the repair: the repaired accounting (check-a4-r1.py) gives each R-03 and R-11 item exactly one primary outcome.
import importlib.util, os, sys
H = os.path.join(sys.argv[1], "repair-1")
s = importlib.util.spec_from_file_location("r1", os.path.join(H, "check-a4-r1.py")); m = importlib.util.module_from_spec(s); s.loader.exec_module(m)
for rep, pred in (("R-03", "P-01"), ("R-11", "P-11")):
    r = m.load4(rep)
    keys = [(e["caseId"], e["targetId"]) for e in m.load4(pred)["expectations"]]
    a = m.account(keys, [{"id": "a1", "report": r, "execution": r["inputs"]["execution"]}])
    for k, v in a["items"].items():
        print(f"{rep} {k}: case reasons {v['caseReasons']} item {v['itemStatus']} -> {v['primary']} ({v['attribution']})")
    ms = a["measure"]
    print(f"{rep} measure: {ms['status']} numerator {ms['numerator']} denominator {ms['denominator']} score {ms['score']}")
