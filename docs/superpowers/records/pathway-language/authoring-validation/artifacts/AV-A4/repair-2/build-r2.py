#!/usr/bin/env python3
"""AV-A4 Repair 2 input assembler (specification evidence; not the executor, comparator, report step or AV-B9).

Builds the INPUT documents of the Repair 2 retry scenarios from the same AV-A3 and AV-A4 documents as
build-examples.py and build-r1.py, checks them with AV-A3's own checker functions, and writes the HAND-WRITTEN
(constructed) actual-results documents. It decides no match, status, verdict, admission or account.
Every actual-results document below except the evaluated case records of AR-W* is CONSTRUCTED: an engine defect,
a limit or a nondeterministic value cannot be produced on demand. The evaluated records of cases-W are the
engine's output for the same inputs as AR-S (checked against the engine by check-a4-r2.py, W-ENGINE).
  python3 build-r2.py            writes repair-2/examples/
  python3 build-r2.py --check    rebuilds in memory; exit 1 if an input is not as intended or a file differs
"""
import copy
import importlib.util
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "examples")
spec = importlib.util.spec_from_file_location("be", os.path.join(HERE, "..", "build-examples.py"))
be = importlib.util.module_from_spec(spec)
spec.loader.exec_module(be)
a3 = be.a3
E, T, F, U, KNOWN, UNRES, O = be.E, be.T, be.F, be.U, be.KNOWN, be.UNRES, be.O

# ---------------------------------------------------------------- predictions and bindings (inputs)

S_ITEMS = be.S_ITEMS
P01, B01 = be.load(os.path.join(be.OUT, "P-01.json")), be.load(os.path.join(be.OUT, "B-01.json"))  # committed AV-A4 inputs
# Variants of committed P-01 and B-01, made exactly as re-review 1 made its counterexample: one member changed in a copy.
# Their `source.file` and `cases.file` stay relative to AV-A4/examples/, as in P-01.
# P-01x: the reviewer's construction: missing/applicability expected False (a wrong prediction).
P01X = copy.deepcopy(P01)
next(e for e in P01X["expectations"] if e["caseId"] == "missing" and e["targetId"] == "applicability")["expected"]["decision"]["value"] = "False"
# P-01r: one rationale changed: a different locked prediction fingerprint, the same expected values.
P01R = copy.deepcopy(P01)
P01R["expectations"][0]["rationale"] = "Written by hand from the plan before any run (fictional dry run); wording revised before the lock."

# The worked example (Repair 2 § W): three fictional visits of the schematic program.
be.CASES["W"] = be.cases_doc([
    be.scenario_case("visit-1", "established", "Fictional. Visit 1: one current Affirmed record (try/scenarios/established.json)."),
    be.scenario_case("visit-2", "missing", "Fictional. Visit 2: no record, complete coverage (try/scenarios/missing.json)."),
    be.scenario_case("visit-3", "established", "Fictional. Visit 3: one current Affirmed record (try/scenarios/established.json)."),
])
be.CASE_FILES["W"] = "cases-W.json"
be.SOURCE_OF["W"] = "demo"
be.MANIFEST["demo"] = (be.DEMO_MANIFEST, "../../../AV-A3/outcomes/authoring/source-manifest.json", be.DEMO_SOURCE)


def visit(cid, applicability, f, p, q):
    return [E(cid, "applicability", "predicate", {"decision": applicability}, cites=["item"]),
            E(cid, "f.demo", "finding", {"status": f}, cites=["item"]),
            E(cid, "p.demo", "predicate", {"decision": p}, cites=["item"]),
            E(cid, "q.demo", "query", q, cites=["item"])]


Q_KNOWN = {"evidence": KNOWN(True), "need": {"kind": "none"}}
Q_MISSING = {"evidence": UNRES("Missing"), "need": {"kind": "evidence"}}
# The author's locked baseline. Two predictions are wrong: visit-1 f.demo (False) and visit-3 p.demo (Unknown{Missing}).
PW_ITEMS = visit("visit-1", T, F, T, Q_KNOWN) + visit("visit-2", T, U("Missing"), U("Missing"), Q_MISSING) + visit("visit-3", T, T, U("Missing"), Q_KNOWN)
# A different prediction document, written after seeing retry w2's visit-3 result: visit-3 p.demo changed to True.
PW2_ITEMS = copy.deepcopy(PW_ITEMS)
next(e for e in PW2_ITEMS if e["caseId"] == "visit-3" and e["targetId"] == "p.demo")["expected"] = {"decision": T}
PW2_ITEMS[10]["rationale"] = "Changed after seeing the visit-3 result of retry w2 (constructed counterexample)."

