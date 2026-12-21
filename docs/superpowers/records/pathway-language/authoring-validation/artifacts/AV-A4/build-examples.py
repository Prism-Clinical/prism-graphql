#!/usr/bin/env python3
"""AV-A4 worked-example assembler (specification evidence; not the executor, comparator or report step).

It does three things only:
1. builds the INPUT documents of the worked examples (cases, predictions, bindings, one configuration)
   from AV-A3's accepted documents, and checks them with AV-A3's own checker functions;
2. writes the HAND-WRITTEN predicted actual-result documents and reports (every outcome, verdict,
   class, status, reason and path below is typed by hand from the contracts in AV-A4.md);
3. fills in fingerprints, which are identities of documents, never outcomes.

It contains no comparison logic: nothing here decides a match, a class, a status or a verdict.
Run from anywhere:  python3 build-examples.py            (writes examples/, prints fingerprints)
                    python3 build-examples.py --check    (rebuilds in memory; exit 1 if any file differs)
"""
import copy
import importlib.util
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
A3 = os.path.join(HERE, "..", "AV-A3")
REPO = os.path.abspath(os.path.join(HERE, *[".."] * 7))
OUT = os.path.join(HERE, "examples")

spec = importlib.util.spec_from_file_location("a3", os.path.join(A3, "check-formats.py"))
a3 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(a3)


def load(path):
    return a3.parse(path)


def raw(path):
    with open(path, "rb") as f:
        return f.read()


def program_fp(path):
    return a3.digest_bytes("ppl-av-program-bytes/1", raw(path))


def fp(doc):
    return a3.fingerprint(doc)


def digest(scheme, content):
    return a3.digest(scheme, content)


# ---------------------------------------------------------------- inputs (AV-A3 documents reused)

SCHEMATIC = os.path.join(REPO, "libs/pathway-language/try/programs/schematic.ppl.json")
SCHEMATIC_PREVIEW = os.path.join(REPO, "libs/pathway-language/try/programs/schematic-preview.ppl.json")
VELTRY_2 = os.path.join(A3, "worked/program-2.json")
EARLIER = os.path.join(OUT, "schematic-earlier.ppl.json")  # constructed: same JSON value, other bytes (EX-07)

CONFIG_NORMAL = load(os.path.join(A3, "worked/configuration.json"))
CONFIG_BOTH = {**copy.deepcopy(CONFIG_NORMAL), "compileModes": ["normal", "preview"],
               "reportOnly": {"label": "AV-A4 worked examples, normal and preview", "notes": "Every limit is null (not set)."}}

DEMO_MANIFEST_PATH = os.path.join(A3, "outcomes/authoring/source-manifest.json")
VELTRY_MANIFEST_PATH = os.path.join(A3, "worked/source-manifest.json")
DEMO_MANIFEST, VELTRY_MANIFEST = load(DEMO_MANIFEST_PATH), load(VELTRY_MANIFEST_PATH)
DEMO_SOURCE = os.path.join(A3, "outcomes/authoring", DEMO_MANIFEST["attachment"]["fileName"])
VELTRY_SOURCE = os.path.join(A3, "worked", VELTRY_MANIFEST["attachment"]["fileName"])

SCEN = os.path.join(REPO, "libs/pathway-language/try/scenarios")
W_CASES = {c["caseId"]: c for c in load(os.path.join(A3, "worked/cases.json"))["cases"]}
O_CASES = {c["caseId"]: c for c in load(os.path.join(A3, "outcomes/cases.json"))["cases"]}
H_CASES = {c["caseId"]: c for c in load(os.path.join(A3, "outcomes/authoring/cases.json"))["cases"]}


def scenario_case(case_id, name, description):
    with open(os.path.join(SCEN, name + ".json"), encoding="utf-8") as fh:
        s = a3.strict(fh.read())
    return {"caseId": case_id, "description": description, "compileMode": "normal", "input": {k: v for k, v in s.items() if k != "description"}}


def cases_doc(cases):
    return {"formatVersion": "ppl-av-cases/1", "syntheticData": True, "cases": cases}


CASES = {
    "S": cases_doc([scenario_case("established", "established", "Fictional. try/scenarios/established.json: one current Affirmed record."),
                    scenario_case("missing", "missing", "Fictional. try/scenarios/missing.json: no record, complete coverage.")]),
    "M": cases_doc([copy.deepcopy(W_CASES["all-met"])]),
    "V": cases_doc([copy.deepcopy(W_CASES["all-met"]), copy.deepcopy(O_CASES["snapshot-incomplete"]), copy.deepcopy(O_CASES["visit-malformed"])]),
    "H": cases_doc([copy.deepcopy(H_CASES["unfinished-rule-normal"]), copy.deepcopy(H_CASES["unfinished-rule-preview"])]),
}
# EX-12: the collection as it was when binding 12 was made. visit-malformed then had a well-formed visit.
V0 = copy.deepcopy(CASES["V"])
V0["cases"][2]["input"]["context"]["encounter"] = {"known": "N1"}
V0["cases"][2]["description"] = "Fictional. As first written: the visit is N1. Corrected after binding 12 to the unsupported member name."
CASES["V0"] = V0

