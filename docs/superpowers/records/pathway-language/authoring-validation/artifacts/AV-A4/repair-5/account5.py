#!/usr/bin/env python3
"""AV-A4 Repair 5 reference retry accounting. Written AFTER the Repair 5 expectations commit 1e56f1fb
(repair-5/expectations.md, controls5.py, repro/). It reads none of those files.

It is repair-4/account4.py (unedited; still the Repair 4 evidence) with the three re-review 4 corrections
(repair-5/expectations.md §2):
  * C1 (R10, R11) `scanon` is one iterative canonical encoder: for JSON values at any depth exactly the text of
        json.dumps(sort_keys=True, ensure_ascii=False, separators=(",", ":")); no depth threshold, no recursion, no
        repr; integers longer than INT_BITS bits as a tagged hexadecimal text (no decimal conversion);
  * C2 (R12) Unicode diagnostics carry their top-level member as data; ownership (report or envelope) is decided from
        it, never from rendered text; member names are escaped as JSON Pointer tokens in every rendered pointer.
Repair 5 fault switches F01-F06 (expectations.md §6) are read by the branch they name; the Repair 4 switches G01-G23
are kept unchanged so that the Repair 4 suite can run against this module. Repair 4's description follows.


It is repair-3/account3.py (unedited; still the Repair 3 evidence) with the three re-review 3 corrections
(expectations.md §2):
  * R7  one JSON equality (`jeq`, canonical JSON text: type-sensitive, member order ignored) for every comparison of
        JSON values; declared multisets compared as multisets of canonical texts; `equivalent` is exactly
        `differences == []`;
  * R8  presence decided by membership only; no in-band marker; every present value validated;
  * R9  every string and member name of a record must be Unicode scalar values (AV-A3 strict JSON); violations are
        refused with a located diagnostic before any comparison, hashing or scoring; no fingerprint fallback.
It is a reference for the specification, not AV-B9. The Repair 3 fault switches are removed; faults G01-G23
(expectations.md §7) are switches read by the branch they name; each counts a hit only when the defective behaviour
differs from the correct one.
"""
import copy
import importlib.util
import json
import math
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location("check_a4_for_r5", os.path.join(os.path.dirname(HERE), "check-a4.py"))
ca = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(ca)
a3 = ca.a3

FAULT = None
HITS = {}


def hit(k):
    HITS[k] = HITS.get(k, 0) + 1


# ---------------------------------------------------------------- JSON helpers (safe on any input)

SAFE = 2 ** 53 - 1
SURROGATE = re.compile("[\ud800-\udfff]")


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


INT_BITS = 1920  # decimal only below 640 digits, the smallest integer-digit limit Python accepts


class _Lit:
    """A piece of output text on the encoder's stack (never an input value)."""
    __slots__ = ("s",)

    def __init__(self, s):
        self.s = s


def _scalar(x):
    """The canonical text of a non-container value. JSON scalars exactly as json.dumps writes them."""
    if x is None:
        return "null"
    if isinstance(x, bool):
        return "true" if x else "false"
    if isinstance(x, str):
        return json.dumps(x, ensure_ascii=False)
    if isinstance(x, int):
        big = x.bit_length() > INT_BITS
        if FAULT == "F04":
            if big:
                hit("F04")  # unrestricted decimal conversion
            return "%d" % x
        if big:
            return "!int:" + ("-x" if x < 0 else "x") + format(-x if x < 0 else x, "x")
        return "%d" % x
    if isinstance(x, float):
        if math.isfinite(x):
            return json.dumps(x)
        return "!float:" + ("nan" if x != x else "inf" if x > 0 else "-inf")
    if isinstance(x, (bytes, bytearray)):
        return "!bytes:" + bytes(x).hex()
    return "!" + type(x).__module__ + "." + type(x).__qualname__  # not JSON; such a record is always refused


def scanon(v, limit=None):
    """A deterministic canonical text for any input, computed with an explicit stack (any depth, no recursion).
    JSON values: exactly json.dumps(v, sort_keys=True, ensure_ascii=False, separators=(",", ":")), so object member
    order is irrelevant, array order significant and JSON types distinct. Anything else gets a tagged text that no
    JSON value has. Never encodes: a string that is not UTF-8 encodable is still a distinct text. `limit` is used only
    by the fault switch F02 (containers deeper than `limit` collapse to a marker)."""
    out, stack = [], [(v, 0)]
    while stack:
        x, d = stack.pop()
        if isinstance(x, _Lit):
            out.append(x.s)
            continue
        if limit is not None and d > limit and isinstance(x, (list, tuple, dict, set, frozenset)):
            out.append("!deep")
            continue
        if isinstance(x, (list, tuple, set, frozenset)):
            if isinstance(x, (set, frozenset)):
                out.append("!set[")
                elems = sorted(x, key=scanon)
            else:
                out.append("[" if isinstance(x, list) else "!tuple[")
                elems = list(x)
            parts = [(_Lit("]"), 0)]
            for i in range(len(elems) - 1, -1, -1):
                parts.append((elems[i], d + 1))
                if i:
                    parts.append((_Lit(","), 0))
            stack.extend(parts)
        elif isinstance(x, dict):
            if all(isinstance(k, str) for k in x):
                out.append("{")
                items = [(json.dumps(k, ensure_ascii=False), y) for k, y in sorted(x.items(), key=lambda kv: kv[0])]
            else:
                out.append("!dict{")
                items = sorted(((scanon(k), y) for k, y in x.items()), key=lambda kv: kv[0])
            parts = [(_Lit("}"), 0)]
            for i in range(len(items) - 1, -1, -1):
                parts.append((items[i][1], d + 1))
                parts.append((_Lit(items[i][0] + ":"), 0))
                if i:
                    parts.append((_Lit(","), 0))
            stack.extend(parts)
        else:
            out.append(_scalar(x))
    return "".join(out)


