#!/usr/bin/env python3
"""AV-A4 Repair 5 checker. Written AFTER the expectations commit 1e56f1fb; it compares observations with the frozen
files (expectations.md, controls5.py) and never writes them. Run from anywhere (paths are absolute).

  python3 -B check-a4-r5.py                    full: controls, properties, R4-REG, faults F01-F08, clean rerun and the
                                               historical Repair 3 and Repair 4 checkers run fresh (about 25 min)
  python3 -B check-a4-r5.py --save-hist DIR    as above, and keep the historical outputs in DIR
  python3 -B check-a4-r5.py --hist-from DIR    as above, but compare historical outputs captured earlier in DIR
                                               (r3.out r3.err r3.exit r4.out r4.err r4.exit) instead of running them
  python3 -B check-a4-r5.py --quick            no historical comparison (development mode; not a verification result)

The historical checkers are always launched with `python3 -B` (optimization mode 0, as recorded). No `assert`.
"""
import ast
import copy
import importlib.util
import itertools
import json
import os
import platform
import re
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
A4 = os.path.dirname(HERE)
PACK = os.path.dirname(os.path.dirname(A4))


def load(name, path):
    s = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(s)
    s.loader.exec_module(m)
    return m


ctl = load("controls5", os.path.join(HERE, "controls5.py"))
ac = load("account5", os.path.join(HERE, "account5.py"))
r4 = load("check_a4_r4_for_r5", os.path.join(A4, "repair-4", "check-a4-r4.py"))  # unedited; main() is not run
HFAULT = None  # F07 / F08 (historical comparison switches)
HHITS = {}


def hhit(k):
    HHITS[k] = HHITS.get(k, 0) + 1


# ---------------------------------------------------------------- helpers (checker-owned; no accounting code)

def same(a, b):
    """Strict structural equality: same types, same dict member order, same list order (iterative)."""
    stack = [(a, b)]
    while stack:
        x, y = stack.pop()
        if type(x) is not type(y):
            return False
        if isinstance(x, dict):
            if list(x) != list(y):
                return False
            stack.extend((x[k], y[k]) for k in x)
        elif isinstance(x, list):
            if len(x) != len(y):
                return False
            stack.extend(zip(x, y))
        elif x != y:
            return False
    return True


def project_view(res):
    if res["outcome"] != "ASSESSED":
        return {"outcome": res["outcome"], "refused": [], "score": None, "pointers": sorted({d.split(": ", 1)[0] for d in res["diagnostics"]})}
    v = res["retry"]
    return {"outcome": "ASSESSED", "refused": [[e["attemptId"], e["sequence"], e["reasons"]] for e in res["refused"]],
            "score": None if v is None else v["measure"]["score"],
            "pointers": sorted({d.split(": ", 1)[0] for e in res["refused"] for d in e["diagnostics"]})}


# ---------------------------------------------------------------- O1: portable historical comparison

HDR = re.compile(r"node (v\d+\.\d+\.\d+); python (\d+\.\d+\.\d+); optimize (\d)")
TIMING = r"\d+\.\d s"
SPEC = {
    "r3": {"ref": ctl.R3_REF, "exit": 1, "faults": 33,
           "summary": "check-a4-r3: 148/152 as predicted (110/110 checks, 29/33 faults, 8/8 prerequisites, clean rerun 1/1)",
           "fails": ["fault F14", "fault F17", "fault F18", "fault F24"]},
    "r4": {"ref": ctl.R4_REF, "exit": 1, "faults": 23,
           "summary": "check-a4-r4: 117/119 as predicted (94/95 checks, 22/23 faults, clean rerun 1/1); not as predicted: ['SUBST-RETRY', 'G09']",
           "fails": ["SUBST-RETRY", "fault G09"]},
}
R3_FAULT = re.compile(r"(?:ok  |FAIL) fault F\d+: hits (\d+); intended (\d+)/(\d+) failing.*?; extra failing \[(.*)\]")
R4_FAULT = re.compile(r"(?:ok  |FAIL) fault G\d+: hits (\d+); detected (yes|NO);")