CASE_FILES = {"S": "cases-S.json", "M": "cases-M.json", "V": "cases-V.json", "H": "cases-H.json", "V0": "cases-V0.json"}
SOURCE_OF = {"S": "demo", "H": "demo", "M": "veltry", "V": "veltry", "V0": "veltry"}
MANIFEST = {"demo": (DEMO_MANIFEST, "../../AV-A3/outcomes/authoring/source-manifest.json", DEMO_SOURCE),
            "veltry": (VELTRY_MANIFEST, "../../AV-A3/worked/source-manifest.json", VELTRY_SOURCE)}


def E(case, target, kind, expected=None, scope=None, cites=None, rationale=None, described=None):
    e = {"caseId": case, "targetId": target, "kind": kind}
    if scope:
        e["scope"] = scope
    if described is not None:
        e["described"] = described
    else:
        e["expected"] = expected
    e["cites"] = cites if cites is not None else []
    e["rationale"] = rationale or "Written by hand from the plan before any run (fictional dry run)."
    return e


def predictions(pid, cset, items, provenance="author-before-execution", designation="baseline"):
    manifest, mfile, _ = MANIFEST[SOURCE_OF[cset]]
    return {"formatVersion": "ppl-av-predictions/1", "commitmentId": pid, "designation": designation, "predecessor": None,
            "author": "fictional-author-a4", "provenance": provenance,
            "source": {"file": mfile, "fingerprint": fp(manifest)},
            "cases": {"file": CASE_FILES[cset], "fingerprint": fp(CASES[cset])},
            "expectations": items}


T, F, U = {"value": "True"}, {"value": "False"}, lambda *c: {"value": "Unknown", "causes": list(c)}
KNOWN = lambda v: {"status": "Known", "value": v}
UNRES = lambda *c: {"status": "Unresolved", "causes": list(c)}
MARK = lambda *h: {"marker": {"holes": list(h)}}
REC = lambda v, r, q=(), u=(): {"disposition": {"value": v, "reason": r, "qualifications": list(q)}, "unresolvedComponents": list(u)}

# Schematic program, both cases, every declaration, exact scope (EX-01, EX-03, EX-07)
S_ITEMS = [
    E("established", "applicability", "predicate", {"decision": T}, cites=["item"]),
    E("established", "f.demo", "finding", {"status": T}, cites=["item"]),
    E("established", "p.demo", "predicate", {"decision": T}, cites=["item"]),
    E("established", "q.demo", "query", {"evidence": KNOWN(True), "need": {"kind": "none"}}, cites=["item"]),
    E("missing", "applicability", "predicate", {"decision": T}, cites=["item"]),
    E("missing", "f.demo", "finding", {"status": U("Missing")}, cites=["item"]),
    E("missing", "p.demo", "predicate", {"decision": U("Missing")}, cites=["item"]),
    E("missing", "q.demo", "query", {"evidence": UNRES("Missing"), "need": {"kind": "evidence"}}, cites=["item"]),
]
# Veltry program 2, case all-met, every declaration, exact scope, all correct (EX-04, EX-12)
ALLMET_OK = [
    E("all-met", "applicability", "predicate", {"decision": T}, cites=["has-step"]),
    E("all-met", "f.veltry-step", "finding", {"status": T}, cites=["has-step"]),
    E("all-met", "p.paper-rash", "predicate", {"decision": F}, cites=["paper-rash"]),
    E("all-met", "p.reading-check", "predicate", {"decision": T}, cites=["give-leaflet"]),
    E("all-met", "p.veltry-step", "predicate", {"decision": T}, cites=["has-step"]),
    E("all-met", "q.paper-rash", "query", {"evidence": KNOWN(False), "need": {"kind": "none"}}, cites=["paper-rash"]),
    E("all-met", "q.reading-check", "query", {"evidence": KNOWN(True), "need": {"kind": "none"}}, cites=["give-leaflet"]),
    E("all-met", "q.veltry-step", "query", {"evidence": KNOWN(True), "need": {"kind": "none"}}, cites=["has-step"]),
    E("all-met", "r.walking-leaflet", "recommendation", REC("Proposed", "ELIGIBLE"), cites=["give-leaflet"]),
]
by_target = {e["targetId"]: e for e in ALLMET_OK}
# EX-02: the Recommendation under the author's own name, expected Withheld (wrong); plus a Finding the program never declares
P02_ITEMS = [by_target[t] for t in ("applicability", "f.veltry-step", "p.paper-rash", "p.reading-check", "p.veltry-step", "q.paper-rash", "q.reading-check", "q.veltry-step")] + [
    E("all-met", "leaflet", "recommendation", REC("Withheld", "EXCLUSION_ESTABLISHED"), cites=["paper-rash"]),
    E("all-met", "f.reading-check-done", "finding", {"status": T}, cites=["give-leaflet"]),
]
# EX-05: p.reading-check and the Recommendation left out
P05_ITEMS = [by_target[t] for t in ("applicability", "f.veltry-step", "p.paper-rash", "p.veltry-step", "q.paper-rash", "q.reading-check", "q.veltry-step")]
# EX-06: EX-01 plus one item that no outcome kind can state
P06_ITEMS = S_ITEMS + [E("missing", "repeat-check", "unsupported", described="The item is asked about again at the next visit.", cites=["item"],
                         rationale="The plan asks for a repeat. No outcome kind holds a next visit.")]