def depth_of(v):
    """Container nesting of v (iterative). Used only by the fault switch F01."""
    best, stack = 0, [(v, 0)]
    while stack:
        x, d = stack.pop()
        best = max(best, d)
        if isinstance(x, dict):
            stack.extend((y, d + 1) for y in x.values())
        elif isinstance(x, list):
            stack.extend((y, d + 1) for y in x)
    return best


def recursive_text(x):
    """Only under F03: a recursive rendering (two Python frames per level)."""
    if isinstance(x, dict):
        return "{" + ",".join(scanon(k) + ":" + recursive_text(y) for k, y in sorted(x.items(), key=lambda kv: scanon(kv[0]))) + "}"
    if isinstance(x, list):
        return "[" + ",".join(recursive_text(y) for y in x) + "]"
    return scanon(x)


def jeq(a, b):
    """JSON equality (§2.1): same JSON type and value; object member order ignored; array order significant."""
    return scanon(a) == scanon(b)


def multiset_eq(a, b):
    """Declared multiset (§2.1): one-to-one pairing under jeq (order ignored, multiplicity and type kept)."""
    good = sorted(map(scanon, a)) == sorted(map(scanon, b))
    if FAULT == "G04":
        rest, bad = list(b), True
        for x in a:
            j = next((j for j, y in enumerate(rest) if x == y), None)
            if j is None:
                bad = False
                break
            del rest[j]
        bad = bad and not rest
        if bad != good:
            hit("G04")
        return bad
    if FAULT == "G05":
        bad = set(map(scanon, a)) == set(map(scanon, b))
        if bad != good:
            hit("G05")
        return bad
    return good


def is_set_path(path):
    return path.rsplit("/", 1)[-1] in SETS


def same_value(path, a, b):
    if isinstance(a, list) and isinstance(b, list) and is_set_path(path):
        return multiset_eq(a, b)
    return jeq(a, b)


def cu(s):
    return s.encode("utf-16-be", "surrogatepass")


def text_ok(s):
    """A sequence of Unicode scalar values (no unpaired surrogate code point), i.e. UTF-8 encodable."""
    return isinstance(s, str) and SURROGATE.search(s) is None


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
UNENCODABLE = "not UTF-8 encodable (unpaired surrogate)"


def rank(code):
    return ca.rank_of(code)


def verdict_of(reasons):
    for v, codes in ca.RANK:
        if set(reasons) & codes:
            return v
    return "passed"


# ---------------------------------------------------------------- Unicode (§2.3)

def ptok(k):
    """A member name as a JSON Pointer reference token (RFC 6901: "~" -> "~0", then "/" -> "~1")."""
    t = k.replace("~", "~0").replace("/", "~1")
    if FAULT == "F06":
        if t != k:
            hit("F06")  # member names written unescaped
        return k
    return t


def unicode_located(v, at=""):
    """Every string value and member name that is not a sequence of Unicode scalar values, as (top, diagnostic):
    `top` is the member of the root object under which the violation lies (None for the root itself or a non-object
    root), carried structurally on the stack and never recovered from the text. Iterative (any depth). A
    non-encodable member name is reported at its containing object and never written."""
    out = []
    stack = [(v, at, True, None)]  # (value, pointer, is the root, top-level member)
    while stack:
        x, p, root, own = stack.pop()
        if isinstance(x, str):
            if not text_ok(x):
                if FAULT in ("G12", "G14"):
                    hit(FAULT)  # string values are not checked
                else:
                    out.append((own, f"{p}: string {UNENCODABLE}"))
        elif isinstance(x, list):
            stack.extend((y, f"{p}/{i}", False, own) for i, y in enumerate(x))
        elif isinstance(x, dict):
            for k, y in x.items():
                below = k if root else own
                if text_ok(k):
                    stack.append((y, f"{p}/{ptok(k)}", False, below))
                elif FAULT == "G13":
                    hit("G13")  # member names are not checked
                    stack.append((y, f"{p}/{k}", False, below))
                elif FAULT == "G21":
                    hit("G21")  # the offending name is written into the diagnostic
                    out.append((own, f"{p}/{k}: member name {UNENCODABLE}"))
                else:
                    out.append((own, f"{p}: member name {UNENCODABLE}"))
    return out


