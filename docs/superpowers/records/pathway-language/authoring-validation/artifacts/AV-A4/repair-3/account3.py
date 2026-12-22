#!/usr/bin/env python3
"""AV-A4 Repair 3 reference retry accounting. Written AFTER the expectations commit 0e285042 (expectations.md,
expected.json, world.py, oracle.py). It reads none of those files.

It implements AV-A4.md § Repair 3: a structural validation boundary applied to the original and every retry before
admission; admission over record positions (never object references); recovery only from genuine eligible
observations; equivalence on the full item observation; conflicts and inconsistencies preserved and the retry
view's score withheld (J-R2-1). It is a reference for the specification, not AV-B9.

It reuses the comparator contract constants of check-a4.py (reason ranks, verdict precedence, set members); that
file is not edited. Faults F01-F33 are switches read by the branch they name; each counts a hit only when the
defective behaviour differs from the correct one.
"""
import copy
import importlib.util
import json
import math
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location("check_a4_for_r3", os.path.join(os.path.dirname(HERE), "check-a4.py"))
ca = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(ca)
a3 = ca.a3

FAULT = None
HITS = {}


def hit(k):
    HITS[k] = HITS.get(k, 0) + 1


# ---------------------------------------------------------------- JSON helpers (safe on any input)

SAFE = 2 ** 53 - 1


def jsonable(v, depth=0):
    if depth > 64:
        return False
    if v is None or isinstance(v, (bool, str)):
        return True
    if isinstance(v, int):
        return True
    if isinstance(v, float):
        return math.isfinite(v)
    if isinstance(v, list):
        return all(jsonable(x, depth + 1) for x in v)
    if isinstance(v, dict):
        return all(isinstance(k, str) and jsonable(x, depth + 1) for k, x in v.items())
    return False


def scanon(v):
    """A deterministic canonical text for any input (JSON values exactly; anything else by type and repr)."""
    if jsonable(v):
        return json.dumps(v, sort_keys=True, ensure_ascii=False, separators=(",", ":"))
    return "!" + type(v).__name__ + ":" + repr(v)


def cu(s):
    return s.encode("utf-16-be", "surrogatepass")


def member(v, allowed):
    """`v in allowed` for any input: an unhashable value is never a member (no exception)."""
    return isinstance(v, str) and v in allowed


def is_int(v):
    return type(v) is int


ID_RE = re.compile(r"[A-Za-z][A-Za-z0-9._:-]*")
CASE_RE = re.compile(r"[A-Za-z][A-Za-z0-9._-]*")
HEX_RE = re.compile(r"[0-9a-f]{64}")


def valid_id(v):
    return isinstance(v, str) and len(v) <= 128 and ID_RE.fullmatch(v) is not None


def valid_case_id(v):
    return isinstance(v, str) and len(v) <= 128 and CASE_RE.fullmatch(v) is not None


def valid_target_id(v):
    return valid_id(v) and not v.startswith("ctx.")


def valid_seq(v):
    return is_int(v) and 0 <= v <= SAFE


# ---------------------------------------------------------------- contract constants

SCHEMES = {"execution": {"ppl-av-execution/1"}, "actualResults": {"ppl-av-actual-results/1", "ppl-av-actual-results/2"},
           "binding": {"ppl-av-binding/1"}, "predictions": {"ppl-av-predictions/1"}, "revision": {"ppl-av-prediction-revision/1"}}
ENVELOPE = {"attemptId", "sequence", "retryOf", "execution", "actualResults", "report", "label"}
REQUIRED = ["attemptId", "sequence", "retryOf", "execution", "actualResults", "report"]
REPORT_MEMBERS = {"formatVersion", "policy", "track", "inputs", "submission", "cases"}
INPUT_MEMBERS = {"binding", "predictions", "actualResults", "execution"}
CASE_MEMBERS = {"caseId", "verdict", "reasons", "class", "items", "untested"}
ITEM_MEMBERS = {"targetId", "declarationId", "kind", "scope", "from", "status", "fields"}
FIELD_MEMBERS = {"path", "class", "reason", "expected", "actual"}
UNTESTED_MEMBERS = {"output", "kind", "reason", "fields"}
VERDICTS = list(ca.VERDICTS)
KNOWN_CODES = set().union(*(codes for _, codes in ca.RANK))
SUBMISSION_ONLY = {"COLLECTION-DIFFERS", "RECOMMENDATION-NOT-EXPECTED", "NO-CASES"}
CLASSES = {"evaluated", "invalid-case", "configuration-error", "response-not-recorded", "not-compiled", "engine-defect", "limit-exceeded", "not-run"}
REPRODUCIBLE_NON_EVALUATED = {"invalid-case", "configuration-error", "response-not-recorded", "not-compiled"}
CLASS_CODE = {"engine-defect": "ENGINE-DEFECT", "limit-exceeded": "LIMIT-EXCEEDED", "not-run": "NOT-RUN"}
KINDS = {"compile", "execution", "finding", "predicate", "query", "recommendation", "unsupported"}
CASE_LEVEL = {"compile", "execution"}
SCOPES = {"exact", "value-only", "evidence-only", "need-only", "disposition-and-reason", "disposition-only", "outcome-only"}
STATUSES = {"matched", "mismatched", "missing-target", "missing-output", "unsupported", "not-evaluated", "not-compared"}
OBSERVED = {"matched", "mismatched", "missing-output", "missing-target", "unsupported"}
FIELD_CLASSES = {"matched", "mismatched", "untested", "unsupported"}
SETS = set(ca.SETS)
PRIMARY = ["case-withdrawn", "case-revised", "invalid", "incompatible", "unsupported", "missing-target", "not-evaluated", "missing-output", "mismatch", "match"]
ATTRIBUTION = dict(zip(PRIMARY, ["process", "process", "author", "process", "capability", "author", "external", "author", "author", "none"]))
NE = "not-evaluated"


def rank(code):
    return ca.rank_of(code)


def verdict_of(reasons):
    for v, codes in ca.RANK:
        if set(reasons) & codes:
            return v
    return "passed"


# ---------------------------------------------------------------- structural validation (§2.2)