# EX-04, EX-12: all-met complete; snapshot-incomplete has no expectation; visit-malformed expects the engine to refuse it, and (wrongly) a Finding
P04_ITEMS = ALLMET_OK + [
    E("visit-malformed", "case:execution", "execution", {"class": "configuration-error"}, cites=["has-step"], rationale="The visit is written wrongly; the engine should refuse it."),
    E("visit-malformed", "f.veltry-step", "finding", {"status": T}, cites=["has-step"]),
]
# EX-09: the Recommendation predicted twice, under two names
P09_ITEMS = [E("all-met", "leaflet", "recommendation", REC("Proposed", "ELIGIBLE"), cites=["give-leaflet"]),
             E("all-met", "r.walking-leaflet", "recommendation", {"disposition": {"value": "Proposed"}}, scope="disposition-only", cites=["give-leaflet"])]
# EX-10, EX-11: the holed program
PREVIEW_ITEMS = [
    E("unfinished-rule-preview", "applicability", "predicate", {"decision": T}, cites=["item"]),
    E("unfinished-rule-preview", "case:compile", "compile", {"outcome": "PreviewPackage", "codes": []}, cites=["undecided"]),
    E("unfinished-rule-preview", "f.both", "finding", {"status": MARK("H-ALT-EST")}, cites=["undecided"]),
    E("unfinished-rule-preview", "f.demo", "finding", {"status": F}, cites=["item"]),
    E("unfinished-rule-preview", "p.alt", "predicate", MARK("H-ALT-EST"), cites=["undecided"]),
    E("unfinished-rule-preview", "p.demo", "predicate", {"decision": F}, cites=["item"]),
    E("unfinished-rule-preview", "q.alt", "query", MARK("H-ALT-EST"), cites=["undecided"]),
    E("unfinished-rule-preview", "q.demo", "query", {"evidence": KNOWN(False)}, scope="evidence-only", cites=["item"]),
]
P10_ITEMS = [E("unfinished-rule-normal", "case:compile", "compile", {"outcome": "CompileFailure", "codes": ["UNRESOLVED_AUTHORING_HOLE"]}, cites=["undecided"])] + PREVIEW_ITEMS
P11_ITEMS = [E("unfinished-rule-normal", "f.demo", "finding", {"status": F}, cites=["item"])] + PREVIEW_ITEMS

PRED = {
    "P-01": predictions("a4-ex01", "S", S_ITEMS),
    "P-02": predictions("a4-ex02", "M", P02_ITEMS),
    "P-04": predictions("a4-ex04", "V", P04_ITEMS),
    "P-05": predictions("a4-ex05", "M", P05_ITEMS),
    "P-06": predictions("a4-ex06", "S", P06_ITEMS),
    "P-08": predictions("a4-ex08", "S", S_ITEMS, provenance="generated-from-actual"),
    "P-09": predictions("a4-ex09", "M", P09_ITEMS),
    "P-10": predictions("a4-ex10", "H", P10_ITEMS),
    "P-11": predictions("a4-ex11", "H", P11_ITEMS),
    "P-12": predictions("a4-ex12", "V0", P04_ITEMS),
}


def target(t, outcome="bound", method="direct", decl=None, reason=None):
    if outcome == "bound":
        r = {"targetId": t, "outcome": "bound", "method": method, "declarationId": decl or t}
        if method == "explicit":
            r.update({"mappedBy": "fictional-author-a4", "reason": reason})
        return r
    return {"targetId": t, "outcome": outcome, "reason": reason} if reason else {"targetId": t, "outcome": outcome}


def targets_for(items, special=None):
    special = special or {}
    out, seen = [], set()
    for e in items:
        t = e["targetId"]
        if t in seen:
            continue
        seen.add(t)
        if t in special:
            out.append(special[t])
        elif e["kind"] in ("compile", "execution"):
            out.append(target(t, "case-level"))
        else:
            out.append(target(t))
    return out


def binding(bid, cset, pred, program, configuration, targets, change=("initial", "First binding, before any run.")):
    manifest, _, source = MANIFEST[SOURCE_OF[cset]]
    with open(program, "rb") as f:
        package_id = json.loads(f.read())["package"]["id"]
    return {"formatVersion": "ppl-av-binding/1", "bindingId": bid, "revision": 1, "predecessor": None,
            "change": {"kind": change[0], "reason": change[1]},
            "source": {"attachment": a3.digest_bytes("ppl-av-source-bytes/1", raw(source)), "manifest": fp(manifest)},
            "cases": {"collection": fp(CASES[cset]),
                      "items": sorted(({"caseId": c["caseId"], "fingerprint": a3.case_fp(c)} for c in CASES[cset]["cases"]), key=lambda r: r["caseId"])},
            "program": {"packageId": package_id, "revision": 1, "fingerprint": program_fp(program)},
            "configuration": fp(configuration),
            "tracks": {"original": {"baseline": fp(PRED[pred])}, "revised": None},
            "targets": targets, "approvedBy": "fictional-author-a4"}