def unicode_diagnostics(v, at=""):
    return [d for _, d in unicode_located(v, at)]


def unknown_member(at, m):
    """The diagnostic for an unknown member; a non-encodable name is reported at the containing object."""
    return f"{at}/{ptok(m)}: unknown member" if text_ok(m) else f"{at}: unknown member (member name {UNENCODABLE})"


# ---------------------------------------------------------------- structural validation (§2.2)

def check_fp(v, role, at, diags):
    """True when v is a valid fingerprint of the role. Never compares anything."""
    if not isinstance(v, dict):
        diags.append(f"{at}: fingerprint must be an object")
        return False
    ok = True
    for m in sorted(set(v) - {"scheme", "sha256"}, key=cu):
        diags.append(unknown_member(at, m))
        ok = False
    if "scheme" not in v:
        diags.append(f"{at}/scheme: missing")
        ok = False
    elif not member(v["scheme"], SCHEMES[role]):
        diags.append(f"{at}/scheme: unsupported for {role}")
        ok = False
    if "sha256" not in v:
        diags.append(f"{at}/sha256: missing")
        ok = False
    elif not isinstance(v["sha256"], str) or HEX_RE.fullmatch(v["sha256"]) is None:
        diags.append(f"{at}/sha256: not 64 lower-case hexadecimal digits")
        ok = False
    return ok


def closed(obj, members, at, diags, required=None):
    for m in sorted((k for k in obj if not isinstance(k, str) or k not in members), key=scanon):
        diags.append(unknown_member(at, m))
    if FAULT == "G09":
        if any(m not in obj for m in (required if required is not None else members)):
            hit("G09")  # missing members are not reported
        return
    for m in sorted(required if required is not None else members):
        if m not in obj:
            diags.append(f"{at}/{m}: missing")


def vocab_value(v, depth=0):
    """A field value: JSON without non-integer numbers or unsafe integers, nesting at most 64."""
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