def check_fp(v, role, at, diags):
    """True when v is a valid fingerprint of the role. Never compares anything."""
    if not isinstance(v, dict):
        diags.append(f"{at}: fingerprint must be an object")
        return False
    if FAULT == "F14" and set(v) == {"scheme", "sha256"} and v["scheme"] == "" and v["sha256"] == "":
        hit("F14")  # an empty fingerprint (empty scheme and empty digest) is accepted
        return True
    ok = True
    for m in sorted(set(v) - {"scheme", "sha256"}):
        diags.append(f"{at}/{m}: unknown member")
        ok = False
    s = v.get("scheme", None) if "scheme" in v else "<absent>"
    if s == "<absent>":
        diags.append(f"{at}/scheme: missing")
        ok = False
    elif not member(s, SCHEMES[role]):
        if FAULT == "F15" and isinstance(s, str) and s.strip():
            hit("F15")
        else:
            diags.append(f"{at}/scheme: unsupported for {role}")
            ok = False
    d = v.get("sha256") if "sha256" in v else "<absent>"
    if d == "<absent>":
        diags.append(f"{at}/sha256: missing")
        ok = False
    elif not isinstance(d, str) or HEX_RE.fullmatch(d) is None:
        if FAULT == "F16" and isinstance(d, str) and d.strip():
            hit("F16")
        else:
            diags.append(f"{at}/sha256: not 64 lower-case hexadecimal digits")
            ok = False
    return ok


def closed(obj, members, at, diags, required=None):
    for m in sorted((k for k in obj if not isinstance(k, str) or k not in members), key=lambda k: scanon(k)):
        diags.append(f"{at}/{m}: unknown member")
    for m in sorted(required if required is not None else members):
        if m not in obj:
            diags.append(f"{at}/{m}: missing")


def vocab_value(v, depth=0):
    """A field value: JSON without non-integer numbers or unsafe integers."""
    if depth > 64:
        return False
    if v is None or isinstance(v, (bool, str)):
        return True
    if is_int(v):
        return abs(v) <= SAFE
    if isinstance(v, list):
        return all(vocab_value(x, depth + 1) for x in v)
    if isinstance(v, dict):
        return all(isinstance(k, str) and vocab_value(x, depth + 1) for k, x in v.items())
    return False


def same_value(path, a, b):
    if isinstance(a, list) and isinstance(b, list) and path.rsplit("/", 1)[-1] in SETS:
        return sorted(map(a3.canonical, a)) == sorted(map(a3.canonical, b))
    return a3.canonical(a) == a3.canonical(b)


def validate_fields(fields, at, diags, untested_only=False):
    if not isinstance(fields, list):
        diags.append(f"{at}: must be an array")
        return []
    seen, out = set(), []
    for j, f in enumerate(fields):
        fa = f"{at}/{j}"
        if not isinstance(f, dict):
            diags.append(f"{fa}: must be an object")
            continue
        n = len(diags)
        closed(f, FIELD_MEMBERS, fa, diags)
        p = f.get("path")
        if not isinstance(p, str) or not (p == "" or p.startswith("/")):
            diags.append(f"{fa}/path: not a JSON pointer")
        elif p in seen:
            diags.append(f"{fa}/path: duplicate path")
        else:
            seen.add(p)
        if not member(f.get("class"), FIELD_CLASSES):
            diags.append(f"{fa}/class: unsupported value")
        if "reason" in f and f["reason"] is not None and not isinstance(f["reason"], str):
            diags.append(f"{fa}/reason: must be a string or null")
        for side in ("expected", "actual"):
            if side in f and not vocab_value(f[side]):
                diags.append(f"{fa}/{side}: not a vocabulary value")
        if len(diags) == n:
            if f["class"] == "matched" and (p == "" or f["expected"] is None or not same_value(p, f["expected"], f["actual"])):
                diags.append(f"{fa}: matched field whose expected and actual differ")
            elif f["class"] == "mismatched" and p != "" and f["expected"] is not None and f["actual"] is not None and same_value(p, f["expected"], f["actual"]):
                diags.append(f"{fa}: mismatched field whose expected and actual are equal")
            elif f["class"] == "mismatched" and f["expected"] is None and f["actual"] is None:
                diags.append(f"{fa}: mismatched field with neither side")
            elif f["class"] == "unsupported" and (p != "" or f["expected"] is not None or f["actual"] is not None):
                diags.append(f"{fa}: malformed unsupported field")
            elif untested_only and f["class"] != "untested":
                diags.append(f"{fa}/class: an untested entry holds only untested fields")
            out.append(f)
    return out


def validate_codes(v, at, diags):
    if not isinstance(v, list):
        diags.append(f"{at}: must be an array")
        return []
    out = []
    for j, c in enumerate(v):
        if not isinstance(c, str) or c not in KNOWN_CODES:
            diags.append(f"{at}/{j}: unknown reason code")
        elif c in out:
            diags.append(f"{at}/{j}: duplicate reason code")
        else:
            out.append(c)
    return out