EXPLICIT_LEAFLET = target("leaflet", method="explicit", decl="r.walking-leaflet", reason="I named the leaflet recommendation r.walking-leaflet in the program.")
BIND = {
    "B-01": ("S", "P-01", SCHEMATIC, CONFIG_NORMAL, targets_for(S_ITEMS)),
    "B-02": ("M", "P-02", VELTRY_2, CONFIG_NORMAL, targets_for(P02_ITEMS, {"leaflet": EXPLICIT_LEAFLET,
             "f.reading-check-done": target("f.reading-check-done", "missing target", reason="The program has no such Finding.")})),
    "B-04": ("V", "P-04", VELTRY_2, CONFIG_NORMAL, targets_for(P04_ITEMS)),
    "B-05": ("M", "P-05", VELTRY_2, CONFIG_NORMAL, targets_for(P05_ITEMS)),
    "B-06": ("S", "P-06", SCHEMATIC, CONFIG_NORMAL, targets_for(P06_ITEMS, {"repeat-check": target("repeat-check", "unsupported comparison", reason="No outcome kind holds a next visit.")})),
    "B-07": ("S", "P-01", EARLIER, CONFIG_NORMAL, targets_for(S_ITEMS)),
    "B-08": ("S", "P-08", SCHEMATIC, CONFIG_NORMAL, targets_for(S_ITEMS)),
    "B-09": ("M", "P-09", VELTRY_2, CONFIG_NORMAL, [EXPLICIT_LEAFLET, target("r.walking-leaflet")]),
    "B-10": ("H", "P-10", SCHEMATIC_PREVIEW, CONFIG_BOTH, targets_for(P10_ITEMS)),
    "B-11": ("H", "P-11", SCHEMATIC_PREVIEW, CONFIG_BOTH, targets_for(P11_ITEMS)),
    "B-12": ("V0", "P-12", VELTRY_2, CONFIG_NORMAL, targets_for(P04_ITEMS)),
}

# Expected AV-A3 checker verdict on each input binding (input validity only; refusals are intended for B-08, B-09).
# B-08 is itself valid: the refusal in EX-08 is of the predictions it binds (P-08, structural at /provenance, AV-A3 N15).
BINDING_CHECK = {"B-09": "in-document F-MAP-DUPLICATE"}

# ---------------------------------------------------------------- actual results (HAND-WRITTEN PREDICTIONS)

ENGINE = {"compiler": CONFIG_NORMAL["compiler"], "evaluator": CONFIG_NORMAL["evaluator"]}


def execution(program, configuration, cset):
    content = {"executor": "ppl-av-executor/1", "program": {"format": "ppl-json", "fingerprint": program_fp(program)},
               "configuration": fp(configuration), "cases": fp(CASES[cset]), "engine": ENGINE}
    return content


def actual(program, configuration, cset, package_id, compile_records, cases, run=None):
    ex = execution(program, configuration, cset)
    return {"formatVersion": "ppl-av-actual-results/1",
            "execution": {"executor": ex["executor"], "fingerprint": digest("ppl-av-execution/1", ex),
                          "program": {"format": "ppl-json", "fingerprint": ex["program"]["fingerprint"], "lowered": None, "packageId": package_id},
                          "configuration": ex["configuration"], "cases": ex["cases"], "engine": ENGINE},
            "run": run or {"status": "completed", "reasons": []},
            "compile": compile_records, "cases": cases, "engineRecord": None}


def decls(*pairs):
    return [{"id": i, "kind": k} for i, k in pairs]


def case(cid, cset, mode, cls, reasons, outputs):
    c = next(x for x in CASES[cset]["cases"] if x["caseId"] == cid)
    return {"caseId": cid, "fingerprint": a3.case_fp(c), "compileMode": mode, "class": cls, "reasons": reasons, "outputs": outputs}


O = lambda d, k, v: {"declarationId": d, "kind": k, "value": v}

S_DECLS = decls(("applicability", "Predicate"), ("f.demo", "Finding"), ("p.demo", "Predicate"), ("q.demo", "EvidenceQuery"))
S_ESTABLISHED = [O("applicability", "predicate", {"decision": T}), O("f.demo", "finding", {"status": T}),
                 O("p.demo", "predicate", {"decision": T}), O("q.demo", "query", {"evidence": KNOWN(True), "need": {"kind": "none"}})]
S_MISSING = [O("applicability", "predicate", {"decision": T}), O("f.demo", "finding", {"status": U("Missing")}),
             O("p.demo", "predicate", {"decision": U("Missing")}), O("q.demo", "query", {"evidence": UNRES("Missing"), "need": {"kind": "evidence"}})]
COMPILED_S = [{"mode": "normal", "outcome": "Compiled", "diagnostics": [], "declarations": S_DECLS, "holes": []}]

V_DECLS = decls(("applicability", "Predicate"), ("f.veltry-step", "Finding"), ("p.paper-rash", "Predicate"), ("p.reading-check", "Predicate"),
                ("p.veltry-step", "Predicate"), ("q.paper-rash", "EvidenceQuery"), ("q.reading-check", "EvidenceQuery"), ("q.veltry-step", "EvidenceQuery"),
                ("r.walking-leaflet", "Recommendation"))