def norm(lines):
    return [re.sub(TIMING, "N s", x) for x in lines]


def first_diff(a, b):
    return next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), min(len(a), len(b)))


def hist_compare(kind, out, code, err, runtime):
    """(accepted, label, reasons). runtime = (node version, python version) the harness measured for this run."""
    sp = SPEC[kind]
    ref_lines = open(sp["ref"], encoding="utf-8").read().splitlines()
    ref_rt = HDR.fullmatch(ref_lines[0]).groups()[:2]
    lines = out.splitlines()
    why = []
    m = HDR.fullmatch(lines[0]) if lines else None
    if HFAULT == "F07":
        if lines and lines[0] != ref_lines[0]:
            if m is not None and m.group(3) == "0" and m.groups()[:2] == tuple(runtime):
                hhit("F07")  # a runtime-version-only header change rejected
            why.append("header differs from the reference header")
    elif m is None:
        why.append("missing or malformed runtime header" + (f" {ascii(lines[0][:80])}" if lines else ""))
    else:
        if m.groups()[:2] != tuple(runtime):
            why.append(f"header names node {m.group(1)} python {m.group(2)}, but the run used node {runtime[0]} python {runtime[1]}")
        if m.group(3) != "0":
            why.append(f"optimize {m.group(3)}, expected 0")
    differs = m is not None and m.groups()[:2] != ref_rt
    body, ref_body = norm(lines[1:]), norm(ref_lines[1:])
    alt = None
    if kind == "r4" and differs:
        alt = list(ref_body)
        i = next(j for j, x in enumerate(alt) if x.startswith(ctl.R4_HIST_LINE))
        alt[i] = ctl.R4_HIST_HDR_ONLY
        alt[-1] = ctl.R4_SUMMARY_116
    exact_ok, alt_ok = body == ref_body, alt is not None and body == alt
    if HFAULT == "F08":
        if not (exact_ok or alt_ok):
            hhit("F08")  # a substantive line difference ignored
        use_alt = alt is not None and bool(lines) and lines[-1] == ctl.R4_SUMMARY_116
    else:
        use_alt = alt_ok and not exact_ok
        if not (exact_ok or alt_ok):
            i = first_diff(body, ref_body)
            why.append(f"line {i + 2} differs from the reference ({len(lines)} vs {len(ref_lines)} lines)"
                       + f": {ascii(body[i][:100]) if i < len(body) else 'missing'}")
    want_summary = ctl.R4_SUMMARY_116 if use_alt else sp["summary"]
    want_fails = sorted(sp["fails"] + (["HIST-R3"] if use_alt else []))
    if code != sp["exit"]:
        why.append(f"exit {code}, expected {sp['exit']}")
    if err.strip():
        why.append(f"stderr {ascii(err.strip().splitlines()[-1][:100])}")
    if not lines or lines[-1] != want_summary:
        why.append(f"summary {ascii(lines[-1][:120]) if lines else 'missing'}")
    fails = sorted(re.match(r"FAIL (fault \S+?|[^:]+):", x).group(1) for x in lines if x.startswith("FAIL"))
    if fails != want_fails:
        why.append(f"failing lines {fails}, expected {want_fails}")
    if kind == "r3":
        fl = [R3_FAULT.match(x) for x in lines if re.match(r"(ok  |FAIL) fault F\d+:", x)]
        det = [f for f in fl if f is not None and int(f.group(1)) > 0 and (int(f.group(2)) > 0 or f.group(4).strip())]
        if len(fl) != sp["faults"] or len(det) != sp["faults"]:
            why.append(f"{len(det)}/{len(fl)} fault lines with hits and a failing check, expected {sp['faults']}/{sp['faults']}")
    else:
        fl = [R4_FAULT.match(x) for x in lines if re.match(r"(ok  |FAIL) fault G\d+:", x)]
        det = [f for f in fl if f is not None and int(f.group(1)) > 0 and f.group(2) == "yes"]
        camp = [x for x in lines if "fault campaign:" in x]
        if len(fl) != sp["faults"] or len(det) != sp["faults"] or len(camp) != 1 or f"detected {sp['faults']}/{sp['faults']}" not in camp[0]:
            why.append(f"{len(det)}/{len(fl)} detected fault lines, campaign {camp[:1]}")
    label = "A-R4-HDR" if use_alt else "runtime-only" if differs else "exact"
    return not why, (label if not why else None), why