def validate_item(it, at, case_reasons, cls, track, diags):
    if not isinstance(it, dict):
        diags.append(f"{at}: must be an object")
        return None
    n = len(diags)
    closed(it, ITEM_MEMBERS, at, diags)
    if not valid_target_id(it.get("targetId")):
        diags.append(f"{at}/targetId: invalid identifier")
    kind = it.get("kind")
    if not member(kind, KINDS):
        diags.append(f"{at}/kind: unsupported value")
    sc = it.get("scope", "<absent>")
    if sc != "<absent>" and not ((sc is None and kind == "unsupported") or (member(sc, SCOPES) and kind != "unsupported")):
        diags.append(f"{at}/scope: unsupported value")
    fr = it.get("from", "<absent>")
    if fr != "<absent>" and not ((track == "original" and fr == "baseline") or (track == "revised" and isinstance(fr, str) and fr.strip() == fr and fr)):
        diags.append(f"{at}/from: invalid for the track")
    st = it.get("status")
    if not member(st, STATUSES):
        diags.append(f"{at}/status: unsupported value")
    decl = it.get("declarationId", "<absent>")
    if decl != "<absent>" and decl is not None and not valid_id(decl):
        diags.append(f"{at}/declarationId: invalid identifier")
    fields = validate_fields(it.get("fields"), f"{at}/fields", diags) if "fields" in it else []
    if len(diags) > n:
        return None
    ranks = {rank(r) for r in case_reasons}
    classes = [f["class"] for f in fields]
    bad = None
    if st in ("not-evaluated", "not-compared"):
        if fields:
            bad = "an unevaluated item carries field evidence"
        elif not ranks & {1, 2, 3, 4}:
            bad = "an unevaluated item without a reason of rank 1-4"
    elif st == "matched":
        if "matched" not in classes or "mismatched" in classes or "unsupported" in classes:
            bad = "a matched item without matched field evidence"
    elif st == "mismatched":
        if "mismatched" not in classes or "unsupported" in classes or "MISMATCHED" not in case_reasons:
            bad = "a mismatched item without mismatched field evidence"
    elif st in ("missing-output", "missing-target"):
        code = "MISSING-OUTPUT" if st == "missing-output" else "MISSING-TARGET"
        if not fields or any(f["class"] != "mismatched" or f["actual"] is not None for f in fields) or code not in case_reasons:
            bad = f"a {st} item without its evidence"
    elif st == "unsupported":
        if classes != ["unsupported"] or "UNSUPPORTED" not in case_reasons:
            bad = "an unsupported item without its evidence"
    if bad is None and st in ("matched", "mismatched", "missing-output") and kind not in CASE_LEVEL:
        if not isinstance(decl, str):
            bad = "an observed item without a declaration"
        elif cls != "evaluated" and not (st == "missing-output" and cls in REPRODUCIBLE_NON_EVALUATED):
            bad = "an observed item in a case that was not evaluated"
    if bad:
        diags.append(f"{at}: {bad}")
        if bad == "an observed item in a case that was not evaluated":
            diags.append(f"{at.rsplit('/items/', 1)[0]}/class: {cls} does not admit the observed item")
        return None
    return it


def report_diagnostics(rep, at="/report", track_required=None):
    """Context-free structural and consistency validation of a comparison report (§2.2). Never raises."""
    diags = []
    if not isinstance(rep, dict):
        return [f"{at}: must be an object"]
    closed(rep, REPORT_MEMBERS, at, diags)
    if rep.get("formatVersion", "") != "ppl-av-comparison-report/1" and "formatVersion" in rep:
        diags.append(f"{at}/formatVersion: unsupported value")
    if "policy" in rep and rep.get("policy") != "ppl-av-comparison-policy/1":
        diags.append(f"{at}/policy: unsupported value")
    track = rep.get("track")
    if "track" in rep and not member(track, ("original", "revised")):
        diags.append(f"{at}/track: unsupported value")
    inp = rep.get("inputs")
    if "inputs" in rep:
        if not isinstance(inp, dict):
            diags.append(f"{at}/inputs: must be an object")
        else:
            closed(inp, INPUT_MEMBERS, f"{at}/inputs", diags)
            for m in ("binding", "actualResults", "execution"):
                if m in inp:
                    check_fp(inp[m], m, f"{at}/inputs/{m}", diags)
            if "predictions" in inp:
                ps = inp["predictions"]
                if not isinstance(ps, list) or not ps:
                    diags.append(f"{at}/inputs/predictions: must be a non-empty array")
                else:
                    for j, p in enumerate(ps):
                        check_fp(p, "predictions" if j == 0 else "revision", f"{at}/inputs/predictions/{j}", diags)
    cases = rep.get("cases")
    verdicts, all_reasons = [], []
    if "cases" in rep:
        if not isinstance(cases, list):
            diags.append(f"{at}/cases: must be an array")
        else:
            seen = set()
            for i, c in enumerate(cases):
                ca_ = f"{at}/cases/{i}"
                if not isinstance(c, dict):
                    diags.append(f"{ca_}: must be an object")
                    continue
                closed(c, CASE_MEMBERS, ca_, diags)
                cid = c.get("caseId")
                if not valid_case_id(cid):
                    diags.append(f"{ca_}/caseId: invalid identifier")
                elif cid in seen:
                    diags.append(f"{ca_}/caseId: duplicate case")
                else:
                    seen.add(cid)
                reasons = validate_codes(c.get("reasons"), f"{ca_}/reasons", diags) if "reasons" in c else []
                all_reasons.extend(reasons)
                if "verdict" in c and (not member(c["verdict"], VERDICTS) or c["verdict"] != verdict_of(reasons)):
                    diags.append(f"{ca_}/verdict: does not follow from the reasons")
                verdicts.append(c.get("verdict"))
                cls = c.get("class", "<absent>")
                if cls != "<absent>" and cls is not None and not member(cls, CLASSES):
                    diags.append(f"{ca_}/class: unsupported value")
                elif cls in CLASS_CODE and CLASS_CODE[cls] not in reasons:
                    diags.append(f"{ca_}/class: {cls} without {CLASS_CODE[cls]}")
                items = c.get("items")
                if "items" in c and not isinstance(items, list):
                    diags.append(f"{ca_}/items: must be an array")
                    items = []
                items = items or []
                tseen = set()
                for j, it in enumerate(items):
                    ok = validate_item(it, f"{ca_}/items/{j}", reasons, None if cls == "<absent>" else cls, track, diags)
                    if isinstance(it, dict) and isinstance(it.get("targetId"), str):
                        if it["targetId"] in tseen:
                            diags.append(f"{ca_}/items/{j}/targetId: duplicate target")
                        tseen.add(it["targetId"])
                    if ok is not None:
                        st = it["status"]
                        if cls is None and st not in ("not-evaluated", "not-compared"):
                            diags.append(f"{ca_}/items/{j}: an observed item in a case with no class")
                            diags.append(f"{ca_}/class: null with an observed item")
                        if cls == "evaluated" and st in ("not-evaluated", "not-compared"):
                            diags.append(f"{ca_}/items/{j}: an unevaluated item in an evaluated case")
                            diags.append(f"{ca_}/class: evaluated with an unevaluated item")
                        if st == "missing-output" and it["kind"] not in CASE_LEVEL and cls in REPRODUCIBLE_NON_EVALUATED:
                            if not any(isinstance(x, dict) and x.get("kind") in CASE_LEVEL and x.get("status") == "matched" for x in items):
                                diags.append(f"{ca_}/items/{j}: missing output in a non-evaluated case the author did not expect")
                un = c.get("untested")
                if "untested" in c:
                    if not isinstance(un, list):
                        diags.append(f"{ca_}/untested: must be an array")
                    else:
                        for j, u in enumerate(un):
                            ua = f"{ca_}/untested/{j}"
                            if not isinstance(u, dict):
                                diags.append(f"{ua}: must be an object")
                                continue
                            closed(u, UNTESTED_MEMBERS, ua, diags)
                            for m in ("output", "kind", "reason"):
                                if m in u and not isinstance(u[m], str):
                                    diags.append(f"{ua}/{m}: must be a string")
                            if "fields" in u:
                                validate_fields(u["fields"], f"{ua}/fields", diags, untested_only=True)
    sub = rep.get("submission")
    if "submission" in rep:
        sa = f"{at}/submission"
        if not isinstance(sub, dict):
            diags.append(f"{sa}: must be an object")
        else:
            closed(sub, {"verdict", "reasons", "cases"}, sa, diags)
            sreasons = validate_codes(sub.get("reasons"), f"{sa}/reasons", diags) if "reasons" in sub else []
            if "reasons" in sub and isinstance(sub["reasons"], list):
                extra = set(sreasons) - set(all_reasons)
                if extra - SUBMISSION_ONLY or not set(all_reasons) <= set(sreasons):
                    diags.append(f"{sa}/reasons: not the union of the case reasons")
                    diags.append(f"{at}/cases: case reasons do not match {sa}/reasons")
            if "verdict" in sub and (not member(sub["verdict"], VERDICTS) or sub["verdict"] != verdict_of(sreasons)):
                diags.append(f"{sa}/verdict: does not follow from the reasons")
            counts = sub.get("cases")
            if "cases" in sub:
                if not isinstance(counts, dict):
                    diags.append(f"{sa}/cases: must be an object")
                else:
                    closed(counts, set(VERDICTS), f"{sa}/cases", diags)
                    for v in VERDICTS:
                        if v in counts and (not is_int(counts[v]) or counts[v] != sum(1 for x in verdicts if x == v)):
                            diags.append(f"{sa}/cases/{v}: does not count the case verdicts")
                            if is_int(counts[v]):
                                diags.append(f"{at}/cases: case verdicts do not match {sa}/cases")
    if track_required is not None and track != track_required and member(track, ("original", "revised")):
        diags.append(f"{at}/track: must be {track_required}")
    return diags


