#!/usr/bin/env python3
"""AV-A4 Repair 5 focused controls. Committed with the expectations, BEFORE the corrected accounting (account5.py)
exists. It builds INPUTS and holds HAND-TYPED expected results; it never imports any accounting module.

  * CONTROLS: name -> (builder, expected projection). builder() returns (baseline, keys, original, retries), fresh
    on every call. The projection (see project_view in check-a4-r5.py, written later, and expectations.md §4) is
      {"outcome", "refused": [[attemptId, sequence, reasons], ...], "score": retry score or None,
       "pointers": sorted distinct JSON pointers of every refusal diagnostic}.
  * HIST_CONTROLS: recorded historical outputs with one deliberate edit each, and the expected verdict of the
    portable historical comparison (expectations.md §5).
  * FAULTS: F01-F08, each with the controls that must fail and how (expectations.md §6).

Inputs reuse the unedited Repair 4 builder (cases4.r2w: world R2-01 after a JSON round trip). All data are synthetic.
"""
import copy
import importlib.util
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
A4 = os.path.dirname(HERE)
_spec = importlib.util.spec_from_file_location("cases4_for_r5", os.path.join(A4, "repair-4", "cases4.py"))
c4 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(c4)

DUP, CONF = "ATTEMPT-ID-DUPLICATE", "ATTEMPT-ID-CONFLICT"
REC, REP, SEQ = "ATTEMPT-RECORD-INVALID", "RETRY-REPORT-INVALID", "ATTEMPT-SEQUENCE-INVALID"
F00 = "/report/cases/0/items/0/fields/0"   # established/applicability /decision/value (originally evaluated)
F10 = "/report/cases/1/items/0/fields/0"   # missing/applicability /decision/value (recovered from the retry)


def world():
    b, k, o, r = c4.r2w()
    return b, k, o, r


def lists(v, n):
    for _ in range(n):
        v = [v]
    return v


def dicts(v, n):
    for i in range(n):
        v = {"z": i, "k": v}
    return v


def reverse_all(v):
    """Every object's members in reverse order, at every level (used only on records nested < 100 levels)."""
    if isinstance(v, dict):
        return {k: reverse_all(v[k]) for k in reversed(list(v))}
    if isinstance(v, list):
        return [reverse_all(x) for x in v]
    return v


def set_field(rec, where, v, sides=("expected", "actual")):
    ci = 0 if where == F00 else 1
    f = rec["report"]["cases"][ci]["items"][0]["fields"][0]
    for s in sides:
        f[s] = v


def bad(r, aid="bad", seq=2):
    x = copy.deepcopy(r)
    x.update(attemptId=aid, sequence=seq)
    return x


def view(refused, score, pointers):
    return {"outcome": "ASSESSED", "refused": refused, "score": score, "pointers": sorted(pointers)}


# ---------------------------------------------------------------- R10: duplicate identity at supported depths

def r10_depth(n, rev):
    def build():
        b, k, o, r = world()
        set_field(r, F00, lists(0, n))
        t2 = copy.deepcopy(r)
        return b, k, o, [r, dict(reversed(t2.items())) if rev else t2]
    return build


def r10_pair(v1, v2, label=None, reverse=False):
    def build():
        b, k, o, r = world()
        t1, t2 = copy.deepcopy(r), copy.deepcopy(r)
        set_field(t1, F00, v1)
        set_field(t2, F00, v2)
        if label:
            t1["label"], t2["label"] = label
        return b, k, o, [t1, reverse_all(t2) if reverse else t2]
    return build


CONTROLS = {}
for n in (56, 57, 63, 64):
    CONTROLS[f"R10-{n}-SAME"] = (r10_depth(n, False), view([["a1", 1, [DUP]], ["a1", 1, [DUP]]], None, []))
    CONTROLS[f"R10-{n}-REV"] = (r10_depth(n, True), view([["a1", 1, [DUP]], ["a1", 1, [DUP]]], None, []))