PRED = {
    "P-01x": P01X,
    "P-01r": P01R,
    "P-W": be.predictions("a4-r2-w", "W", PW_ITEMS),
    "P-W2": be.predictions("a4-r2-w-changed", "W", PW2_ITEMS),
}
be.PRED.update(PRED)
be.PRED["P-01"] = P01


def variant(**changes):
    b = copy.deepcopy(B01)
    for k, v in changes.items():
        b[k] = v
    return b

SWAP = {"applicability": be.target("applicability", method="explicit", decl="p.demo", reason="Constructed remapping (Repair 2 R1-04)."),
        "p.demo": be.target("p.demo", method="explicit", decl="applicability", reason="Constructed remapping (Repair 2 R1-04).")}
BIND = {  # name: (cases, predictions, program, configuration)
    "B-01x": ("S", "P-01x", be.SCHEMATIC, be.CONFIG_NORMAL), "B-01r": ("S", "P-01r", be.SCHEMATIC, be.CONFIG_NORMAL),
    "B-01b": ("S", "P-01", be.SCHEMATIC, be.CONFIG_NORMAL), "B-01m": ("S", "P-01", be.SCHEMATIC, be.CONFIG_NORMAL),
    "B-W": ("W", "P-W", be.SCHEMATIC, be.CONFIG_NORMAL), "B-W2": ("W", "P-W2", be.SCHEMATIC, be.CONFIG_NORMAL),
}
BINDING = {
    "B-01x": variant(tracks={"original": {"baseline": a3.fingerprint(P01X)}, "revised": None}),
    "B-01r": variant(tracks={"original": {"baseline": a3.fingerprint(P01R)}, "revised": None}),
    "B-01b": variant(approvedBy="fictional-author-a4-other"),  # the same baseline and mapping, a different binding
    "B-01m": variant(targets=be.targets_for(S_ITEMS, SWAP)),  # applicability and p.demo mapped to each other's declaration
    "B-W": be.binding("b-w", "W", "P-W", be.SCHEMATIC, be.CONFIG_NORMAL, be.targets_for(PW_ITEMS)),
    "B-W2": be.binding("b-w2", "W", "P-W2", be.SCHEMATIC, be.CONFIG_NORMAL, be.targets_for(PW2_ITEMS)),
}

# ---------------------------------------------------------------- actual results (HAND-WRITTEN, CONSTRUCTED)

S, PROG = be.SCHEMATIC, "schematic.demo-finding"
EST, MIS = be.S_ESTABLISHED, be.S_MISSING


def act(cset, cases):
    return be.actual(S, be.CONFIG_NORMAL, cset, PROG, be.COMPILED_S, cases)


def c(cid, cset, cls, outputs, reasons=()):
    return be.case(cid, cset, "normal", cls, list(reasons), outputs)


def changed(outputs, decl, value):
    out = copy.deepcopy(outputs)
    next(o for o in out if o["declarationId"] == decl)["value"] = value
    return out


def reexecute(doc, **ex):
    """The same document with other execution inputs; the execution fingerprint is recomputed (AV-A4 §5.9)."""
    d = copy.deepcopy(doc)
    x = d["execution"]
    for k, v in ex.items():
        x[k] = v
    content = {"executor": x["executor"], "program": {"format": x["program"]["format"], "fingerprint": x["program"]["fingerprint"]},
               "configuration": x["configuration"], "cases": x["cases"], "engine": x["engine"]}
    x["fingerprint"] = be.digest("ppl-av-execution/1", content)
    return d