def runtime_now():
    node = subprocess.run(["node", "--version"], capture_output=True, text=True).stdout.strip()
    return node, platform.python_version()


def hist_start():
    procs = {}
    for kind, rel in (("r3", "repair-3/check-a4-r3.py"), ("r4", "repair-4/check-a4-r4.py")):
        procs[kind] = subprocess.Popen([sys.executable, "-B", os.path.join(A4, rel)], cwd=PACK, stdout=subprocess.PIPE,
                                       stderr=subprocess.PIPE, text=True)
    return procs


def hist_collect(procs, src, save):
    got = {}
    for kind in ("r3", "r4"):
        if src:
            rd = lambda ext: open(os.path.join(src, f"{kind}.{ext}"), encoding="utf-8").read()
            got[kind] = (rd("out"), int(rd("exit").strip()), rd("err"))
        else:
            out, err = procs[kind].communicate()
            got[kind] = (out, procs[kind].returncode, err)
        if save:
            os.makedirs(save, exist_ok=True)
            for ext, v in zip(("out", "exit", "err"), (got[kind][0], f"{got[kind][1]}\n", got[kind][2])):
                with open(os.path.join(save, f"{kind}.{ext}"), "w", encoding="utf-8") as fh:
                    fh.write(v)
    return got


# ---------------------------------------------------------------- controls (run in clean and fault runs)

def run_control(name):
    """(ok, note, mode): mode None when ok, 'wrong' for a wrong projection, else the exception class name."""
    build, want = ctl.CONTROLS[name]
    try:
        got = project_view(ac.account(*build()))
    except Exception as e:  # recorded as the observed failure mode, never as success
        return False, f"raised {type(e).__name__}", type(e).__name__
    if got == want:
        r = got["refused"]
        return True, f"refused {ascii([(e[0], e[1] if isinstance(e[1], int) else ascii(e[1]), e[2]) for e in r])}; score {got['score']}; pointers {ascii(got['pointers'])}", None
    return False, f"got {ascii(got)[:400]} want {ascii(want)[:400]}", "wrong"


def run_hist_control(name):
    kind, build, code, err, rt, (verdict, label) = ctl.HIST_CONTROLS[name]
    try:
        ok, got_label, why = hist_compare(kind, build(ctl.ref(kind)), code, err, rt)
    except Exception as e:
        return False, f"raised {type(e).__name__}: {e}", type(e).__name__
    good = ok == (verdict == "accept") and (got_label == label)
    note = (f"accepted ({got_label})" if ok else f"rejected: {'; '.join(why)[:300]}")
    return good, note, None if good else "wrong"


def run_all(fault):
    global HFAULT
    ac.FAULT = fault if fault in ("F01", "F02", "F03", "F04", "F05", "F06") else None
    HFAULT = fault if fault in ("F07", "F08") else None
    ac.HITS.clear()
    HHITS.clear()
    out = {n: run_control(n) for n in ctl.CONTROLS}
    out.update({n: run_hist_control(n) for n in ctl.HIST_CONTROLS})
    hits = dict(ac.HITS)
    hits.update(HHITS)
    ac.FAULT, HFAULT = None, None
    return out, hits


# ---------------------------------------------------------------- clean-run-only checks