CONTROLS["R10-NEST-REV"] = (r10_pair(dicts(0, 60), dicts(0, 60), reverse=True), view([["a1", 1, [DUP]], ["a1", 1, [DUP]]], None, []))
CONTROLS["R10-CONTENT"] = (r10_pair(dicts(0, 60), dicts(1, 60)), view([["a1", 1, [CONF]], ["a1", 1, [CONF]]], None, []))
CONTROLS["R10-TRUE1"] = (r10_pair(lists(True, 60), lists(1, 60)), view([["a1", 1, [CONF]], ["a1", 1, [CONF]]], None, []))
CONTROLS["R10-LABEL"] = (r10_pair(dicts(0, 60), dicts(0, 60), label=("first", "second")), view([["a1", 1, [DUP]], ["a1", 1, [DUP]]], None, []))
CONTROLS["R10-ARRAY"] = (r10_pair(lists([0, 1], 59), lists([1, 0], 59)), view([["a1", 1, [CONF]], ["a1", 1, [CONF]]], None, []))


# ---------------------------------------------------------------- R11: rejected inputs cannot abort accounting

def r11_sibling(v):
    def build():
        b, k, o, r = world()
        t = bad(r)
        set_field(t, F00, v, ("actual",))
        return b, k, o, [r, t]
    return build


def r11_dup_conflict():
    b, k, o, r = world()
    t = bad(r, aid="a1", seq=2)
    set_field(t, F00, lists(0, 5000), ("actual",))
    return b, k, o, [r, t]


def r11_dup_same(v):
    def build():
        b, k, o, r = world()
        x = bad(r)
        set_field(x, F00, v, ("actual",))
        y = bad(r)
        set_field(y, F00, v if isinstance(v, int) else lists(0, 5000), ("actual",))
        f = y["report"]["cases"][0]["items"][0]["fields"]
        f[0] = dict(reversed(list(f[0].items())))
        return b, k, o, [r, x, dict(reversed(list(y.items())))]
    return build


def r11_near():
    """Re-review 4's parser-accepted construction: an unknown member holding a 991-deep array, same attemptId as r."""
    import json
    b, k, o, r = world()
    t = dict(r, sequence=2, extra="deep")
    data = json.loads(json.dumps([r, t]).replace('"deep"', "[" * 991 + "0" + "]" * 991))
    return b, k, o, data


def r11_bound(n, with_sibling):
    def build():
        b, k, o, r = world()
        if not with_sibling:
            set_field(r, F10, lists(0, n))
            return b, k, o, [r]
        t = bad(r)
        set_field(t, F10, lists(0, n))
        return b, k, o, [r, t]
    return build


def r11_int(v):
    def build():
        b, k, o, r = world()
        set_field(r, F10, v)
        return b, k, o, [r]
    return build


CONTROLS["R11-DEEP5000"] = (r11_sibling(lists(0, 5000)), view([["bad", 2, [REP]]], "8/8", [F00 + "/actual"]))
CONTROLS["R11-DEEP20000"] = (r11_sibling(lists(0, 20000)), view([["bad", 2, [REP]]], "8/8", [F00 + "/actual"]))
CONTROLS["R11-INT"] = (r11_sibling(10 ** 5000), view([["bad", 2, [REP]]], "8/8", [F00 + "/actual"]))
CONTROLS["R11-NEAR"] = (r11_near, view([["a1", 1, [CONF]], ["a1", 2, [CONF, REC]]], None, ["/extra"]))
CONTROLS["R11-DUP-CONFLICT"] = (r11_dup_conflict, view([["a1", 1, [CONF]], ["a1", 2, [CONF, REP]]], None, [F00 + "/actual"]))
CONTROLS["R11-DUP-SAME"] = (r11_dup_same(lists(0, 5000)), view([["bad", 2, [DUP, REP]], ["bad", 2, [DUP, REP]]], "8/8", [F00 + "/actual"]))
CONTROLS["R11-DUP-SAME-INT"] = (r11_dup_same(10 ** 5000), view([["bad", 2, [DUP, REP]], ["bad", 2, [DUP, REP]]], "8/8", [F00 + "/actual"]))
CONTROLS["R11-BOUND64"] = (r11_bound(64, False), view([], "8/8", []))
CONTROLS["R11-BOUND65"] = (r11_bound(65, False), view([["a1", 1, [REP]]], None, [F10 + "/actual", F10 + "/expected"]))
CONTROLS["R11-BOUND65-SIBLING"] = (r11_bound(65, True), view([["bad", 2, [REP]]], "8/8", [F10 + "/actual", F10 + "/expected"]))
CONTROLS["R11-INT-SAFE"] = (r11_int(2 ** 53 - 1), view([], "8/8", []))
CONTROLS["R11-INT-NEG-SAFE"] = (r11_int(-(2 ** 53 - 1)), view([], "8/8", []))
CONTROLS["R11-INT-UNSAFE"] = (r11_int(2 ** 53), view([["a1", 1, [REP]]], None, [F10 + "/actual", F10 + "/expected"]))