ALLMET_OUT = [O("applicability", "predicate", {"decision": T}), O("f.veltry-step", "finding", {"status": T}),
              O("p.paper-rash", "predicate", {"decision": F}), O("p.reading-check", "predicate", {"decision": T}), O("p.veltry-step", "predicate", {"decision": T}),
              O("q.paper-rash", "query", {"evidence": KNOWN(False), "need": {"kind": "none"}}),
              O("q.reading-check", "query", {"evidence": KNOWN(True), "need": {"kind": "none"}}),
              O("q.veltry-step", "query", {"evidence": KNOWN(True), "need": {"kind": "none"}}),
              O("r.walking-leaflet", "recommendation", REC("Proposed", "ELIGIBLE"))]
COMPILED_V = [{"mode": "normal", "outcome": "Compiled", "diagnostics": [], "declarations": V_DECLS, "holes": []}]

H_DECLS = decls(("applicability", "Predicate"), ("f.both", "Finding"), ("f.demo", "Finding"), ("p.alt", "Predicate"), ("p.demo", "Predicate"),
                ("q.alt", "EvidenceQuery"), ("q.demo", "EvidenceQuery"))
COMPILED_H = [
    {"mode": "normal", "outcome": "CompileFailure", "diagnostics": [{"code": "UNRESOLVED_AUTHORING_HOLE", "location": "/nodes/1/contract/establishes/hole", "hole": "H-ALT-EST"}],
     "declarations": [], "holes": ["H-ALT-EST"]},
    {"mode": "preview", "outcome": "PreviewPackage", "diagnostics": [], "declarations": H_DECLS, "holes": ["H-ALT-EST"]},
]
PREVIEW_OUT = [O("applicability", "predicate", {"decision": T}), O("f.both", "finding", {"status": MARK("H-ALT-EST")}), O("f.demo", "finding", {"status": F}),
               O("p.alt", "predicate", MARK("H-ALT-EST")), O("p.demo", "predicate", {"decision": F}),
               O("q.alt", "query", MARK("H-ALT-EST")), O("q.demo", "query", {"evidence": KNOWN(False)})]

ACTUAL = {
    "AR-S": actual(SCHEMATIC, CONFIG_NORMAL, "S", "schematic.demo-finding", COMPILED_S,
                   [case("established", "S", "normal", "evaluated", [], S_ESTABLISHED), case("missing", "S", "normal", "evaluated", [], S_MISSING)]),
    # CONSTRUCTED, not observable: the same execution with an engine defect in one case (EX-03).
    "AR-F": actual(SCHEMATIC, CONFIG_NORMAL, "S", "schematic.demo-finding", COMPILED_S,
                   [case("established", "S", "normal", "evaluated", [], S_ESTABLISHED), case("missing", "S", "normal", "engine-defect", ["TypeError"], [])]),
    "AR-M": actual(VELTRY_2, CONFIG_NORMAL, "M", "fictional.veltry-step-education", COMPILED_V, [case("all-met", "M", "normal", "evaluated", [], ALLMET_OUT)]),
    "AR-V": actual(VELTRY_2, CONFIG_NORMAL, "V", "fictional.veltry-step-education", COMPILED_V,
                   [case("all-met", "V", "normal", "evaluated", [], ALLMET_OUT),
                    case("snapshot-incomplete", "V", "normal", "invalid-case", ["CASE-INPUT-INCOMPLETE"], []),
                    case("visit-malformed", "V", "normal", "configuration-error", ["RawExecutionConfigurationError"], [])]),
    "AR-H": actual(SCHEMATIC_PREVIEW, CONFIG_BOTH, "H", "schematic.demo-finding-preview", COMPILED_H,
                   [case("unfinished-rule-normal", "H", "normal", "not-compiled", ["COMPILE-FAILED"], []),
                    case("unfinished-rule-preview", "H", "preview", "evaluated", [], PREVIEW_OUT)]),
}

# ---------------------------------------------------------------- reports (HAND-WRITTEN PREDICTIONS)


def f(path, cls, exp, act, reason=None):
    return {"path": path, "class": cls, "reason": reason, "expected": exp, "actual": act}


def m(path, v):
    return f(path, "matched", v, v)


def item(target_id, decl, kind, status, fields, scope="exact"):
    return {"targetId": target_id, "declarationId": decl, "kind": kind, "scope": scope, "from": "baseline", "status": status, "fields": fields}


def nc(target_id, kind, scope="exact"):
    return item(target_id, None, kind, "not-compared", [], scope)


def ne(target_id, decl, kind, scope="exact"):
    return item(target_id, decl, kind, "not-evaluated", [], scope)


def untested(output, kind, reason, fields):
    return {"output": output, "kind": kind, "reason": reason, "fields": [f(p, "untested", None, v, reason) for p, v in fields]}


CC = lambda outcome="Compiled", codes=(): untested("case:compile", "compile", "CASE-LEVEL-IMPLIED", [("/codes", list(codes)), ("/outcome", outcome)])
CE = lambda cls="evaluated": untested("case:execution", "execution", "CASE-LEVEL-IMPLIED", [("/class", cls)])


def rcase(cid, verdict, reasons, cls, items, unt):
    return {"caseId": cid, "verdict": verdict, "reasons": reasons, "class": cls, "items": items, "untested": unt}


VERDICTS = ("passed", "mismatch", "incomplete", "failed-execution", "invalid-submission", "incompatible")