def baseline_diagnostics(rep, keys, at="/report"):
    """Every baseline key exactly once and nothing else (the report is context-free valid)."""
    want = {tuple(k) for k in keys}
    seen, diags = set(), []
    where = {c["caseId"]: i for i, c in enumerate(rep["cases"])}
    for i, c in enumerate(rep["cases"]):
        for j, it in enumerate(c["items"]):
            k = (c["caseId"], it["targetId"])
            if k not in want:
                diags.append(f"{at}/cases/{i}/items/{j}: not a baseline item")
            seen.add(k)
    for k in sorted(want - seen, key=lambda k: (cu(k[0]), cu(k[1]))):
        loc = f"{at}/cases/{where[k[0]]}/items" if k[0] in where else f"{at}/cases"
        diags.append(f"{loc}: baseline item {k[0]} {k[1]} missing")
    return diags


def r2_coverage(rep, keys):
    """Repair 2's weaker report checks (used only under F17/F18)."""
    if not isinstance(rep, dict):
        return ["report not an object"]
    d = []
    inp = rep.get("inputs") if isinstance(rep.get("inputs"), dict) else {}
    if rep.get("policy") is None or rep.get("track") is None or any(inp.get(m) is None for m in INPUT_MEMBERS):
        d.append("identity member absent")
    cases = rep.get("cases") or []
    found = {}
    for c in cases if isinstance(cases, list) else []:
        if not isinstance(c, dict):
            continue
        its = c.get("items", [])
        for i in its if isinstance(its, list) else []:
            if isinstance(i, dict):
                k = (scanon(c.get("caseId")), scanon(i.get("targetId")))
                found[k] = found.get(k, 0) + 1
    want = {(scanon(a), scanon(b)) for a, b in keys}
    if set(found) != want or any(v != 1 for v in found.values()):
        d.append("baseline coverage")
    return d


# ---------------------------------------------------------------- the record envelope

def validate_record(rec, is_original):
    """Returns (codes, diagnostics, facts). facts: id, seq, retryOf (each None when invalid), declared fingerprints
    (None when invalid), report (the dict when context-free valid, else None)."""
    codes, diags = set(), []
    facts = {"id": None, "seq": None, "retryOf": None, "execution": None, "actualResults": None, "report": None, "reportCF": None}
    if not isinstance(rec, dict):
        return {"ATTEMPT-RECORD-INVALID"}, [": record must be an object"], facts
    if FAULT == "F29" and "label" in rec:
        hit("F29")
        rec.pop("label")
    for m in sorted((k for k in rec if not isinstance(k, str) or k not in ENVELOPE), key=scanon):
        codes.add("ATTEMPT-RECORD-INVALID")
        diags.append(f"/{m}: unknown member")
    for m in REQUIRED:
        if m not in rec:
            codes.add("ATTEMPT-RECORD-INVALID")
            diags.append(f"/{m}: missing")
            if m == "sequence":
                codes.add("ATTEMPT-SEQUENCE-INVALID")
            elif m == "retryOf" and not is_original:
                codes.add("RETRY-LINK-MISSING")
            elif m == "report":
                codes.add("ATTEMPT-REPORT-MISSING")
    if "attemptId" in rec:
        if valid_id(rec["attemptId"]):
            facts["id"] = rec["attemptId"]
        else:
            codes.add("ATTEMPT-RECORD-INVALID")
            diags.append("/attemptId: invalid identifier")
    if "sequence" in rec:
        if valid_seq(rec["sequence"]):
            facts["seq"] = rec["sequence"]
        else:
            codes.add("ATTEMPT-SEQUENCE-INVALID")
            diags.append("/sequence: not a non-negative JSON integer")
    if "retryOf" in rec:
        ro = rec["retryOf"]
        if is_original:
            if ro is not None:
                codes.add("ATTEMPT-RECORD-INVALID")
                diags.append("/retryOf: must be null for the original")
        elif ro is None:
            codes.add("RETRY-LINK-MISSING")
        elif valid_id(ro):
            facts["retryOf"] = ro
        else:
            codes.add("ATTEMPT-RECORD-INVALID")
            diags.append("/retryOf: invalid identifier")
    if "label" in rec and not isinstance(rec["label"], str):
        codes.add("ATTEMPT-RECORD-INVALID")
        diags.append("/label: must be a string")
    for m in ("execution", "actualResults"):
        if m in rec:
            if check_fp(rec[m], m, f"/{m}", diags):
                facts[m] = rec[m]
            else:
                codes.add("ATTEMPT-RECORD-INVALID")
    if "report" in rec:
        rep = rec["report"]
        if rep is None:
            codes.add("ATTEMPT-REPORT-MISSING")
        else:
            rd = report_diagnostics(rep)
            if FAULT == "F29" and isinstance(rep, dict) and isinstance(rep.get("cases"), list) and len(rep["cases"]) > 1:
                hit("F29")
                rep["cases"].reverse()
            if rd:
                codes.add("RETRY-REPORT-INVALID")
                diags.extend(rd)
            else:
                facts["reportCF"] = rep
    return codes, diags, facts