# ---------------------------------------------------------------- R12: structural ownership of Unicode diagnostics

def r12_top(name, value="\ud800"):
    def build():
        b, k, o, r = world()
        t = bad(r)
        t[name] = value
        return b, k, o, [r, t]
    return build


def r12_edit(edit, sibling=True):
    def build():
        b, k, o, r = world()
        t = bad(r) if sibling else copy.deepcopy(r)
        edit(t)
        return b, k, o, ([r, t] if sibling else [t])
    return build


def _reason(t):
    t["report"]["cases"][0]["items"][0]["fields"][0]["reason"] = "\ud800"


def _report_member(name):
    def e(t):
        t["report"][name] = "\ud800"
    return e


def _seq(t):
    t["sequence"] = "\ud800"


def _supp(t):
    t["label"] = "\U0001F600"
    t["report"]["cases"][1]["items"][0]["fields"][0]["reason"] = "\U0001F600"


CONTROLS["R12-OTHER"] = (r12_top("other"), view([["bad", 2, [REC]]], "8/8", ["/other"]))
CONTROLS["R12-SLASH"] = (r12_top("report/abc"), view([["bad", 2, [REC]]], "8/8", ["/report~1abc"]))
CONTROLS["R12-COLON"] = (r12_top("report:foo"), view([["bad", 2, [REC]]], "8/8", ["/report:foo"]))
CONTROLS["R12-TILDE"] = (r12_top("report~foo"), view([["bad", 2, [REC]]], "8/8", ["/report~0foo"]))
CONTROLS["R12-BOTH"] = (r12_top("report~1/x"), view([["bad", 2, [REC]]], "8/8", ["/report~01~1x"]))
CONTROLS["R12-NAME-ENV"] = (r12_top("\ud800x", 1), view([["bad", 2, [REC]]], "8/8", [""]))
CONTROLS["R12-NAME-REP"] = (r12_edit(_report_member("\ud800x")), view([["bad", 2, [REP]]], "8/8", ["/report"]))
CONTROLS["R12-NESTED"] = (r12_edit(_reason), view([["bad", 2, [REP]]], "8/8", [F00 + "/reason"]))
CONTROLS["R12-NESTED-SLASH"] = (r12_edit(_report_member("x/y")), view([["bad", 2, [REP]]], "8/8", ["/report/x~1y"]))
CONTROLS["R12-SEQ"] = (r12_edit(_seq), view([["bad", "\ud800", [REC, SEQ]]], "8/8", ["/sequence"]))
CONTROLS["R12-SUPP"] = (r12_edit(_supp, sibling=False), view([], "8/8", []))

# Controls whose retries are permuted by the PERMUTE property (two or more retries).
GROUPS = {"R10": [n for n in CONTROLS if n.startswith("R10")], "R11": [n for n in CONTROLS if n.startswith("R11")],
          "R12": [n for n in CONTROLS if n.startswith("R12")]}


# ---------------------------------------------------------------- O1: portable historical comparison controls

R3_REF = os.path.join(A4, "repair-3", "runs", "run-final.txt")
R4_REF = os.path.join(A4, "repair-4", "runs", "run-final.txt")
REF_RUNTIME = ("v20.20.0", "3.12.3")   # the runtime recorded in both reference headers
OTHER = ("v24.12.0", "3.10.5")         # re-review 4's runtime
R4_HIST_LINE = "ok   HIST-R3: exit 1;"
R4_HIST_HDR_ONLY = "FAIL HIST-R3: output differs from artifacts/AV-A4/repair-3/runs/run-final.txt at line 1 (160 vs 160 lines)"
R4_SUMMARY_116 = ("check-a4-r4: 116/119 as predicted (93/95 checks, 22/23 faults, clean rerun 1/1); "
                  "not as predicted: ['SUBST-RETRY', 'HIST-R3', 'G09']")