def fget(f, m):
    """A field member that validation found present."""
    if FAULT == "G10" and m in ("reason", "expected", "actual") and m not in f:
        hit("G10")  # a missing member is read as null
        return None
    return f[m]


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
        closed(f, FIELD_MEMBERS, fa, diags, required=(FIELD_MEMBERS - {"reason", "expected", "actual"}) if FAULT == "G10" else None)
        if "path" not in f:
            pass  # reported as missing
        elif not isinstance(f["path"], str) or not (f["path"] == "" or f["path"].startswith("/")):
            diags.append(f"{fa}/path: not a JSON pointer")
        elif f["path"] in seen:
            diags.append(f"{fa}/path: duplicate path")
        else:
            seen.add(f["path"])
        if "class" in f and not member(f["class"], FIELD_CLASSES):
            diags.append(f"{fa}/class: unsupported value")
        if "reason" in f and f["reason"] is not None and not isinstance(f["reason"], str):
            diags.append(f"{fa}/reason: must be a string or null")
        for side in ("expected", "actual"):
            if side in f and not vocab_value(f[side]):
                diags.append(f"{fa}/{side}: not a vocabulary value")
            if FAULT == "G11" and side in f and isinstance(f[side], (bool, int)) and not f[side]:
                hit("G11")  # false and 0 counted as a missing value
                diags.append(f"{fa}/{side}: missing")
        if len(diags) == n:
            p, cls = f["path"], f["class"]
            e, a = fget(f, "expected"), fget(f, "actual")
            if cls == "matched" and (p == "" or e is None or not same_value(p, e, a)):
                diags.append(f"{fa}: matched field whose expected and actual differ")
            elif cls == "mismatched" and p != "" and e is not None and a is not None and same_value(p, e, a):
                diags.append(f"{fa}: mismatched field whose expected and actual are equal")
            elif cls == "mismatched" and e is None and a is None:
                diags.append(f"{fa}: mismatched field with neither side")
            elif cls == "unsupported" and (p != "" or e is not None or a is not None):
                diags.append(f"{fa}: malformed unsupported field")
            elif untested_only and cls != "untested":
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
    """cls: the case's validated class, or None (absent, null or invalid)."""
    if not isinstance(it, dict):
        diags.append(f"{at}: must be an object")
        return None
    n = len(diags)
    closed(it, ITEM_MEMBERS, at, diags)
    if "targetId" in it and not valid_target_id(it["targetId"]):
        diags.append(f"{at}/targetId: invalid identifier")
    kind = it.get("kind")
    if "kind" in it and not member(kind, KINDS):
        diags.append(f"{at}/kind: unsupported value")
    if FAULT == "G06" and it.get("scope") == "<absent>":
        hit("G06")  # the value "<absent>" is read as an absent scope
    elif "scope" in it:
        sc = it["scope"]
        if not ((sc is None and kind == "unsupported") or (member(sc, SCOPES) and kind != "unsupported")):
            diags.append(f"{at}/scope: unsupported value")
    if FAULT == "G07" and it.get("from") == "<absent>":
        hit("G07")  # the value "<absent>" is read as an absent from
    elif "from" in it:
        fr = it["from"]
        if not ((track == "original" and fr == "baseline") or (track == "revised" and isinstance(fr, str) and fr.strip() == fr and fr)):
            diags.append(f"{at}/from: invalid for the track")
    st = it.get("status")
    if "status" in it and not member(st, STATUSES):
        diags.append(f"{at}/status: unsupported value")
    if "declarationId" in it and it["declarationId"] is not None and not valid_id(it["declarationId"]):
        diags.append(f"{at}/declarationId: invalid identifier")
    fields = validate_fields(it["fields"], f"{at}/fields", diags) if "fields" in it else []
    if len(diags) > n:
        return None
    decl = it["declarationId"]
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
        if not fields or any(f["class"] != "mismatched" or fget(f, "actual") is not None for f in fields) or code not in case_reasons:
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
    if "formatVersion" in rep and not jeq(rep["formatVersion"], "ppl-av-comparison-report/1"):
        diags.append(f"{at}/formatVersion: unsupported value")
    if "policy" in rep and not jeq(rep["policy"], "ppl-av-comparison-policy/1"):
        diags.append(f"{at}/policy: unsupported value")
    track = rep.get("track")
    if "track" in rep and not member(track, ("original", "revised")):
        diags.append(f"{at}/track: unsupported value")
    if "inputs" in rep:
        inp = rep["inputs"]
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
    verdicts, all_reasons = [], []
    if "cases" in rep:
        cases = rep["cases"]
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
                if "caseId" in c:
                    cid = c["caseId"]
                    if not valid_case_id(cid):
                        diags.append(f"{ca_}/caseId: invalid identifier")
                    elif cid in seen:
                        diags.append(f"{ca_}/caseId: duplicate case")
                    else:
                        seen.add(cid)
                reasons = validate_codes(c["reasons"], f"{ca_}/reasons", diags) if "reasons" in c else []
                all_reasons.extend(reasons)
                if "verdict" in c and (not member(c["verdict"], VERDICTS) or c["verdict"] != verdict_of(reasons)):
                    diags.append(f"{ca_}/verdict: does not follow from the reasons")
                verdicts.append(c.get("verdict"))
                cls = None  # the validated class, or None (absent, null or invalid)
                if FAULT == "G08" and c.get("class") == "<absent>":
                    hit("G08")  # the value "<absent>" is read as an absent class
                elif "class" in c:
                    if c["class"] is not None and not member(c["class"], CLASSES):
                        diags.append(f"{ca_}/class: unsupported value")
                    else:
                        cls = c["class"]
                        if cls in CLASS_CODE and CLASS_CODE[cls] not in reasons:
                            diags.append(f"{ca_}/class: {cls} without {CLASS_CODE[cls]}")
                            if "reasons" in c:
                                diags.append(f"{ca_}/reasons: {CLASS_CODE[cls]} required by class {cls} is absent")
                null_class = "class" in c and c["class"] is None
                items = c["items"] if "items" in c else []
                if not isinstance(items, list):
                    diags.append(f"{ca_}/items: must be an array")
                    items = []
                tseen = set()
                for j, it in enumerate(items):
                    ok = validate_item(it, f"{ca_}/items/{j}", reasons, cls, track, diags)
                    if isinstance(it, dict) and isinstance(it.get("targetId"), str):
                        if it["targetId"] in tseen:
                            diags.append(f"{ca_}/items/{j}/targetId: duplicate target")
                        tseen.add(it["targetId"])
                    if ok is not None:
                        st = it["status"]
                        if null_class and st not in ("not-evaluated", "not-compared"):
                            diags.append(f"{ca_}/items/{j}: an observed item in a case with no class")
                            diags.append(f"{ca_}/class: null with an observed item")
                        if cls == "evaluated" and st in ("not-evaluated", "not-compared"):
                            diags.append(f"{ca_}/items/{j}: an unevaluated item in an evaluated case")
                            diags.append(f"{ca_}/class: evaluated with an unevaluated item")
                        if st == "missing-output" and it["kind"] not in CASE_LEVEL and cls in REPRODUCIBLE_NON_EVALUATED:
                            if not any(isinstance(x, dict) and x.get("kind") in CASE_LEVEL and x.get("status") == "matched" for x in items):
                                diags.append(f"{ca_}/items/{j}: missing output in a non-evaluated case the author did not expect")
                if "untested" in c:
                    un = c["untested"]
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
    if "submission" in rep:
        sub = rep["submission"]
        sa = f"{at}/submission"
        if not isinstance(sub, dict):
            diags.append(f"{sa}: must be an object")
        else:
            closed(sub, {"verdict", "reasons", "cases"}, sa, diags)
            sreasons = validate_codes(sub["reasons"], f"{sa}/reasons", diags) if "reasons" in sub else []
            if "reasons" in sub and isinstance(sub["reasons"], list):
                extra = set(sreasons) - set(all_reasons)
                if extra - SUBMISSION_ONLY or not set(all_reasons) <= set(sreasons):
                    diags.append(f"{sa}/reasons: not the union of the case reasons")
                    diags.append(f"{at}/cases: case reasons do not match {sa}/reasons")
            if "verdict" in sub and (not member(sub["verdict"], VERDICTS) or sub["verdict"] != verdict_of(sreasons)):
                diags.append(f"{sa}/verdict: does not follow from the reasons")
            if "cases" in sub:
                counts = sub["cases"]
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