def validate_original(orig, baseline, keys):
    codes, diags, facts = validate_record(orig, True)
    rep = facts["reportCF"]
    if FAULT == "F17" and isinstance(orig, dict) and isinstance(orig.get("report"), dict):
        # Repair 2's original checks only: declared identity, track, baseline, coverage
        full = list(diags)
        r = orig["report"]
        inp = r.get("inputs") if isinstance(r.get("inputs"), dict) else {}
        diags = [d for d in diags if not d.startswith("/report")]
        if orig.get("execution") != inp.get("execution") or orig.get("actualResults") != inp.get("actualResults"):
            diags.append("/report/inputs: declared identity contradicts the report")
        if r.get("track") != "original":
            diags.append("/report/track: must be original")
        if inp.get("predictions") != [baseline]:
            diags.append("/report/inputs/predictions: not the baseline")
        if r2_coverage(r, keys) and "baseline coverage" in r2_coverage(r, keys):
            diags.append("/report/cases: baseline coverage")
        if diags != full:
            hit("F17")
        return diags, (r if not diags else None)
    if rep is not None:
        inp = rep["inputs"]
        if rep["track"] != "original":
            diags.append("/report/track: must be original")
        if facts["execution"] is not None and facts["execution"] != inp["execution"]:
            diags.append("/execution: contradicts /report/inputs/execution")
        if facts["actualResults"] is not None and facts["actualResults"] != inp["actualResults"]:
            diags.append("/actualResults: contradicts /report/inputs/actualResults")
        if inp["predictions"] != [baseline]:
            diags.append("/report/inputs/predictions: not exactly the locked baseline")
        diags.extend(baseline_diagnostics(rep, keys))
    if FAULT == "F13" and isinstance(orig, dict):
        inp = orig.get("report", {}).get("inputs", {}) if isinstance(orig.get("report"), dict) and isinstance(orig["report"].get("inputs"), dict) else None
        if inp is not None:
            for m in ("execution", "actualResults"):
                if m not in orig and m not in inp:
                    before = len(diags)
                    diags = [d for d in diags if d not in (f"/{m}: missing", f"/report/inputs/{m}: missing")]
                    if len(diags) != before:
                        hit("F13")
            if not diags and isinstance(orig.get("report"), dict):
                rep = orig["report"]
    ok = not diags and rep is not None
    if FAULT == "F30" and not ok and isinstance(orig, dict) and isinstance(orig.get("report"), dict):
        hit("F30")
        return [], orig["report"]
    return diags, (rep if ok else None)


# ---------------------------------------------------------------- observations, eligibility, primary

def key_of(c, t):
    if FAULT == "F32":
        hit("F32")
        return c + "." + t
    return (c, t)


def primary_of(status, ranks):
    """Repair 1 R5 precedence with D-R3-1: every item of a rank-4 case (no rank 1-3) is not-evaluated, external,
    unless binding-determined (unsupported, missing-target)."""
    if ranks & {1, 3}:
        return "invalid"
    if 2 in ranks:
        return "incompatible"
    if status == "unsupported":
        return "unsupported"
    if status == "missing-target":
        return "missing-target"
    if 4 in ranks:
        if FAULT == "F31" and status in ("matched", "mismatched", "missing-output"):
            hit("F31")
            return {"missing-output": "missing-output", "mismatched": "mismatch", "matched": "match"}[status]
        return NE
    return {"missing-output": "missing-output", "mismatched": "mismatch", "matched": "match"}.get(status, NE)


def norm_value(path, v):
    if isinstance(v, list) and path.rsplit("/", 1)[-1] in SETS:
        return sorted(v, key=a3.canonical)
    return v


def observation_value(obs):
    fields = {}
    for f in obs["item"]["fields"]:
        p = f["path"]
        entry = {"class": f["class"], "reason": f["reason"], "expected": norm_value(p, f["expected"]), "actual": norm_value(p, f["actual"])}
        if FAULT == "F10":
            entry = {"class": f["class"], "reason": f["reason"]}
        fields[p] = entry
    return {"status": obs["item"]["status"], "class": obs["class"], "fields": fields}


def equivalent(a, b):
    if FAULT == "F09":
        same = a["primary"] == b["primary"]
        if same != (observation_value(a) == observation_value(b)):
            hit("F09")
        return same
    va, vb = observation_value(a), observation_value(b)
    if FAULT == "F10":
        full = {"status": a["item"]["status"], "class": a["class"]} == {"status": b["item"]["status"], "class": b["class"]}
        if va == vb and full and any(f.get("expected") != g.get("expected") or f.get("actual") != g.get("actual")
                                     for f, g in [(x, y) for p in a["item"]["fields"] for x in [p] for y in b["item"]["fields"] if y["path"] == p["path"]]):
            hit("F10")
    return va == vb


def differences(a, b):
    va, vb = observation_value(a), observation_value(b)
    out = []
    if va["status"] != vb["status"]:
        out.append("#status")
    if va["class"] != vb["class"]:
        out.append("#class")
    for p in sorted(set(va["fields"]) | set(vb["fields"]), key=cu):
        if va["fields"].get(p) != vb["fields"].get(p):
            out.append(p)
    return out