def ref(kind):
    return open(R3_REF if kind == "r3" else R4_REF, encoding="utf-8").read()


def header(rt, opt=0):
    return f"node {rt[0]}; python {rt[1]}; optimize {opt}"


def with_header(text, line):
    lines = text.splitlines()
    return "\n".join([line] + lines[1:]) + "\n"


def sub_line(text, start, new):
    """Replace the single line starting with `start` (exactly one must exist)."""
    lines = text.splitlines()
    hits = [i for i, x in enumerate(lines) if x.startswith(start)]
    if len(hits) != 1:
        raise ValueError(f"{len(hits)} lines start with {start!r}")
    lines[hits[0]] = new
    return "\n".join(lines) + "\n"


def _r4_116(text, line=1):
    text = sub_line(text, R4_HIST_LINE, R4_HIST_HDR_ONLY.replace("at line 1", f"at line {line}"))
    return sub_line(text, "check-a4-r4: ", R4_SUMMARY_116)


def _times(text):
    return re.sub(r"\d+\.\d s", "999.9 s", text)


def _extra_fail_r3(text):
    text = sub_line(text, "ok   R3-01:", "FAIL R3-01:" + [x for x in text.splitlines() if x.startswith("ok   R3-01:")][0][len("ok   R3-01:"):])
    return sub_line(text, "check-a4-r3: ", "check-a4-r3: 147/152 as predicted (109/110 checks, 29/33 faults, 8/8 prerequisites, clean rerun 1/1)")


def _extra_fail_r4(text):
    old = [x for x in text.splitlines() if x.startswith("ok   R7-01:")][0]
    text = sub_line(text, "ok   R7-01:", "FAIL" + old[4:])
    return sub_line(text, "check-a4-r4: ", "check-a4-r4: 116/119 as predicted (93/95 checks, 22/23 faults, clean rerun 1/1); "
                    "not as predicted: ['R7-01', 'SUBST-RETRY', 'G09']")


def _subst(kind):
    def e(text):
        if kind == "r3":
            old = [x for x in text.splitlines() if x.startswith("ok   R3-01:")][0]
            return sub_line(text, "ok   R3-01:", old.replace("8/8", "7/8", 1) if "8/8" in old else old + " (changed)")
        old = [x for x in text.splitlines() if x.startswith("ok   MEMBER-ORDER:")][0]
        return sub_line(text, "ok   MEMBER-ORDER:", old.replace("75 named cases", "74 named cases"))
    return e