CONFLICT = {"status": {"value": "Unknown", "causes": ["Conflicting"]}}  # a value the engine never gave for this input
ACTUAL = {
    "AR-Fe": act("S", [c("established", "S", "engine-defect", [], ["TypeError"]), c("missing", "S", "evaluated", MIS)]),
    "AR-F2": act("S", [c("established", "S", "engine-defect", [], ["TypeError"]), c("missing", "S", "engine-defect", [], ["TypeError"])]),
    "AR-Sx": act("S", [c("established", "S", "evaluated", EST), c("missing", "S", "evaluated", changed(MIS, "f.demo", CONFLICT))]),
    "AR-Sy": act("S", [c("established", "S", "evaluated", changed(EST, "f.demo", {"status": F})), c("missing", "S", "evaluated", MIS)]),
}
AR_S = be.actual(S, be.CONFIG_NORMAL, "S", PROG, be.COMPILED_S, [c("established", "S", "evaluated", EST), c("missing", "S", "evaluated", MIS)])
# R1-07..R1-10: identical comparison inputs, other execution inputs.
x = AR_S["execution"]
ACTUAL["AR-P"] = reexecute(AR_S, program=dict(x["program"], fingerprint=be.program_fp(be.EARLIER)))
CASES_SC = copy.deepcopy(be.CASES["S"])
CASES_SC["cases"][1]["input"]["snapshot"] = "snap-2"
CASES_SC["cases"][1]["description"] = "Fictional. As 'missing', with another snapshot identifier (constructed, R1-08)."
ar_c = reexecute(AR_S, cases=a3.fingerprint(CASES_SC))
ar_c["cases"][1]["fingerprint"] = a3.case_fp(CASES_SC["cases"][1])
ACTUAL["AR-C"] = ar_c
ACTUAL["AR-K"] = reexecute(AR_S, configuration=a3.fingerprint(be.CONFIG_BOTH))
OTHER_ENGINE = {k: dict(v, gitSha="1" * 40) for k, v in x["engine"].items()}
ACTUAL["AR-E"] = reexecute(AR_S, engine=OTHER_ENGINE)
# The worked example: original w0 and retries w1-w3 (w4 reuses AR-W2).
ACTUAL["AR-W0"] = act("W", [c("visit-1", "W", "evaluated", EST), c("visit-2", "W", "engine-defect", [], ["TypeError"]), c("visit-3", "W", "engine-defect", [], ["TypeError"])])
ACTUAL["AR-W1"] = act("W", [c("visit-1", "W", "evaluated", EST), c("visit-2", "W", "evaluated", MIS), c("visit-3", "W", "limit-exceeded", [], ["LIMIT-CASE-TIME"])])
ACTUAL["AR-W2"] = act("W", [c("visit-1", "W", "evaluated", EST), c("visit-2", "W", "engine-defect", [], ["TypeError"]), c("visit-3", "W", "evaluated", EST)])
ACTUAL["AR-W3"] = act("W", [c("visit-1", "W", "evaluated", EST), c("visit-2", "W", "evaluated", changed(MIS, "f.demo", CONFLICT)), c("visit-3", "W", "evaluated", EST)])


def files():
    out = {"cases-W.json": be.pretty(be.CASES["W"]), "cases-Sc.json": be.pretty(CASES_SC)}
    for k, v in {**PRED, **BINDING, **ACTUAL}.items():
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

    run("cases-W.json", lambda: sd(be.CASES["W"]))
    run("cases-Sc.json", lambda: sd(CASES_SC))
    for k, p in PRED.items():
        cset = "W" if k.startswith("P-W") else "S"
        run(k + ".json", lambda p=p, cset=cset: (sd(p), a3.check_commitment(p, be.DEMO_MANIFEST, be.CASES[cset])))
    for k, (cset, pred, program, configuration) in BIND.items():
        run(k + ".json", lambda b=BINDING[k], cset=cset, pred=pred, program=program, configuration=configuration: (
            sd(b), a3.check_binding(b, be.DEMO_MANIFEST, be.CASES[cset], be.PRED[pred], [], be.raw(program), configuration)))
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
    docs = {**PRED, **BINDING, **ACTUAL}
    for k in sorted(docs):
        print(k, a3.fingerprint(docs[k])["sha256"], *(["execution", docs[k]["execution"]["fingerprint"]["sha256"]] if k.startswith("AR-") else []))
    sys.exit(1 if bad or differ else 0)