def g(d, *path):
    """A member path of a JSON value, or None (used where a fault switch lets an unvalidated report through)."""
    for p in path:
        if not isinstance(d, dict) or p not in d:
            return None
        d = d[p]
    return d


def sfp(rep):
    try:
        return a3.fingerprint(rep)
    except Exception:  # reachable only under a fault switch that lets an unvalidated report through
        import hashlib
        return {"scheme": "unreadable", "sha256": hashlib.sha256(scanon(rep).encode()).hexdigest()}


LENIENT = ("F13", "F17", "F18", "F30")


def observations_lenient(rep, keys):
    """Only under the validation-skipping faults: every item that can be read is observed; nothing raises."""
    try:
        out = observations(rep, keys)
        for ob in out.values():
            differences(ob, ob)
        return out
    except Exception:
        pass
    out = {}
    cases = g(rep, "cases") if isinstance(g(rep, "cases"), list) else []
    for c in cases:
        try:
            one = observations({"cases": [c], "submission": {"reasons": []}}, keys)
            for ob in one.values():
                differences(ob, ob)
            out.update(one)
        except Exception:
            continue
    return out


def filled(obs, kk):
    for k in kk:
        if k not in obs:
            obs[k] = {"item": {"status": NE, "fields": []}, "class": None, "primary": NE, "attribution": "external", "eligible": False, "ineligibleReasons": []}
    return obs


def observations(rep, keys):
    """{key: observation} for a validated report. An observation is eligible only when its case has no reason of
    rank 1-4 and its status is an observed status (§3)."""
    case_reasons = {x for c in rep["cases"] for x in c["reasons"]}
    sub_only = [x for x in rep["submission"]["reasons"] if x not in case_reasons and rank(x) <= 2]
    want = {key_of(*k) for k in keys}
    out = {}
    for c in rep["cases"]:
        reasons = list(c["reasons"]) + sub_only
        ranks = {rank(r) for r in reasons}
        for it in c["items"]:
            k = key_of(c["caseId"], it["targetId"])
            if k not in want:
                continue
            st = it["status"]
            prim = primary_of(st, ranks)
            eligible = not (ranks & {1, 2, 3, 4}) and st in OBSERVED
            if FAULT == "F01":
                alt = prim != NE and st in STATUSES
                if alt != eligible:
                    hit("F01")
                eligible = alt
            elif FAULT == "F02":
                alt = not (ranks & {2, 4}) and (st in OBSERVED or bool(ranks & {1, 3}))
                if alt != eligible:
                    hit("F02")
                eligible = alt
            elif FAULT == "F03":
                alt = not (ranks & {1, 3, 4}) and (st in OBSERVED or 2 in ranks)
                if alt != eligible:
                    hit("F03")
                eligible = alt
            if FAULT == "F05" and eligible and c["class"] != "evaluated":
                hit("F05")
                eligible = False
            ineligible = sorted((r for r in reasons if rank(r) <= 4), key=cu)
            out[k] = {"caseId": c["caseId"], "targetId": it["targetId"], "item": it, "class": c["class"], "primary": prim,
                      "attribution": ATTRIBUTION[prim], "eligible": eligible, "ineligibleReasons": [] if eligible else ineligible}
    return out


# ---------------------------------------------------------------- measures

def measure(prims, withheld=(), claimed=True):
    counts = {p: 0 for p in PRIMARY}
    for p in prims:
        counts[p] += 1
    d = len(prims)
    ne = counts[NE]
    status = "empty" if d == 0 else "complete" if ne == 0 else "not-evaluated" if ne == d else "partial"
    diag = f"{counts['match']}/{d}" if status == "complete" else None
    withheld = sorted(withheld)
    return {"denominator": d, "counts": counts, "numerator": counts["match"], "status": status, "diagnosticScore": diag,
            "score": diag if not withheld else None, "withheld": withheld, "claimed": claimed and not withheld,
            "engineDefectEvidence": bool(withheld)}


# ---------------------------------------------------------------- accounting

def invalid_outcome(outcome, diags):
    return {"outcome": outcome, "diagnostics": sorted(set(diags)), "original": None, "refused": [], "retry": None}