def report(bind, preds, act, verdict, reasons, cases, track="original"):
    counts = {v: sum(1 for c in cases if c["verdict"] == v) for v in VERDICTS}
    return {"formatVersion": "ppl-av-comparison-report/1", "policy": "ppl-av-comparison-policy/1", "track": track,
            "inputs": {"binding": fp(BINDING[bind]), "predictions": [fp(PRED[p]) for p in preds],
                       "actualResults": None if act is None else fp(ACTUAL[act]),
                       "execution": None if act is None else ACTUAL[act]["execution"]["fingerprint"]},
            "submission": {"verdict": verdict, "reasons": reasons, "cases": counts},
            "cases": cases}


# matched field sets, typed per expected value
def dec_true(path="/decision"):
    return [m(path + "/value", "True")]


S_EST_ITEMS = [item("applicability", "applicability", "predicate", "matched", [m("/decision/value", "True")]),
               item("f.demo", "f.demo", "finding", "matched", [m("/status/value", "True")]),
               item("p.demo", "p.demo", "predicate", "matched", [m("/decision/value", "True")]),
               item("q.demo", "q.demo", "query", "matched", [m("/evidence/status", "Known"), m("/evidence/value", True), m("/need/kind", "none")])]
S_MIS_ITEMS = [item("applicability", "applicability", "predicate", "matched", [m("/decision/value", "True")]),
               item("f.demo", "f.demo", "finding", "matched", [m("/status/causes", ["Missing"]), m("/status/value", "Unknown")]),
               item("p.demo", "p.demo", "predicate", "matched", [m("/decision/causes", ["Missing"]), m("/decision/value", "Unknown")]),
               item("q.demo", "q.demo", "query", "matched", [m("/evidence/causes", ["Missing"]), m("/evidence/status", "Unresolved"), m("/need/kind", "evidence")])]
S_NOT_EVAL = [ne("applicability", "applicability", "predicate"), ne("f.demo", "f.demo", "finding"), ne("p.demo", "p.demo", "predicate"), ne("q.demo", "q.demo", "query")]
S_NC = lambda: [nc("applicability", "predicate"), nc("f.demo", "finding"), nc("p.demo", "predicate"), nc("q.demo", "query")]

AM = {  # all-met items, each matched, keyed by target ID
    "applicability": item("applicability", "applicability", "predicate", "matched", [m("/decision/value", "True")]),
    "f.veltry-step": item("f.veltry-step", "f.veltry-step", "finding", "matched", [m("/status/value", "True")]),
    "p.paper-rash": item("p.paper-rash", "p.paper-rash", "predicate", "matched", [m("/decision/value", "False")]),
    "p.reading-check": item("p.reading-check", "p.reading-check", "predicate", "matched", [m("/decision/value", "True")]),
    "p.veltry-step": item("p.veltry-step", "p.veltry-step", "predicate", "matched", [m("/decision/value", "True")]),
    "q.paper-rash": item("q.paper-rash", "q.paper-rash", "query", "matched", [m("/evidence/status", "Known"), m("/evidence/value", False), m("/need/kind", "none")]),
    "q.reading-check": item("q.reading-check", "q.reading-check", "query", "matched", [m("/evidence/status", "Known"), m("/evidence/value", True), m("/need/kind", "none")]),
    "q.veltry-step": item("q.veltry-step", "q.veltry-step", "query", "matched", [m("/evidence/status", "Known"), m("/evidence/value", True), m("/need/kind", "none")]),
    "r.walking-leaflet": item("r.walking-leaflet", "r.walking-leaflet", "recommendation", "matched",
                              [m("/disposition/qualifications", []), m("/disposition/reason", "ELIGIBLE"), m("/disposition/value", "Proposed"), m("/unresolvedComponents", [])]),
}
ALLMET_ALL = [AM[t] for t in sorted(AM)]
PV = [  # unfinished-rule-preview items, all matched
    item("applicability", "applicability", "predicate", "matched", [m("/decision/value", "True")]),
    item("case:compile", None, "compile", "matched", [m("/codes", []), m("/outcome", "PreviewPackage")]),
    item("f.both", "f.both", "finding", "matched", [m("/status/marker/holes", ["H-ALT-EST"])]),
    item("f.demo", "f.demo", "finding", "matched", [m("/status/value", "False")]),
    item("p.alt", "p.alt", "predicate", "matched", [m("/marker/holes", ["H-ALT-EST"])]),
    item("p.demo", "p.demo", "predicate", "matched", [m("/decision/value", "False")]),
    item("q.alt", "q.alt", "query", "matched", [m("/marker/holes", ["H-ALT-EST"])]),
    item("q.demo", "q.demo", "query", "matched", [m("/evidence/status", "Known"), m("/evidence/value", False)], scope="evidence-only"),
]
PREVIEW_CASE = rcase("unfinished-rule-preview", "incomplete", ["AUTHORING-INCOMPLETE"], "evaluated", PV, [CE()])

BINDING = {}  # filled in build()


