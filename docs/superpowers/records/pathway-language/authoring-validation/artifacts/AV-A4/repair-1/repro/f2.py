import runpy, sys, json
A = sys.argv[1]
m = runpy.run_path(A + "/check-a4.py")
load = m["load"]
b, p, a = load("B-01.json"), load("P-01.json"), load("AR-S.json")
a["execution"]["program"]["packageId"] = None
a["compile"], a["cases"] = [], []
a["run"] = {"status": "refused", "reasons": ["ENGINE-IDENTITY-MISMATCH"]}
r = m["compare"](b, p, a, None, None)
print("submission", r["submission"]["verdict"], r["submission"]["reasons"])
for c in r["cases"]:
    print(" ", c["caseId"], c["verdict"], c["reasons"])
# normal-only EX-10: drop the preview compile record and the preview case
b10, p10, h = load("B-10.json"), load("P-10.json"), load("AR-H.json")
h["compile"] = [c for c in h["compile"] if c["mode"] == "normal"]
h["cases"] = [c for c in h["cases"] if c["compileMode"] == "normal"]
h["execution"]["program"]["packageId"] = None
r = m["compare"](b10, p10, h, None, None)
print("EX-10 normal-only submission", r["submission"]["verdict"], r["submission"]["reasons"])
for c in r["cases"]:
    print(" ", c["caseId"], c["verdict"], c["reasons"])