def account(baseline, keys, original, retries):
    """AV-A4.md § Repair 3. Never raises for JSON-compatible input."""
    diags = []
    if not check_fp(baseline, "predictions", "/baseline", diags):
        pass
    if not isinstance(keys, list) or not keys:
        diags.append("/keys: must be a non-empty array")
        keys = []
    good = []
    for i, k in enumerate(keys):
        if not (isinstance(k, list) and len(k) == 2 and valid_case_id(k[0]) and valid_target_id(k[1])):
            diags.append(f"/keys/{i}: not a [caseId, targetId] pair")
        elif [k[0], k[1]] in good:
            diags.append(f"/keys/{i}: duplicate baseline item")
        else:
            good.append([k[0], k[1]])
    if not isinstance(retries, list):
        diags.append("/retries: must be an array")
    if diags:
        return invalid_outcome("ACCOUNTING-INPUT-INVALID", diags)
    keys = sorted(good, key=lambda k: (cu(k[0]), cu(k[1])))
    odiags, orep = validate_original(original, baseline, keys)
    if odiags or orep is None:
        return invalid_outcome("ORIGINAL-INVALID", odiags or ["/report: invalid"])
    oid, oseq = g(original, "attemptId"), g(original, "sequence")
    kk = [key_of(*k) for k in keys]
    if FAULT in LENIENT:
        orig_obs = filled(observations_lenient(orep, keys), kk)
        oseq = oseq if is_int(oseq) else 0
    else:
        orig_obs = observations(orep, keys)
    orig_meas = measure([orig_obs[k]["primary"] for k in kk])
    has_ne = any(orig_obs[k]["primary"] == NE for k in kk)
    n = len(retries)
    checked = [validate_record(r, False) for r in retries]
    reasons = [set(c[0]) for c in checked]
    rdiags = [list(c[1]) for c in checked]
    facts = [c[2] for c in checked]
    dropped = set()
    if FAULT == "F22":
        last = {}
        for i in range(n):
            if facts[i]["id"] is not None:
                last[facts[i]["id"]] = i
        dropped = {i for i in range(n) if facts[i]["id"] is not None and last[facts[i]["id"]] != i}
        if dropped:
            hit("F22")

    def ident(rec):
        if isinstance(rec, dict) and FAULT != "F33":
            return scanon({k: v for k, v in rec.items() if k != "label"})
        if FAULT == "F33" and isinstance(rec, dict) and "label" in rec:
            hit("F33")
        return scanon(rec)
    for i in range(n):
        if i in dropped:
            continue
        f = facts[i]
        if f["id"] is not None:
            group = [original] if f["id"] == oid else []
            others = [j for j in range(n) if j != i and j not in dropped and facts[j]["id"] == f["id"]]
            if FAULT == "F21":
                kept = [j for j in others if retries[j] is not retries[i]]
                if len(kept) != len(others):
                    hit("F21")
                others = kept
            group += [retries[j] for j in others]
            if group:
                same = all(ident(x) == ident(retries[i]) for x in group)
                reasons[i].add("ATTEMPT-ID-DUPLICATE" if same else "ATTEMPT-ID-CONFLICT")
        if f["seq"] is not None:
            if not f["seq"] > oseq:
                reasons[i].add("ATTEMPT-SEQUENCE-INVALID")
                rdiags[i].append("/sequence: not after the original")
            elif any(j != i and j not in dropped and facts[j]["seq"] == f["seq"] and scanon(facts[j]["id"] if facts[j]["id"] is not None else
                     (retries[j].get("attemptId") if isinstance(retries[j], dict) else None)) != scanon(f["id"] if f["id"] is not None else retries[i].get("attemptId"))
                     for j in range(n)):
                if FAULT == "F23":
                    hit("F23")
                else:
                    reasons[i].add("ATTEMPT-SEQUENCE-DUPLICATE")
        ro = f["retryOf"]
        if FAULT == "F19" and ro is None and isinstance(retries[i], dict) and retries[i].get("retryOf") is not None:
            hit("F19")
            ro = retries[i]["retryOf"]
            _ = ro in {x.get("attemptId") for x in retries if isinstance(x, dict) and isinstance(x.get("attemptId"), str)}
        if ro is not None:
            if f["id"] is not None and ro == f["id"]:
                reasons[i].add("RETRY-SELF-REFERENCE")
            elif ro != oid:
                known = {facts[j]["id"] for j in range(n) if j != i and facts[j]["id"] is not None}
                reasons[i].add("RETRY-LINK-INVALID" if ro in known else "RETRY-ORIGINAL-UNKNOWN")
        if not has_ne:
            reasons[i].add("RETRY-NOT-PERMITTED")
        rep = f["reportCF"]
        if FAULT == "F20" and isinstance(retries[i], dict) and retries[i].get("report") is not None and not isinstance(retries[i]["report"], dict):
            hit("F20")
            retries[i]["report"].get("inputs")
        if FAULT == "F18" and isinstance(retries[i], dict) and isinstance(retries[i].get("report"), dict):
            raw = retries[i]["report"]
            weak = r2_coverage(raw, keys)
            if "RETRY-REPORT-INVALID" in reasons[i] and not weak:
                hit("F18")
                reasons[i].discard("RETRY-REPORT-INVALID")
                rep = raw
                facts[i]["reportCF"] = raw
        if rep is None:
            continue
        cov = baseline_diagnostics(rep, keys) if FAULT != "F18" else []
        if cov:
            reasons[i].add("RETRY-REPORT-INVALID")
            rdiags[i].extend(cov)
        inp = rep.get("inputs", {}) if isinstance(rep.get("inputs"), dict) else {}
        for m in ("execution", "actualResults"):
            if f[m] is not None and inp.get(m) != f[m]:
                reasons[i].add("ATTEMPT-REPORT-CONTRADICTS")
        if inp.get("execution") != g(orep, "inputs", "execution"):
            reasons[i].add("RETRY-INPUTS-DIFFER")
        if rep.get("policy") != g(orep, "policy"):
            reasons[i].add("RETRY-POLICY-DIFFERS")
        if rep.get("track") != "original":
            reasons[i].add("RETRY-TRACK-DIFFERS")
        if inp.get("binding") != g(orep, "inputs", "binding"):
            reasons[i].add("RETRY-BINDING-DIFFERS")
        if inp.get("predictions") != [baseline]:
            if FAULT == "F27":
                hit("F27")
                reasons[i].discard("RETRY-BINDING-DIFFERS")
            else:
                reasons[i].add("RETRY-BASELINE-DIFFERS")
        if FAULT in LENIENT:
            robs = observations_lenient(rep, keys) if not cov else {}
        else:
            robs = observations(rep, keys) if not cov else {}
        mapping = False
        for k, ob in robs.items():
            oi, ri = orig_obs[k]["item"], ob["item"]
            if any(ri.get(x) != oi.get(x) for x in ("kind", "scope", "from")):
                mapping = True
            if ri.get("declarationId") is not None and oi.get("declarationId") is not None and ri["declarationId"] != oi["declarationId"]:
                mapping = True
        if mapping:
            reasons[i].add("RETRY-MAPPING-DIFFERS")
        facts[i]["obs"] = robs

    def refused_key(e):
        s = e["sequence"]
        return ((0, s) if valid_seq(s) else (1, 0), scanon(e["attemptId"]), scanon(e["reasons"]), e["_c"])
    refused = []
    for i in range(n):
        if i in dropped or not reasons[i]:
            continue
        r = retries[i]
        refused.append({"attemptId": r.get("attemptId") if isinstance(r, dict) else None, "sequence": r.get("sequence") if isinstance(r, dict) else None,
                        "reasons": sorted(reasons[i], key=cu), "diagnostics": sorted(set(rdiags[i])), "_c": scanon(r)})
    refused.sort(key=refused_key)
    for e in refused:
        del e["_c"]
    admitted = sorted((i for i in range(n) if i not in dropped and not reasons[i]), key=lambda i: facts[i]["seq"])
    if FAULT == "F24":
        inorder = sorted(admitted)
        if inorder != admitted:
            hit("F24")
        admitted = inorder
    out = {"outcome": "ASSESSED", "diagnostics": [], "original": orig_meas, "refused": refused, "retry": None}
    if not admitted:
        return out
    orig_fp = sfp(orep)

    def who(i):
        if i is None:
            return {"attempt": oid, "sequence": oseq, "report": orig_fp, "actualResults": g(orep, "inputs", "actualResults")}
        return {"attempt": retries[i]["attemptId"], "sequence": retries[i]["sequence"], "report": sfp(facts[i]["reportCF"]),
                "actualResults": g(facts[i]["reportCF"], "inputs", "actualResults")}
    items, conflicts, inconsistent, supplied = [], [], [], {}
    prims = []
    for k, key in zip(kk, keys):
        o = orig_obs[k]
        if o["primary"] != NE:
            if o["eligible"]:
                for i in admitted:
                    ob = facts[i]["obs"].get(k)
                    if ob is not None and ob["eligible"] and not equivalent(o, ob):
                        inconsistent.append({"caseId": key[0], "targetId": key[1], "original": who(None), "observed": who(i), "differences": differences(o, ob)})
            items.append(dict(caseId=key[0], targetId=key[1], primary=o["primary"], attribution=o["attribution"], recovered=False, **who(None)))
            prims.append(o["primary"])
            continue
        first = next((i for i in admitted if facts[i]["obs"].get(k) is not None and facts[i]["obs"][k]["eligible"]), None)
        if FAULT == "F04":
            alt = admitted[0]
            if alt != first:
                hit("F04")
            first = alt
        if first is None or facts[first]["obs"].get(k) is None:
            items.append(dict(caseId=key[0], targetId=key[1], primary=NE, attribution="external", recovered=False, **who(None)))
            prims.append(NE)
            continue
        cred = facts[first]["obs"][k]
        if FAULT == "F06" and cred["primary"] != "match":
            later = next((i for i in admitted if facts[i]["seq"] > facts[first]["seq"] and facts[i]["obs"].get(k) is not None
                          and facts[i]["obs"][k]["eligible"] and facts[i]["obs"][k]["primary"] == "match"), None)
            if later is not None:
                hit("F06")
                first, cred = later, facts[later]["obs"][k]
        for i in admitted:
            if facts[i]["seq"] <= facts[first]["seq"]:
                continue
            ob = facts[i]["obs"].get(k)
            if ob is None:
                continue
            if ob["eligible"] and not equivalent(cred, ob):
                conflicts.append({"caseId": key[0], "targetId": key[1], "credited": who(first), "observed": who(i), "differences": differences(cred, ob)})
            elif FAULT == "F12" and not ob["eligible"] and ob["primary"] == NE:
                hit("F12")
                conflicts.append({"caseId": key[0], "targetId": key[1], "credited": who(first), "observed": who(i), "differences": ["#status"]})
        prov = who(first)
        if FAULT == "F25":
            hit("F25")
            prov = dict(prov, attempt=None)
        items.append(dict(caseId=key[0], targetId=key[1], primary=cred["primary"], attribution=cred["attribution"], recovered=True, **prov))
        prims.append(cred["primary"])
        supplied[first] = supplied.get(first, 0) + 1
        if FAULT == "F28":
            hit("F28")
            prims.append(cred["primary"])
    withheld = []
    if conflicts:
        if FAULT == "F07":
            hit("F07")
        else:
            withheld.append("EVALUATED-RESULT-CONFLICT")
    if inconsistent:
        if FAULT == "F08":
            hit("F08")
        else:
            withheld.append("ORIGINAL-RESULT-INCONSISTENT")
    if FAULT == "F11" and conflicts:
        hit("F11")
        conflicts = []
    m = measure(prims, withheld)
    order = lambda e: (cu(e["caseId"]), cu(e["targetId"]), e["observed"]["sequence"])
    attempts = []
    for i in admitted:
        obs = facts[i]["obs"]
        attempts.append({"attemptId": retries[i]["attemptId"], "sequence": retries[i]["sequence"], "supplied": supplied.get(i, 0),
                         "eligible": sum(1 for k in kk if obs.get(k) is not None and obs[k]["eligible"]),
                         "ineligibleReasons": sorted({x for k in kk if obs.get(k) is not None for x in obs[k]["ineligibleReasons"]}, key=cu)})
    out["retry"] = {"admitted": [retries[i]["attemptId"] for i in admitted], "contributing": [retries[i]["attemptId"] for i in admitted if i in supplied],
                    "attempts": attempts, "items": items, "conflicts": sorted(conflicts, key=order), "inconsistent": sorted(inconsistent, key=order),
                    "measure": m}
    if FAULT == "F26" and scanon(orig_meas) != scanon(m):
        hit("F26")
        out["original"] = m
    return out