def props():
    """NO-EXCEPTION, NOMUTATE, PERMUTE, REPEAT, ORIG-FIXED, DIAG-SAFE over every control."""
    bad = {k: [] for k in ("NO-EXCEPTION", "NOMUTATE", "PERMUTE", "REPEAT", "ORIG-FIXED", "DIAG-SAFE")}
    calls = 0
    for name, (build, _) in ctl.CONTROLS.items():
        args, fresh = build(), build()
        try:
            res = ac.account(*args)
            calls += 1
            if not same(list(args), list(fresh)):
                bad["NOMUTATE"].append(name)
            again = ac.account(*build())
            calls += 1
            if not same(res, again):
                bad["REPEAT"].append(name)
            b, k, o, rs = build()
            for perm in itertools.permutations(range(len(rs))):
                calls += 1
                if not same(res, ac.account(b, k, o, [rs[i] for i in perm])):
                    bad["PERMUTE"].append(f"{name} {perm}")
                    break
            if res["outcome"] == "ASSESSED":
                b, k, o, _rs = build()
                calls += 1
                if not same(res["original"], ac.account(b, k, o, [])["original"]):
                    bad["ORIG-FIXED"].append(name)
            diags = list(res["diagnostics"]) + [d for e in res["refused"] for d in e["diagnostics"]]
            if any(not isinstance(d, str) or re.search("[\ud800-\udfff]", d) for d in diags) or not same(json.loads(json.dumps(res)), res):
                bad["DIAG-SAFE"].append(name)
        except Exception as e:
            bad["NO-EXCEPTION"].append(f"{name}: {type(e).__name__}")
    n = len(ctl.CONTROLS)
    return {k: (not v, (f"{n} controls ({calls} calls)" if not v else f"{len(v)} failing, first {ascii(v[:3])}")) for k, v in bad.items()}


REVIEWER_AFTER = (["[['ATTEMPT-ID-DUPLICATE'], ['ATTEMPT-ID-DUPLICATE']] None"] * 8 + ["[['RETRY-REPORT-INVALID']] 8/8"] * 2
                  + ["[['ATTEMPT-RECORD-INVALID']] 8/8"] * 3 + ["[['ATTEMPT-ID-CONFLICT'], ['ATTEMPT-ID-CONFLICT', 'ATTEMPT-RECORD-INVALID']] None"])


def check_reviewer():
    flags = ["-B"] + (["-O"] if sys.flags.optimize else [])
    p = subprocess.run([sys.executable] + flags + [os.path.join(HERE, "repro", "reviewer-r4-after.py")], cwd=PACK,
                       capture_output=True, text=True)
    got = p.stdout.splitlines()
    ok = p.returncode == 0 and got == REVIEWER_AFTER and not p.stderr.strip()
    return ok, (f"{len(got)} lines exactly as expected (exit 0)" if ok else f"exit {p.returncode}; got {ascii(got)[:300]}; stderr {ascii(p.stderr[-200:])}")


def check_encoder():
    def ref(v):
        return json.dumps(v, sort_keys=True, ensure_ascii=False, separators=(",", ":"))
    vals = []
    for cid in r4.NAMED:
        b, k, o, rs = r4.c.named4(cid)
        vals += [b, o] + list(rs)
    for n in (60, 500):
        vals += [ctl.lists(0, n), ctl.dicts(True, n), ctl.lists({"b": [1, 2.5, None], "a": "\u00e9\U0001F600"}, n)]
    bad, n = [], 0
    for v in vals:
        try:
            want = ref(v)
        except (TypeError, ValueError):
            continue
        n += 1
        if ac.scanon(v) != want:
            bad.append(n)
    return not bad, (f"{n} values: scanon equals json.dumps(sort_keys=True, ensure_ascii=False, separators=(',', ':'))"
                     if not bad else f"{len(bad)}/{n} differ")


FAULT_ONLY = {"observations_lenient", "replace_surrogates", "recursive_text", "depth_of", "ident_g22"}