def reports():
    return {
        "R-01": report("B-01", ["P-01"], "AR-S", "passed", [], [
            rcase("established", "passed", [], "evaluated", S_EST_ITEMS, [CC(), CE()]),
            rcase("missing", "passed", [], "evaluated", S_MIS_ITEMS, [CC(), CE()])]),
        "R-02": report("B-02", ["P-02"], "AR-M", "mismatch", ["MISMATCHED", "MISSING-TARGET"], [
            rcase("all-met", "mismatch", ["MISMATCHED", "MISSING-TARGET"], "evaluated", [
                AM["applicability"],
                item("f.reading-check-done", None, "finding", "missing-target", [f("/status/value", "mismatched", "True", None)]),
                AM["f.veltry-step"],
                item("leaflet", "r.walking-leaflet", "recommendation", "mismatched", [
                    m("/disposition/qualifications", []),
                    f("/disposition/reason", "mismatched", "EXCLUSION_ESTABLISHED", "ELIGIBLE"),
                    f("/disposition/value", "mismatched", "Withheld", "Proposed"),
                    m("/unresolvedComponents", [])]),
                AM["p.paper-rash"], AM["p.reading-check"], AM["p.veltry-step"], AM["q.paper-rash"], AM["q.reading-check"], AM["q.veltry-step"]],
                [CC(), CE()])]),
        "R-03": report("B-01", ["P-01"], "AR-F", "failed-execution", ["ENGINE-DEFECT"], [
            rcase("established", "passed", [], "evaluated", S_EST_ITEMS, [CC(), CE()]),
            rcase("missing", "failed-execution", ["ENGINE-DEFECT"], "engine-defect", S_NOT_EVAL, [CC(), CE("engine-defect")])]),
        "R-04": report("B-04", ["P-04"], "AR-V", "invalid-submission", ["INVALID-CASE", "MISSING-OUTPUT", "NO-EXPECTATIONS"], [
            rcase("all-met", "passed", [], "evaluated", ALLMET_ALL, [CC(), CE()]),
            rcase("snapshot-incomplete", "invalid-submission", ["INVALID-CASE", "NO-EXPECTATIONS"], "invalid-case", [], [CC(), CE("invalid-case")]),
            rcase("visit-malformed", "mismatch", ["MISSING-OUTPUT"], "configuration-error", [
                item("case:execution", None, "execution", "matched", [m("/class", "configuration-error")]),
                item("f.veltry-step", "f.veltry-step", "finding", "missing-output", [f("/status/value", "mismatched", "True", None)])],
                [CC()])]),
        "R-05": report("B-05", ["P-05"], "AR-M", "incomplete", ["RECOMMENDATION-NOT-EXPECTED", "UNTESTED-OUTPUT"], [
            rcase("all-met", "incomplete", ["UNTESTED-OUTPUT"], "evaluated",
                  [AM[t] for t in ("applicability", "f.veltry-step", "p.paper-rash", "p.veltry-step", "q.paper-rash", "q.reading-check", "q.veltry-step")],
                  [CC(), CE(),
                   untested("p.reading-check", "predicate", "NO-EXPECTATION", [("/decision/value", "True")]),
                   untested("r.walking-leaflet", "recommendation", "NO-EXPECTATION",
                            [("/disposition/qualifications", []), ("/disposition/reason", "ELIGIBLE"), ("/disposition/value", "Proposed"), ("/unresolvedComponents", [])])])]),
        "R-06": report("B-06", ["P-06"], "AR-S", "incomplete", ["UNSUPPORTED"], [
            rcase("established", "passed", [], "evaluated", S_EST_ITEMS, [CC(), CE()]),
            rcase("missing", "incomplete", ["UNSUPPORTED"], "evaluated",
                  S_MIS_ITEMS + [item("repeat-check", None, "unsupported", "unsupported", [f("", "unsupported", None, None, "UNSUPPORTED-TARGET")], scope=None)],
                  [CC(), CE()])]),
        "R-07": report("B-07", ["P-01"], "AR-S", "incompatible", ["PROGRAM-STALE"], [
            rcase("established", "incompatible", ["PROGRAM-STALE"], None, S_NC(), []),
            rcase("missing", "incompatible", ["PROGRAM-STALE"], None, S_NC(), [])]),
        "R-08": report("B-08", ["P-08"], "AR-S", "invalid-submission", ["GENERATED-FROM-ACTUAL"], [
            rcase("established", "invalid-submission", ["GENERATED-FROM-ACTUAL"], None, S_NC(), []),
            rcase("missing", "invalid-submission", ["GENERATED-FROM-ACTUAL"], None, S_NC(), [])]),
        "R-09": report("B-09", ["P-09"], "AR-M", "invalid-submission", ["MAPPING-DUPLICATE"], [
            rcase("all-met", "invalid-submission", ["MAPPING-DUPLICATE"], None,
                  [nc("leaflet", "recommendation"), nc("r.walking-leaflet", "recommendation", "disposition-only")], [])]),
        "R-10": report("B-10", ["P-10"], "AR-H", "incomplete", ["AUTHORING-INCOMPLETE"], [
            rcase("unfinished-rule-normal", "incomplete", ["AUTHORING-INCOMPLETE"], "not-compiled",
                  [item("case:compile", None, "compile", "matched", [m("/codes", ["UNRESOLVED_AUTHORING_HOLE"]), m("/outcome", "CompileFailure")])],
                  [CE("not-compiled")]),
            PREVIEW_CASE]),
        "R-11": report("B-11", ["P-11"], "AR-H", "invalid-submission", ["AUTHORING-INCOMPLETE", "PROGRAM-REFUSED"], [
            rcase("unfinished-rule-normal", "invalid-submission", ["AUTHORING-INCOMPLETE", "PROGRAM-REFUSED"], "not-compiled",
                  [ne("f.demo", "f.demo", "finding")],
                  [CC("CompileFailure", ["UNRESOLVED_AUTHORING_HOLE"]), CE("not-compiled")]),
            PREVIEW_CASE]),
        "R-12": report("B-12", ["P-12"], "AR-V", "incompatible", ["CASE-STALE", "COLLECTION-DIFFERS", "INVALID-CASE", "NO-EXPECTATIONS"], [
            rcase("all-met", "passed", [], "evaluated", ALLMET_ALL, [CC(), CE()]),
            rcase("snapshot-incomplete", "invalid-submission", ["INVALID-CASE", "NO-EXPECTATIONS"], "invalid-case", [], [CC(), CE("invalid-case")]),
            rcase("visit-malformed", "incompatible", ["CASE-STALE"], None,
                  [nc("case:execution", "execution"), nc("f.veltry-step", "finding")], [])]),
    }


