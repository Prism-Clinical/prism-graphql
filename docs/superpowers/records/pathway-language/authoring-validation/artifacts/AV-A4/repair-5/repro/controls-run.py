#!/usr/bin/env python3
"""Runs every Repair 5 focused control (controls5.CONTROLS) against an accounting module and prints, per control,
whether the projection equals the hand-typed expectation. Run from the pack folder:
  python3 -B artifacts/AV-A4/repair-5/repro/controls-run.py artifacts/AV-A4/repair-4/account4.py   # before
  python3 -B artifacts/AV-A4/repair-5/repro/controls-run.py artifacts/AV-A4/repair-5/account5.py   # after
"""
import importlib.util
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))


def load(name, path):
    s = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(s)
    s.loader.exec_module(m)
    return m


ctl = load("controls5", os.path.join(os.path.dirname(HERE), "controls5.py"))
ac = load("accounting", sys.argv[1])


def project_view(res):
    if res["outcome"] != "ASSESSED":
        return {"outcome": res["outcome"], "refused": [], "score": None, "pointers": sorted({d.split(": ", 1)[0] for d in res["diagnostics"]})}
    v = res["retry"]
    return {"outcome": "ASSESSED", "refused": [[e["attemptId"], e["sequence"], e["reasons"]] for e in res["refused"]],
            "score": None if v is None else v["measure"]["score"],
            "pointers": sorted({d.split(": ", 1)[0] for e in res["refused"] for d in e["diagnostics"]})}


ok = 0
for name, (build, want) in ctl.CONTROLS.items():
    try:
        got = project_view(ac.account(*build()))
    except Exception as e:  # reported, never counted as a match
        print(f"{name}: RAISES {type(e).__name__}: {ascii(str(e))[:80]}")
        continue
    if got == want:
        ok += 1
        print(f"{name}: as expected")
    else:
        print(f"{name}: DIFFERS got {ascii(got)} want {ascii(want)}")
print(f"{ok}/{len(ctl.CONTROLS)} controls as expected")