def check_audit5():
    """AUDIT4's rules applied to account5.py, plus: no repr(), no recursion/digit-limit changes, no bare or broad
    exception handler, outside fault branches and fault-only helpers (which must be called only from fault code)."""
    src = open(os.path.join(HERE, "account5.py"), encoding="utf-8").read()
    tree = ast.parse(src)
    skip = set()

    def mark(node):
        for x in ast.walk(node):
            skip.add(id(x))
    for node in ast.walk(tree):
        if isinstance(node, ast.If) and any(isinstance(x, ast.Name) and x.id == "FAULT" for x in ast.walk(node.test)):
            for sub in [node.test] + node.body:
                mark(sub)
        if isinstance(node, ast.FunctionDef) and node.name in FAULT_ONLY:
            mark(node)
    found = []
    for node in ast.walk(tree):
        if isinstance(node, ast.Assert):
            found.append(f"line {node.lineno}: assert")
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id in FAULT_ONLY and id(node) not in skip:
            found.append(f"line {node.lineno}: fault-only {node.func.id}() called outside fault code")
        if id(node) in skip:
            continue
        if isinstance(node, ast.Compare):
            for op, right in zip(node.ops, node.comparators):
                if isinstance(op, (ast.Is, ast.IsNot)):
                    okc = isinstance(right, ast.Constant) and right.value in (None, True, False)
                    okt = isinstance(right, ast.Name) and right.id in ("int", "str", "bool", "dict", "list", "float")
                    if not (okc or okt):
                        found.append(f"line {node.lineno}: identity comparison")
        if isinstance(node, ast.Call):
            fn = node.func
            name = fn.id if isinstance(fn, ast.Name) else fn.attr if isinstance(fn, ast.Attribute) else ""
            if name in ("id", "repr", "setrecursionlimit", "set_int_max_str_digits"):
                found.append(f"line {node.lineno}: {name}()")
            for kw in node.keywords:
                if kw.arg == "errors" and not (isinstance(kw.value, ast.Constant) and kw.value.value == "surrogatepass"):
                    found.append(f"line {node.lineno}: errors= other than surrogatepass")
            if isinstance(fn, ast.Attribute) and fn.attr in ("encode", "decode") and len(node.args) >= 2:
                if not (isinstance(node.args[1], ast.Constant) and node.args[1].value == "surrogatepass"):
                    found.append(f"line {node.lineno}: lossy error handler")
        if isinstance(node, ast.ExceptHandler):
            t = node.type
            if t is None or (isinstance(t, ast.Name) and t.id in ("Exception", "BaseException")):
                found.append(f"line {node.lineno}: broad exception handler")
        if isinstance(node, ast.Constant) and isinstance(node.value, str) and ("<absent>" in node.value or "\ufffd" in node.value):
            found.append(f"line {node.lineno}: sentinel or replacement-character constant")
        if isinstance(node, (ast.Import, ast.ImportFrom)):
            names = [a.name for a in node.names] + ([node.module] if isinstance(node, ast.ImportFrom) and node.module else [])
            if "hashlib" in names:
                found.append(f"line {node.lineno}: hashlib")
    return not found, ("no assert, repr, id, identity use, limit change, broad handler, sentinel, lossy handler or hashlib "
                       "outside fault code" if not found else "; ".join(found))


def r4_recorded_subst_note():
    line = next(x for x in open(ctl.R4_REF, encoding="utf-8").read().splitlines() if x.startswith("FAIL SUBST-RETRY: "))
    return line[len("FAIL SUBST-RETRY: "):]


def check_r4_reg():
    """The unedited Repair 4 suite with its accounting bound to account5 (AUDIT4 and HIST-R3 excluded)."""
    saved = r4.ac
    r4.ac = ac
    try:
        out, hits, calls = r4.run_checks(None, True)
    finally:
        r4.ac = saved
        ac.FAULT = None
    names = [n for n in r4.EXPECTED["checks"] if n not in ("AUDIT4", "HIST-R3")]
    failing = [n for n in names if not out[n][0]]
    why = []
    if failing != ["SUBST-RETRY"]:
        why.append(f"failing {failing[:6]}")
    elif out["SUBST-RETRY"][1] != r4_recorded_subst_note():
        why.append("SUBST-RETRY note differs from the recorded D-R4-P1 note")
    if hits:
        why.append(f"hits {hits}")
    note = (f"{len(names) - len(failing)}/{len(names)} Repair 4 checks pass ({calls} calls); SUBST-RETRY fails with the recorded "
            f"D-R4-P1 note (5 of 6390); {out['R3-REG'][1]}")
    return not why, note if not why else "; ".join(why) + f"; first failing note {ascii(out[failing[0]][1][:200]) if failing else ''}"