# ---------------------------------------------------------------- build and check


def pretty(doc):
    return json.dumps(doc, indent=2, ensure_ascii=False) + "\n"


def files():
    out = {"schematic-earlier.ppl.json": json.dumps(json.loads(raw(SCHEMATIC)), indent=1, ensure_ascii=False) + "\n",
           "configuration-both.json": pretty(CONFIG_BOTH)}
    for k, v in CASE_FILES.items():
        out[v] = pretty(CASES[k])
    for k, v in PRED.items():
        out[k + ".json"] = pretty(v)
    return out


def build(write):
    out = files()
    if write:
        os.makedirs(OUT, exist_ok=True)
        for name, text in out.items():
            with open(os.path.join(OUT, name), "w", encoding="utf-8") as fh:
                fh.write(text)
    for k, (cset, pred, program, configuration, targets) in BIND.items():
        BINDING[k] = binding(k.lower(), cset, pred, program, configuration, targets)
        out[k + ".json"] = pretty(BINDING[k])
    for k, v in ACTUAL.items():
        out[k + ".json"] = pretty(v)
    for k, v in reports().items():
        out[k + ".json"] = pretty(v)
    return out


def validate():
    """AV-A3's own checks on every input document. Input validity only: no outcome is involved."""
    problems = []

    def run(name, want, fn):
        try:
            fn()
            got = "valid"
        except a3.Refused as e:
            got = " ".join(str(x) for x in e.finding[:2] if x)
        ok = got == want
        problems.append(None if ok else name)
        print(f"{'ok  ' if ok else 'FAIL'} {name}: {got}" + ("" if ok else f" (expected {want})"))

    def structural_and_document(d):
        errs = a3.structural(a3.root(), a3.root()["$defs"][a3.def_name(d["formatVersion"])], d)
        if errs:
            raise a3.Refused("structural", *errs[0])
        a3.in_document(d)

    for k, v in CASE_FILES.items():
        run(v, "valid", lambda d=CASES[k]: structural_and_document(d))
    run("configuration-both.json", "valid", lambda: structural_and_document(CONFIG_BOTH))
    for k, p in PRED.items():
        cset = next(c for c, n in CASE_FILES.items() if n == p["cases"]["file"])
        manifest = MANIFEST[SOURCE_OF[cset]][0]
        want = "structural /provenance" if k == "P-08" else "valid"
        run(k + ".json", want, lambda p=p, cset=cset, manifest=manifest: (structural_and_document(p), a3.check_commitment(p, manifest, CASES[cset])))
    for k, (cset, pred, program, configuration, targets) in BIND.items():
        manifest = MANIFEST[SOURCE_OF[cset]][0]
        b = BINDING[k]
        run(k + ".json", BINDING_CHECK.get(k, "valid"), lambda b=b, cset=cset, pred=pred, program=program, configuration=configuration, manifest=manifest: (
            structural_and_document(b), a3.check_binding(b, manifest, CASES[cset], PRED[pred], [], raw(program), configuration)))
    return [p for p in problems if p]


if __name__ == "__main__":
    check = "--check" in sys.argv
    out = build(write=not check)
    if not check:
        for name in sorted(out):
            if name.startswith(("B-", "AR-", "R-")):
                with open(os.path.join(OUT, name), "w", encoding="utf-8") as fh:
                    fh.write(out[name])
    bad = validate()
    differ = []
    for name, text in sorted(out.items()):
        with open(os.path.join(OUT, name), encoding="utf-8") as fh:
            if fh.read() != text:
                differ.append(name)
    print(f"inputs valid as intended: {not bad}; files equal to this script: {not differ} {differ if differ else ''}")
    for k in sorted(PRED):
        print(k, fp(PRED[k])["sha256"])
    for k in sorted(BINDING):
        print(k, fp(BINDING[k])["sha256"])
    for k in sorted(ACTUAL):
        print(k, fp(ACTUAL[k])["sha256"], "execution", ACTUAL[k]["execution"]["fingerprint"]["sha256"])
    sys.exit(1 if bad or differ else 0)