# ---------------------------------------------------------------- the record envelope

def validate_record(rec, is_original):
    """Returns (codes, diagnostics, facts). facts: id, seq, retryOf (each None when invalid), declared fingerprints
    (None when invalid), reportCF (the report when context-free valid and encodable, else None)."""
    codes, diags = set(), []
    facts = {"id": None, "seq": None, "retryOf": None, "execution": None, "actualResults": None, "reportCF": None}
    if not isinstance(rec, dict):
        return {"ATTEMPT-RECORD-INVALID"}, [": record must be an object"], facts
    located = unicode_located(rec)
    udiags = [d for _, d in located]
    in_report = [d for top, d in located if top == "report"]  # by structural position, never by the text
    if FAULT == "F05":
        bad = [d for d in udiags if d.startswith("/report:") or d.startswith("/report/")]
        if bad != in_report:
            hit("F05")  # ownership read from the rendered diagnostic
        in_report = bad
    if len(in_report) < len(udiags):
        codes.add("ATTEMPT-RECORD-INVALID")
    if in_report:
        codes.add("RETRY-REPORT-INVALID")
    diags.extend(udiags)
    for m in sorted((k for k in rec if not isinstance(k, str) or k not in ENVELOPE), key=scanon):
        codes.add("ATTEMPT-RECORD-INVALID")
        diags.append(unknown_member("", m))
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
            if rd:
                codes.add("RETRY-REPORT-INVALID")
                diags.extend(rd)
            elif not in_report:
                facts["reportCF"] = rep
    return codes, diags, facts


def validate_original(orig, baseline, keys):
    codes, diags, facts = validate_record(orig, True)
    rep = facts["reportCF"]
    if rep is not None:
        inp = rep["inputs"]
        if rep["track"] != "original":
            diags.append("/report/track: must be original")
        if facts["execution"] is not None and not jeq(facts["execution"], inp["execution"]):
            diags.append("/execution: contradicts /report/inputs/execution")
        if facts["actualResults"] is not None and not jeq(facts["actualResults"], inp["actualResults"]):
            diags.append("/actualResults: contradicts /report/inputs/actualResults")
        if not jeq(inp["predictions"], [baseline]):
            diags.append("/report/inputs/predictions: not exactly the locked baseline")
        diags.extend(baseline_diagnostics(rep, keys))
    ok = not diags and rep is not None
    return diags, (rep if ok else None)


# ---------------------------------------------------------------- observations, eligibility, primary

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
        if FAULT == "G19":
            hit("G19")  # charged to the author
            return "mismatch"
        return NE
    return {"missing-output": "missing-output", "mismatched": "mismatch", "matched": "match"}.get(status, NE)


def py_view(obs):
    """Repair 3's observation value (Python values; multisets sorted). Used only by the fault switches G01-G03, G18."""
    fields = {}
    for f in obs["item"]["fields"]:
        p = f["path"]
        norm = (lambda v: sorted(v, key=scanon) if isinstance(v, list) and is_set_path(p) else v)
        fields[p] = {"class": f["class"], "reason": fget(f, "reason"), "expected": norm(fget(f, "expected")), "actual": norm(fget(f, "actual"))}
    return {"status": obs["item"]["status"], "class": obs["class"], "fields": fields}


def field_differs(p, f, g, mode):
    for m in ("class", "reason", "expected", "actual"):
        x, y = fget(f, m), fget(g, m)
        if m in ("expected", "actual"):
            if mode == "containers" and ((isinstance(x, list) and isinstance(y, list)) or (isinstance(x, dict) and isinstance(y, dict))):
                if isinstance(x, list) and is_set_path(p):
                    x, y = sorted(x, key=scanon), sorted(y, key=scanon)
                if x != y:
                    return True
                continue
            if not same_value(p, x, y):
                return True
        elif not jeq(x, y):
            return True
    return False