# ---------------------------------------------------------------- main

def main(argv):
    quick = "--quick" in argv
    src = argv[argv.index("--hist-from") + 1] if "--hist-from" in argv else None
    save = argv[argv.index("--save-hist") + 1] if "--save-hist" in argv else None
    rt = runtime_now()
    print(f"node {rt[0]}; python {rt[1]}; optimize {sys.flags.optimize}", flush=True)
    procs = hist_start() if not (quick or src) else None
    lines = []

    def show(name, ok, note):
        lines.append((name, ok))
        print(f"{'ok  ' if ok else 'FAIL'} {name}: {note}".rstrip(), flush=True)  # no trailing blank after a cut note
    t = time.time()
    clean, hits0 = run_all(None)
    for n, (ok, note, _m) in clean.items():
        show(n, ok, note)
    if hits0:
        show("CLEAN-HITS", False, f"switch hits on the clean run {hits0}")
    for k, (ok, note) in props().items():
        show(k, ok, note)
    show("REVIEWER-AFTER", *check_reviewer())
    show("ENCODER-EQ", *check_encoder())
    show("AUDIT5", *check_audit5())
    show("R4-REG", *check_r4_reg())
    print(f"     clean checks: {time.time() - t:.1f} s", flush=True)
    fault_ok = []
    for f, pred in ctl.FAULTS.items():
        got, hits = run_all(f)
        failing = {n: m for n, (ok, _note, m) in got.items() if not ok}
        why = []
        if hits.get(f, 0) == 0:
            why.append("no hit")
        other = {h: x for h, x in hits.items() if h != f}
        if other:
            why.append(f"other switches hit {other}")
        for n, mode in pred.items():
            if n not in failing:
                why.append(f"{n} passed")
            elif failing[n] != mode:
                why.append(f"{n} failed by {failing[n]}, predicted {mode}")
        extra = sorted(set(failing) - set(pred))
        if extra:
            why.append(f"extra failing {extra}")
        fault_ok.append(not why)
        print(f"{'ok  ' if not why else 'FAIL'} fault {f}: hits {hits.get(f, 0)}; failing {sorted(failing)} "
              f"({', '.join(sorted(set(failing.values())))})" + ("" if not why else f"\n      {'; '.join(why)}"), flush=True)
    after, hits1 = run_all(None)
    rerun = not hits1 and json.dumps(sorted(after.items())) == json.dumps(sorted(clean.items()))
    show("CLEAN-RERUN", rerun, "control and historical-control results identical to the first clean run after the faults")
    hist_n = 0
    if not quick:
        got = hist_collect(procs, src, save)
        for kind, name in (("r3", "HIST-R3"), ("r4", "HIST-R4")):
            out, code, err = got[kind]
            ok, label, why = hist_compare(kind, out, code, err, rt)
            m = HDR.fullmatch(out.splitlines()[0]) if out else None
            hdr = f"header node {m.group(1)} python {m.group(2)} optimize {m.group(3)}" if m else "no header"
            show(name, ok, (f"{'captured' if src else 'fresh'} run accepted ({label}); {hdr}; exit {code}; {out.splitlines()[-1]}"
                            if ok else "; ".join(why)))
            hist_n += 1
    checks = [ok for _n, ok in lines]
    passed = sum(checks) + sum(fault_ok)
    total = len(checks) + len(fault_ok)
    bad = [n for n, ok in lines if not ok] + [f for f, ok in zip(ctl.FAULTS, fault_ok) if not ok]
    mode = " (--quick: development mode; not a verification result)" if quick else ""
    print(f"check-a4-r5: {passed}/{total} as predicted ({sum(checks)}/{len(checks)} checks incl. {hist_n} historical, "
          f"{sum(fault_ok)}/{len(fault_ok)} faults){mode}; not as predicted: {bad}")
    return 0 if passed == total else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