# name: (kind, builder(text) -> text, exit code, stderr, runtime the run reports, expected verdict)
# verdict: ("accept", label) or ("reject", None). Labels: exact | runtime-only | A-R4-HDR.
HIST_CONTROLS = {
    "H-REF-R3": ("r3", lambda t: t, 1, "", REF_RUNTIME, ("accept", "exact")),
    "H-REF-R4": ("r4", lambda t: t, 1, "", REF_RUNTIME, ("accept", "exact")),
    "H-RUNTIME-R3": ("r3", lambda t: with_header(t, header(OTHER)), 1, "", OTHER, ("accept", "runtime-only")),
    "H-RUNTIME-R4": ("r4", lambda t: with_header(t, header(OTHER)), 1, "", OTHER, ("accept", "runtime-only")),
    "H-R4-116": ("r4", lambda t: _r4_116(with_header(t, header(OTHER))), 1, "", OTHER, ("accept", "A-R4-HDR")),
    "H-R4-116-SAMEHDR": ("r4", lambda t: _r4_116(t), 1, "", REF_RUNTIME, ("reject", None)),
    "H-R4-116-LINE5": ("r4", lambda t: _r4_116(with_header(t, header(OTHER)), 5), 1, "", OTHER, ("reject", None)),
    "H-TIMING-R3": ("r3", _times, 1, "", REF_RUNTIME, ("accept", "exact")),
    "H-TIMING-R4": ("r4", _times, 1, "", REF_RUNTIME, ("accept", "exact")),
    "H-OPT-R3": ("r3", lambda t: with_header(t, header(REF_RUNTIME, 1)), 1, "", REF_RUNTIME, ("reject", None)),
    "H-OPT-R4": ("r4", lambda t: with_header(t, header(OTHER, 1)), 1, "", OTHER, ("reject", None)),
    "H-SUBST-R3": ("r3", _subst("r3"), 1, "", REF_RUNTIME, ("reject", None)),
    "H-SUBST-R4": ("r4", _subst("r4"), 1, "", REF_RUNTIME, ("reject", None)),
    "H-EXTRA-FAIL-R3": ("r3", _extra_fail_r3, 1, "", REF_RUNTIME, ("reject", None)),
    "H-EXTRA-FAIL-R4": ("r4", _extra_fail_r4, 1, "", REF_RUNTIME, ("reject", None)),
    "H-EXIT-R3": ("r3", lambda t: t, 0, "", REF_RUNTIME, ("reject", None)),
    "H-EXIT-R4": ("r4", lambda t: t, 2, "", REF_RUNTIME, ("reject", None)),
    "H-HDR-MISSING": ("r3", lambda t: "\n".join(t.splitlines()[1:]) + "\n", 1, "", REF_RUNTIME, ("reject", None)),
    "H-HDR-MALFORMED": ("r3", lambda t: with_header(t, "node 20.20.0; python 3.12.3; optimize 0"), 1, "", REF_RUNTIME, ("reject", None)),
    "H-HDR-EXTRA": ("r3", lambda t: with_header(t, header(REF_RUNTIME) + "; extra 1"), 1, "", REF_RUNTIME, ("reject", None)),
    "H-HDR-UNEXPECTED": ("r3", lambda t: with_header(t, header(OTHER)), 1, "", REF_RUNTIME, ("reject", None)),
    "H-STDERR-R3": ("r3", lambda t: t, 1, "Traceback (most recent call last):\n", REF_RUNTIME, ("reject", None)),
}


# ---------------------------------------------------------------- faults (expectations.md §6)
# name: {control: failure mode}. Every control not listed must pass under the fault. "wrong" = a wrong projection
# or verdict without an exception; otherwise the exception class name that the control must observe.
FAULTS = {
    "F01": {"R10-57-REV": "wrong", "R10-63-REV": "wrong", "R10-64-REV": "wrong", "R10-NEST-REV": "wrong", "R11-DUP-SAME": "wrong"},
    "F02": {"R10-CONTENT": "wrong", "R10-TRUE1": "wrong", "R10-ARRAY": "wrong"},
    "F03": {"R11-DEEP5000": "RecursionError", "R11-DEEP20000": "RecursionError", "R11-NEAR": "RecursionError",
            "R11-DUP-CONFLICT": "RecursionError", "R11-DUP-SAME": "RecursionError"},
    "F04": {"R11-INT": "ValueError", "R11-DUP-SAME-INT": "ValueError"},
    "F05": {"R12-COLON": "wrong"},
    "F06": {"R12-SLASH": "wrong", "R12-TILDE": "wrong", "R12-BOTH": "wrong", "R12-NESTED-SLASH": "wrong"},
    "F07": {"H-RUNTIME-R3": "wrong", "H-RUNTIME-R4": "wrong", "H-R4-116": "wrong"},
    "F08": {"H-SUBST-R3": "wrong", "H-SUBST-R4": "wrong", "H-R4-116-LINE5": "wrong"},
}


if __name__ == "__main__":
    print(f"controls {len(CONTROLS)} (R10 {len(GROUPS['R10'])}, R11 {len(GROUPS['R11'])}, R12 {len(GROUPS['R12'])}); "
          f"historical controls {len(HIST_CONTROLS)}; faults {len(FAULTS)}")
    for n, (kind, build, *_rest) in HIST_CONTROLS.items():
        build(ref(kind))  # every edit applies (sub_line raises otherwise)
    print("every historical-control edit applies")