def _differences(a, b, mode):
    if mode == "py":
        va, vb = py_view(a), py_view(b)
        out = (["#status"] if va["status"] != vb["status"] else []) + (["#class"] if va["class"] != vb["class"] else [])
        return out + [p for p in sorted(set(va["fields"]) | set(vb["fields"]), key=cu) if va["fields"].get(p) != vb["fields"].get(p)]
    out = []
    if not jeq(a["item"]["status"], b["item"]["status"]):
        out.append("#status")
    if not jeq(a["class"], b["class"]):
        out.append("#class")
    fa = {f["path"]: f for f in a["item"]["fields"]}
    fb = {f["path"]: f for f in b["item"]["fields"]}
    for p in sorted(set(fa) | set(fb), key=cu):
        if p not in fa or p not in fb or field_differs(p, fa[p], fb[p], mode):
            out.append(p)
    return out


def differences(a, b):
    """The differing parts of two observations {"item": <report item>, "class": <case class>} (§2.1)."""
    good = _differences(a, b, "json")
    for f, mode in (("G01", "py"), ("G02", "containers"), ("G03", "py")):
        if FAULT == f:
            bad = _differences(a, b, mode)
            if bad != good:
                hit(f)
            return bad
    return good


def equivalent(a, b):
    """Exactly `differences(a, b) == []` (I2)."""
    good = not _differences(a, b, "json")
    for f, mode in (("G01", "py"), ("G02", "containers")):
        if FAULT == f:
            bad = not _differences(a, b, mode)
            if bad != good:
                hit(f)
            return bad
    return good


def g(d, *path):
    for p in path:
        if not isinstance(d, dict) or p not in d:
            return None
        d = d[p]
    return d


def sfp(rep):
    """The AV-A3 fingerprint of a validated report (no fallback: every validated report is encodable)."""
    if FAULT == "G14":
        try:
            return a3.fingerprint(rep)
        except Exception:
            import hashlib
            hit("G14")  # a substitute identity
            return {"scheme": "unreadable", "sha256": hashlib.sha256(scanon(rep).encode("utf-8", errors="surrogatepass")).hexdigest()}
    return a3.fingerprint(rep)


def observations(rep, keys):
    """{key: observation} for a validated report. An observation is eligible only when its case has no reason of
    rank 1-4 and its status is an observed status (§3)."""
    case_reasons = {x for c in rep["cases"] for x in c["reasons"]}
    sub_only = [x for x in rep["submission"]["reasons"] if x not in case_reasons and rank(x) <= 2]
    want = {(k[0], k[1]) for k in keys}
    out = {}
    for c in rep["cases"]:
        reasons = list(c["reasons"]) + sub_only
        ranks = {rank(r) for r in reasons}
        for it in c["items"]:
            k = (c["caseId"], it["targetId"])
            if k not in want:
                continue
            st = it["status"]
            prim = primary_of(st, ranks)
            eligible = not (ranks & {1, 2, 3, 4}) and st in OBSERVED
            ineligible = sorted((r for r in reasons if rank(r) <= 4), key=cu)
            out[k] = {"caseId": c["caseId"], "targetId": it["targetId"], "item": it, "class": c["class"], "primary": prim,
                      "attribution": ATTRIBUTION[prim], "eligible": eligible, "ineligibleReasons": [] if eligible else ineligible}
    return out


def observations_lenient(rep, keys):
    """Only under G17: every item of an invalid report that can be read is observed; nothing raises."""
    out = {}
    for c in rep.get("cases") if isinstance(rep.get("cases"), list) else []:
        try:
            one = observations({"cases": [c], "submission": {"reasons": []}}, keys)
            for ob in one.values():
                differences(ob, ob)
            out.update(one)
        except Exception:
            continue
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


def replace_surrogates(v, by):
    """Only under G15: a copy with every unpaired surrogate replaced by `by`."""
    if isinstance(v, str):
        return SURROGATE.sub(by, v)
    if isinstance(v, list):
        return [replace_surrogates(x, by) for x in v]
    if isinstance(v, dict):
        return {replace_surrogates(k, by): replace_surrogates(x, by) for k, x in v.items()}
    return v


def account(baseline, keys, original, retries):
    """AV-A4.md § Repair 4 and § Repair 5. Never raises for JSON-compatible input; never changes its inputs."""
    res = _account(baseline, keys, original, retries)
    if FAULT == "G20" and isinstance(original, dict) and isinstance(original.get("report"), dict):
        cs = original["report"].get("cases")
        if isinstance(cs, list) and len(cs) > 1 and scanon(cs) != scanon(cs[::-1]):
            hit("G20")  # the caller's original report is changed after the result is complete
            cs.reverse()
    return res


