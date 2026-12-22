#!/usr/bin/env python3
"""AV-A4 Repair 1 input assembler (specification evidence; not the executor, comparator or report step).

Builds the normal-only EX-10/EX-11 inputs (F2) from the same AV-A3 documents as build-examples.py, checks them with
AV-A3's own checker functions, and writes the HAND-WRITTEN actual-results document AR-Hn (format
ppl-av-actual-results/2, AV-A4.md Repair 1 R1.4). It decides no match, class, status, verdict or account.
  python3 build-r1.py            writes repair-1/examples/
  python3 build-r1.py --check    rebuilds in memory; exit 1 if an input is not as intended or a file differs
"""
import copy
import importlib.util
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "examples")
spec = importlib.util.spec_from_file_location("be", os.path.join(HERE, "..", "build-examples.py"))
be = importlib.util.module_from_spec(spec)
spec.loader.exec_module(be)
a3 = be.a3

# Normal-only collection: EX-10's normal case alone; executed under the AV-A3 worked configuration (normal only).
be.CASES["Hn"] = be.cases_doc([copy.deepcopy(be.H_CASES["unfinished-rule-normal"])])
be.CASE_FILES["Hn"] = "cases-Hn.json"
be.SOURCE_OF["Hn"] = "demo"
be.MANIFEST["demo"] = (be.DEMO_MANIFEST, "../../../AV-A3/outcomes/authoring/source-manifest.json", be.DEMO_SOURCE)

PRED = {
    # expected compile failure (holes) only: EX-10's normal item
    "P-10n": be.predictions("a4-r1-ex10n", "Hn", [i for i in be.P10_ITEMS if i["caseId"] == "unfinished-rule-normal"]),
    # unexpected compile failure: EX-11's normal item (f.demo expected False)
    "P-11n": be.predictions("a4-r1-ex11n", "Hn", [i for i in be.P11_ITEMS if i["caseId"] == "unfinished-rule-normal"]),
}
be.PRED.update(PRED)
BIND = {
    "B-10n": ("Hn", "P-10n", be.SCHEMATIC_PREVIEW, be.CONFIG_NORMAL, be.targets_for(PRED["P-10n"]["expectations"])),
    "B-11n": ("Hn", "P-11n", be.SCHEMATIC_PREVIEW, be.CONFIG_NORMAL, be.targets_for(PRED["P-11n"]["expectations"])),
}
BINDING = {k: be.binding(k.lower(), *v) for k, v in BIND.items()}


def actual2(program, configuration, cset, authored, compile_records, cases, run=None):
    """ppl-av-actual-results/2 (Repair 1 R1.4): program.authoredPackageId and compile[].packageId replace /1's program.packageId."""
    ex = be.execution(program, configuration, cset)
    return {"formatVersion": "ppl-av-actual-results/2",
            "execution": {"executor": ex["executor"], "fingerprint": be.digest("ppl-av-execution/1", ex),
                          "program": {"format": "ppl-json", "fingerprint": ex["program"]["fingerprint"], "lowered": None, "authoredPackageId": authored},
                          "configuration": ex["configuration"], "cases": ex["cases"], "engine": be.ENGINE},
            "run": run or {"status": "completed", "reasons": []},
            "compile": compile_records, "cases": cases, "engineRecord": None}


# HAND-WRITTEN PREDICTION (normal-only EX-10, executed for real by check A2'/G6): the normal compilation fails on the
# hole alone; nothing compiled, so the compiled package identity is null; the authored identity comes from the bytes.
ACTUAL = {
    "AR-Hn": actual2(be.SCHEMATIC_PREVIEW, be.CONFIG_NORMAL, "Hn", "schematic.demo-finding-preview",
                     [{"mode": "normal", "outcome": "CompileFailure",
                       "diagnostics": [{"code": "UNRESOLVED_AUTHORING_HOLE", "location": "/nodes/1/contract/establishes/hole", "hole": "H-ALT-EST"}],
                       "declarations": [], "holes": ["H-ALT-EST"], "packageId": None}],
                     [be.case("unfinished-rule-normal", "Hn", "normal", "not-compiled", ["COMPILE-FAILED"], [])]),
}


def files():
    out = {"cases-Hn.json": be.pretty(be.CASES["Hn"])}
    for k, v in PRED.items():
        out[k + ".json"] = be.pretty(v)
    for k, v in BINDING.items():
        out[k + ".json"] = be.pretty(v)
    for k, v in ACTUAL.items():
        out[k + ".json"] = be.pretty(v)
    return out


def validate():
    bad = []

    def run(name, fn):
        try:
            fn()
            got = "valid"
        except a3.Refused as e:
            got = " ".join(str(x) for x in e.finding[:2] if x)
        print(f"{'ok  ' if got == 'valid' else 'FAIL'} {name}: {got}")
        if got != "valid":
            bad.append(name)

    def sd(d):
        errs = a3.structural(a3.root(), a3.root()["$defs"][a3.def_name(d["formatVersion"])], d)
        if errs:
            raise a3.Refused("structural", *errs[0])
        a3.in_document(d)

    run("cases-Hn.json", lambda: sd(be.CASES["Hn"]))
    for k, p in PRED.items():
        run(k + ".json", lambda p=p: (sd(p), a3.check_commitment(p, be.DEMO_MANIFEST, be.CASES["Hn"])))
    for k, (cset, pred, program, configuration, _) in BIND.items():
        run(k + ".json", lambda b=BINDING[k], pred=pred, program=program, configuration=configuration: (
            sd(b), a3.check_binding(b, be.DEMO_MANIFEST, be.CASES["Hn"], PRED[pred], [], be.raw(program), configuration)))
    return bad


if __name__ == "__main__":
    check = "--check" in sys.argv
    out = files()
    if not check:
        os.makedirs(OUT, exist_ok=True)
        for name, text in out.items():
            with open(os.path.join(OUT, name), "w", encoding="utf-8") as fh:
                fh.write(text)
    bad = validate()
    differ = []
    for name, text in sorted(out.items()):
        try:
            with open(os.path.join(OUT, name), encoding="utf-8") as fh:
                same = fh.read() == text
        except FileNotFoundError:
            same = False
        if not same:
            differ.append(name)
    print(f"inputs valid as intended: {not bad}; files equal to this script: {not differ} {differ if differ else ''}")
    for k in sorted(out):
        if not k.startswith("cases"):
            d = {**PRED, **BINDING, **ACTUAL}[k[:-5]]
            print(k[:-5], a3.fingerprint(d)["sha256"], *(["execution", d["execution"]["fingerprint"]["sha256"]] if k.startswith("AR-") else []))
    sys.exit(1 if bad or differ else 0)