def project(res):
    """The §2.5 projection compared with expected.json."""
    def om(mm):
        return {"status": mm["status"], "numerator": mm["numerator"], "score": mm["score"], "counts": {k: v for k, v in sorted(mm["counts"].items()) if v}}
    if res["outcome"] != "ASSESSED":
        return {"outcome": res["outcome"], "original": None, "refused": [], "retry": None}
    v = res["retry"]
    out = {"outcome": "ASSESSED", "original": om(res["original"]), "refused": [[e["attemptId"], e["sequence"], e["reasons"]] for e in res["refused"]], "retry": None}
    if v is None:
        return out
    mm = v["measure"]
    out["retry"] = {"admitted": v["admitted"], "contributing": v["contributing"],
                    "attempts": [[a["attemptId"], a["supplied"], a["eligible"]] for a in v["attempts"]],
                    "items": dict(sorted((f"{i['caseId']}/{i['targetId']}", [i["primary"], i["attempt"], i["recovered"]]) for i in v["items"])),
                    "conflicts": [[f"{e['caseId']}/{e['targetId']}", e["credited"]["attempt"], e["observed"]["attempt"], e["differences"]] for e in v["conflicts"]],
                    "inconsistent": [[f"{e['caseId']}/{e['targetId']}", e["observed"]["attempt"], e["differences"]] for e in v["inconsistent"]],
                    "measure": {"status": mm["status"], "numerator": mm["numerator"], "counts": {k: x for k, x in sorted(mm["counts"].items()) if x},
                                "diagnosticScore": mm["diagnosticScore"], "score": mm["score"], "withheld": mm["withheld"], "claimed": mm["claimed"]}}
    return out