def _account(baseline, keys, original, retries):
    if FAULT == "G15":
        before = scanon([original, retries])
        original = replace_surrogates(original, "\ufffd")
        retries = replace_surrogates(retries, "\ufffd")
        if scanon([original, retries]) != before:
            hit("G15")  # lone surrogates replaced instead of refused
    diags = []
    check_fp(baseline, "predictions", "/baseline", diags)
    diags.extend(d for d in unicode_diagnostics(baseline, "/baseline") if d not in diags)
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
    oid, oseq = original["attemptId"], original["sequence"]
    kk = [(k[0], k[1]) for k in keys]
    orig_obs = observations(orep, keys)
    orig_meas = measure([orig_obs[k]["primary"] for k in kk])
    has_ne = any(orig_obs[k]["primary"] == NE for k in kk)
    n = len(retries)
    checked = [validate_record(r, False) for r in retries]
    reasons = [set(c[0]) for c in checked]
    rdiags = [list(c[1]) for c in checked]
    facts = [c[2] for c in checked]

    def ident(rec):
        """Duplicate identity: the record without its label, as canonical JSON (member order ignored, any depth)."""
        x = {k: v for k, v in rec.items() if k != "label"} if isinstance(rec, dict) else rec
        if FAULT == "F01" and depth_of(x) > 64:
            hit("F01")  # insertion-order repr for a deep record
            return "!" + type(x).__name__ + ":" + repr(x)
        if FAULT == "F02":
            bad = scanon(x, limit=16)
            if bad != scanon(x):
                hit("F02")  # content nested deeper than 16 levels ignored
            return bad
        return scanon(x)

    def ident_g22(rec):
        x = {k: v for k, v in rec.items() if k != "label"} if isinstance(rec, dict) else rec
        return json.dumps(x, ensure_ascii=False) if jsonable(x) else scanon(x)
    for i in range(n):
        f = facts[i]
        if f["id"] is not None:
            group = [original] if f["id"] == oid else []
            group += [retries[j] for j in range(n) if j != i and facts[j]["id"] == f["id"]]
            if group:
                same = all(ident(x) == ident(retries[i]) for x in group)
                if FAULT == "G22":
                    bad = all(ident_g22(x) == ident_g22(retries[i]) for x in group)
                    if bad != same:
                        hit("G22")  # member order decides duplicate identity
                    same = bad
                reasons[i].add("ATTEMPT-ID-DUPLICATE" if same else "ATTEMPT-ID-CONFLICT")
        if f["seq"] is not None:
            if not f["seq"] > oseq:
                reasons[i].add("ATTEMPT-SEQUENCE-INVALID")
                rdiags[i].append("/sequence: not after the original")
            elif any(j != i and facts[j]["seq"] == f["seq"] and scanon(facts[j]["id"] if facts[j]["id"] is not None else
                     (retries[j].get("attemptId") if isinstance(retries[j], dict) else None)) != scanon(f["id"] if f["id"] is not None else retries[i].get("attemptId"))
                     for j in range(n)):
                reasons[i].add("ATTEMPT-SEQUENCE-DUPLICATE")
        ro = f["retryOf"]
        if ro is not None:
            if f["id"] is not None and ro == f["id"]:
                reasons[i].add("RETRY-SELF-REFERENCE")
            elif ro != oid:
                known = {facts[j]["id"] for j in range(n) if j != i and facts[j]["id"] is not None}
                reasons[i].add("RETRY-LINK-INVALID" if ro in known else "RETRY-ORIGINAL-UNKNOWN")
        if not has_ne:
            reasons[i].add("RETRY-NOT-PERMITTED")
        rep = f["reportCF"]
        if rep is None:
            continue
        cov = baseline_diagnostics(rep, keys)
        if cov:
            reasons[i].add("RETRY-REPORT-INVALID")
            rdiags[i].extend(cov)
        inp = rep["inputs"]
        for m in ("execution", "actualResults"):
            if f[m] is not None and not jeq(inp[m], f[m]):
                reasons[i].add("ATTEMPT-REPORT-CONTRADICTS")
        if not jeq(inp["execution"], orep["inputs"]["execution"]):
            reasons[i].add("RETRY-INPUTS-DIFFER")
        if not jeq(rep["policy"], orep["policy"]):
            reasons[i].add("RETRY-POLICY-DIFFERS")
        if rep["track"] != "original":
            reasons[i].add("RETRY-TRACK-DIFFERS")
        if not jeq(inp["binding"], orep["inputs"]["binding"]):
            reasons[i].add("RETRY-BINDING-DIFFERS")
        if not jeq(inp["predictions"], [baseline]):
            reasons[i].add("RETRY-BASELINE-DIFFERS")
        robs = observations(rep, keys) if not cov else {}
        mapping = False
        for k, ob in robs.items():
            oi, ri = orig_obs[k]["item"], ob["item"]
            if any(not jeq(ri[x], oi[x]) for x in ("kind", "scope", "from")):
                mapping = True
            if ri["declarationId"] is not None and oi["declarationId"] is not None and not jeq(ri["declarationId"], oi["declarationId"]):
                mapping = True
        if mapping:
            reasons[i].add("RETRY-MAPPING-DIFFERS")
        facts[i]["obs"] = robs
    if FAULT == "G17":
        for i in range(n):
            if reasons[i] == {"RETRY-REPORT-INVALID"} and isinstance(retries[i], dict) and isinstance(retries[i].get("report"), dict):
                hit("G17")  # a structurally invalid report is admitted and its readable items observed
                reasons[i] = set()
                facts[i]["reportCF"] = retries[i]["report"]
                facts[i]["obs"] = observations_lenient(retries[i]["report"], keys)

    def refused_text(r):
        if FAULT == "F03":
            try:
                return recursive_text(r)
            except RecursionError:
                hit("F03")  # recursive rendering of a rejected value overflowed
                raise
        return scanon(r)

    def refused_key(e):
        s = e["sequence"]
        return ((0, s) if valid_seq(s) else (1, 0), scanon(e["attemptId"]), scanon(e["reasons"]), e["_c"])
    refused = []
    for i in range(n):
        if not reasons[i]:
            continue
        r = retries[i]
        refused.append({"attemptId": r.get("attemptId") if isinstance(r, dict) else None, "sequence": r.get("sequence") if isinstance(r, dict) else None,
                        "reasons": sorted(reasons[i], key=cu), "diagnostics": sorted(set(rdiags[i])), "_c": refused_text(r)})
    refused.sort(key=refused_key)
    for e in refused:
        del e["_c"]
    admitted = sorted((i for i in range(n) if not reasons[i]), key=lambda i: facts[i]["seq"])
    if FAULT == "G23":
        inorder = sorted(admitted)
        if inorder != admitted:
            hit("G23")  # input position instead of sequence
        admitted = inorder
    out = {"outcome": "ASSESSED", "diagnostics": [], "original": orig_meas, "refused": refused, "retry": None}
    if not admitted:
        return out
    if FAULT == "G16" and any(UNENCODABLE in d for e in refused for d in e["diagnostics"]):
        hit("G16")  # a malformed sibling suppresses the whole retry view
        return out
    orig_fp = sfp(orep)

    def who(i):
        if i is None:
            return {"attempt": oid, "sequence": oseq, "report": orig_fp, "actualResults": orep["inputs"]["actualResults"]}
        return {"attempt": retries[i]["attemptId"], "sequence": retries[i]["sequence"], "report": sfp(facts[i]["reportCF"]),
                "actualResults": g(facts[i]["reportCF"], "inputs", "actualResults")}
    items, conflicts, inconsistent, supplied = [], [], [], {}
    py_equal = {"c": [], "i": []}  # only for G18
    prims = []
    for k, key in zip(kk, keys):
        o = orig_obs[k]
        if o["primary"] != NE:
            if o["eligible"]:
                for i in admitted:
                    ob = facts[i]["obs"].get(k)
                    if ob is not None and ob["eligible"] and not equivalent(o, ob):
                        inconsistent.append({"caseId": key[0], "targetId": key[1], "original": who(None), "observed": who(i), "differences": differences(o, ob)})
                        if FAULT == "G18":
                            py_equal["i"].append(py_view(o) == py_view(ob))
            items.append(dict(caseId=key[0], targetId=key[1], primary=o["primary"], attribution=o["attribution"], recovered=False, **who(None)))
            prims.append(o["primary"])
            continue
        first = next((i for i in admitted if facts[i]["obs"].get(k) is not None and facts[i]["obs"][k]["eligible"]), None)
        if first is None:
            items.append(dict(caseId=key[0], targetId=key[1], primary=NE, attribution="external", recovered=False, **who(None)))
            prims.append(NE)
            continue
        cred = facts[first]["obs"][k]
        for i in admitted:
            if facts[i]["seq"] <= facts[first]["seq"]:
                continue
            ob = facts[i]["obs"].get(k)
            if ob is not None and ob["eligible"] and not equivalent(cred, ob):
                conflicts.append({"caseId": key[0], "targetId": key[1], "credited": who(first), "observed": who(i), "differences": differences(cred, ob)})
                if FAULT == "G18":
                    py_equal["c"].append(py_view(cred) == py_view(ob))
        items.append(dict(caseId=key[0], targetId=key[1], primary=cred["primary"], attribution=cred["attribution"], recovered=True, **who(first)))
        prims.append(cred["primary"])
        supplied[first] = supplied.get(first, 0) + 1
    withheld = []
    if conflicts:
        if FAULT == "G18" and all(py_equal["c"]):
            hit("G18")  # a difference invisible to Python equality does not withhold
        else:
            withheld.append("EVALUATED-RESULT-CONFLICT")
    if inconsistent:
        if FAULT == "G18" and all(py_equal["i"]):
            hit("G18")
        else:
            withheld.append("ORIGINAL-RESULT-INCONSISTENT")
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
    return out


def project(res):
    """The Repair 3 §2.5 projection (unchanged)."""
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
