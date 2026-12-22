#!/usr/bin/env python3
"""AV-A4 Repair 4 independent oracle. Committed with the expectations, BEFORE account4.py exists; never imports it.

It decides the expected outcome of every generated history (expectations.md §6) from the accepted rules alone:
  * jeq / mseq: JSON equality written as a structural recursion over JSON types (null, boolean, number, string,
    array, object). It does not use canonical serialization, so it is independent of the implementation's approach.
  * subst_expect: the contract of each member position (expectations.md §2.2-2.4, Repair 3 §2.2 unchanged), read
    from the position of the substituted member in the unmodified input record.
  * the TYPEEQ / MSET / MULTI expectations.
"""
import re

SETS = {"causes", "holes", "unresolvedComponents", "qualifications", "codes", "unresolvedBindings"}
ID_RE = re.compile(r"[A-Za-z][A-Za-z0-9._:-]*")
ARI, ASI, ARM, RLM, RRI = "ATTEMPT-RECORD-INVALID", "ATTEMPT-SEQUENCE-INVALID", "ATTEMPT-REPORT-MISSING", "RETRY-LINK-MISSING", "RETRY-REPORT-INVALID"
CF, IN = "EVALUATED-RESULT-CONFLICT", "ORIGINAL-RESULT-INCONSISTENT"
UNEVALUATED = ("not-evaluated", "not-compared")


# ---------------------------------------------------------------- JSON equality (expectations.md §3)

def jtype(v):
    if v is None:
        return "null"
    if v is True or v is False:
        return "boolean"
    if type(v) is int:
        return "number"
    if type(v) is str:
        return "string"
    if type(v) is list:
        return "array"
    if type(v) is dict:
        return "object"
    return "other:" + type(v).__name__


def jeq(a, b):
    ta, tb = jtype(a), jtype(b)
    if ta != tb:
        return False
    if ta == "array":
        return len(a) == len(b) and all(jeq(x, y) for x, y in zip(a, b))
    if ta == "object":
        return set(a) == set(b) and all(jeq(a[k], b[k]) for k in a)
    return a == b  # same JSON type: null, booleans, integers or exact code-point strings


def mseq(a, b):
    """Multiset equality (a declared set member): a one-to-one pairing under jeq; multiplicity counts."""
    if jtype(a) != "array" or jtype(b) != "array":
        return jeq(a, b)
    rest = list(b)
    for x in a:
        for i, y in enumerate(rest):
            if jeq(x, y):
                del rest[i]
                break
        else:
            return False
    return not rest


def field_eq(path, a, b):
    return mseq(a, b) if path.rsplit("/", 1)[-1] in SETS else jeq(a, b)


# ---------------------------------------------------------------- value contracts

def encodable(v):
    """Every string and member name, at any depth, is a sequence of Unicode scalar values (no unpaired surrogate)."""
    stack = [v]
    while stack:
        x = stack.pop()
        if type(x) is str:
            if any(0xD800 <= ord(ch) <= 0xDFFF for ch in x):
                return False
        elif type(x) is list:
            stack.extend(x)
        elif type(x) is dict:
            for k, y in x.items():
                if any(0xD800 <= ord(ch) <= 0xDFFF for ch in k):
                    return False
                stack.append(y)
    return True


def depth(v):
    d, stack = 0, [(v, 0)]
    while stack:
        x, n = stack.pop()
        d = max(d, n)
        if type(x) is list:
            stack.extend((y, n + 1) for y in x)
        elif type(x) is dict:
            stack.extend((y, n + 1) for y in x.values())
    return d


def vocab(v):
    """A field value: JSON without non-integer numbers, integers within +-(2^53-1), nesting at most 64, encodable."""
    stack = [v]
    while stack:
        x = stack.pop()
        t = jtype(x)
        if t == "number" and abs(x) > 2 ** 53 - 1:
            return False
        if t.startswith("other"):
            return False
        if t == "array":
            stack.extend(x)
        elif t == "object":
            stack.extend(x.values())
    return depth(v) <= 64 and encodable(v)


def text(v):
    return type(v) is str and encodable(v)


# ---------------------------------------------------------------- SUBST (expectations.md §6.4)

def get(rec, parts):
    d = rec
    for p in parts:
        d = d[int(p)] if isinstance(d, list) else d[p]
    return d


def subst_expect(which, rec, pointer, value, kind, MISSING):
    """{'kind': 'noop'} | {'kind': 'invalid', 'codes': [...]} | {'kind': 'valid', 'effect': None | ('obs', ci, ii, path) |
    'orig-seq'}. rec is the UNMODIFIED record (r for 'retry', o for 'original')."""
    if kind == "add":
        return {"kind": "invalid", "codes": [RRI] if pointer.startswith("/report") else [ARI]}
    parts = pointer.split("/")[1:]
    old = get(rec, parts)
    if value is not MISSING and jeq(value, old):
        return {"kind": "noop"}
    pat = "/" + "/".join("*" if p.isdigit() else p for p in parts)
    inv = lambda codes: {"kind": "invalid", "codes": codes}
    ok = lambda effect=None: {"kind": "valid", "effect": effect}
    gone = value is MISSING
    original = which == "original"
    # ---- envelope
    if pat == "/attemptId":
        if text(value) and len(value) <= 128 and ID_RE.fullmatch(value):
            raise ValueError("a valid identifier is not in the pool")
        return inv([ARI])
    if pat == "/sequence":
        if gone:
            return inv([ARI, ASI])
        if jtype(value) == "number" and value >= 0:
            if original:
                return ok("orig-seq") if value == 1 else inv(None)
            return inv([ASI]) if value <= 0 else (_ for _ in ()).throw(ValueError("unexpected sequence"))
        return inv([ASI])
    if pat == "/retryOf":
        if original:
            return inv(None)
        if gone:
            return inv([ARI, RLM])
        if value is None:
            return inv([RLM])
        return inv([ARI])
    if pat.startswith("/execution") or pat.startswith("/actualResults"):
        return inv([ARI])
    if pat == "/report":
        if gone:
            return inv([ARI, ARM])
        return inv([ARM]) if value is None else inv([RRI])
    rinv = inv([RRI])
    # ---- report: identity, inputs and summaries
    if pat in ("/report/formatVersion", "/report/policy", "/report/track", "/report/cases", "/report/submission",
               "/report/submission/verdict", "/report/submission/cases", "/report/cases/*", "/report/cases/*/caseId",
               "/report/cases/*/verdict", "/report/cases/*/reasons/*", "/report/cases/*/items", "/report/cases/*/items/*",
               "/report/submission/reasons/*") or pat.startswith("/report/inputs"):
        return rinv
    if pat in ("/report/submission/reasons", "/report/cases/*/reasons", "/report/submission/cases/passed") or pat.startswith("/report/submission/cases/"):
        return rinv  # a different reason list or count no longer follows (equal values are no-ops above)
    ci = int(parts[2])
    case = rec["report"]["cases"][ci]
    if pat == "/report/cases/*/class":
        if value is None and all(i["status"] in UNEVALUATED for i in case["items"]):
            return ok()
        return rinv
    if pat == "/report/cases/*/untested":
        return ok() if jtype(value) == "array" and not value else rinv
    if pat.startswith("/report/cases/*/untested/*"):
        u = case["untested"][int(parts[4])]
        if pat == "/report/cases/*/untested/*":
            return ok() if gone else rinv
        if pat in ("/report/cases/*/untested/*/output", "/report/cases/*/untested/*/kind", "/report/cases/*/untested/*/reason"):
            return ok() if text(value) else rinv
        if pat == "/report/cases/*/untested/*/fields":
            return ok() if jtype(value) == "array" and not value else rinv
        if pat == "/report/cases/*/untested/*/fields/*":
            return ok() if gone else rinv
        f = u["fields"][int(parts[6])]
        others = [g["path"] for g in u["fields"] if g is not f]
        m = parts[7]
        if m == "path":
            return ok() if text(value) and (value == "" or value.startswith("/")) and value not in others else rinv
        if m == "class":
            return rinv
        if m == "reason":
            return ok() if value is None or text(value) else rinv
        if m in ("expected", "actual"):
            return ok() if not gone and vocab(value) else rinv
        raise ValueError(pointer)
    ii = int(parts[4])
    it = case["items"][ii]
    if pat in ("/report/cases/*/items/*/targetId", "/report/cases/*/items/*/kind", "/report/cases/*/items/*/scope",
               "/report/cases/*/items/*/from", "/report/cases/*/items/*/status"):
        return rinv
    if pat == "/report/cases/*/items/*/declarationId":
        return ok() if value is None and it["status"] in UNEVALUATED else rinv
    if pat == "/report/cases/*/items/*/fields":
        return rinv  # an empty list for an observed item, or another value (an empty list for [] is a no-op)
    f = it["fields"][int(parts[6])]
    if pat == "/report/cases/*/items/*/fields/*":
        rest = [g for g in it["fields"] if g is not f]
        if gone and it["status"] == "matched" and any(g["class"] == "matched" for g in rest):
            return ok(("obs", ci, ii, f["path"]))
        return rinv
    m = parts[7]
    if m in ("path", "class"):
        return rinv
    if m == "reason":
        return ok(("obs", ci, ii, f["path"])) if value is None or text(value) else rinv
    if m in ("expected", "actual"):
        other = f["actual" if m == "expected" else "expected"]
        if f["class"] == "matched":
            return rinv  # the other side is unchanged and differs (an equal value is a no-op above)
        if f["class"] == "untested":
            return ok(("obs", ci, ii, f["path"])) if not gone and vocab(value) else rinv
        raise ValueError(f"field class {f['class']} not in the base world")
    raise ValueError(pointer)


def subst_projection(which, rec_o, rec_r, pointer, value, kind, MISSING):
    """The reduced projection (expectations.md §6.1) expected for one SUBST history, or None for a no-op."""
    e = subst_expect(which, rec_r if which == "retry" else rec_o, pointer, value, kind, MISSING)
    if e["kind"] == "noop":
        return None, e
    keyname = lambda ci, ii: f"{rec_o['report']['cases'][ci]['caseId']}/{rec_o['report']['cases'][ci]['items'][ii]['targetId']}"
    full = {"admitted": ["a1", "a2"], "contributing": ["a1"], "conflicts": [], "inconsistent": [], "score": "8/8", "withheld": [], "claimed": True}
    if which == "original":
        if e["kind"] == "invalid":
            return {"outcome": "ORIGINAL-INVALID", "refused": [], "retry": None}, e
        if e["effect"] == "orig-seq":
            return {"outcome": "ASSESSED", "refused": [["a1", 1, [ASI]]],
                    "retry": dict(full, admitted=["a2"], contributing=["a2"])}, e
        if e["effect"] is None:
            return {"outcome": "ASSESSED", "refused": [], "retry": full}, e
        _, ci, ii, path = e["effect"]
        if rec_o["report"]["cases"][ci]["class"] != "evaluated":
            raise ValueError("an observation change in an unevaluated original case")
        k = keyname(ci, ii)
        return {"outcome": "ASSESSED", "refused": [], "retry": dict(full, inconsistent=[[k, "a1", [path]], [k, "a2", [path]]], score=None,
                                                                    withheld=[IN], claimed=False)}, e
    if e["kind"] == "invalid":
        aid = (None if value is MISSING else value) if pointer == "/attemptId" else "a1"
        seq = (None if value is MISSING else value) if pointer == "/sequence" else 1
        return {"outcome": "ASSESSED", "refused": [[aid, seq, sorted(e["codes"], key=lambda s: s.encode("utf-16-be"))]],
                "retry": dict(full, admitted=["a2"], contributing=["a2"])}, e
    if e["effect"] is None:
        return {"outcome": "ASSESSED", "refused": [], "retry": full}, e
    _, ci, ii, path = e["effect"]
    k = keyname(ci, ii)
    if rec_o["report"]["cases"][ci]["class"] == "evaluated":
        return {"outcome": "ASSESSED", "refused": [], "retry": dict(full, inconsistent=[[k, "a1", [path]]], score=None, withheld=[IN], claimed=False)}, e
    return {"outcome": "ASSESSED", "refused": [], "retry": dict(full, conflicts=[[k, "a1", "a2", [path]]], score=None, withheld=[CF], claimed=False)}, e


def needs_location(proj):
    """A structural refusal or an invalid original must name where (Repair 3 expectations §6.3)."""
    if proj["outcome"] == "ORIGINAL-INVALID":
        return True
    return any(set(e[2]) & {ARI, RRI, ASI} for e in proj["refused"])


def located(pointers, m):
    def dep(x):
        return 0 if x == "" else x.count("/")
    return any(p == m or p.startswith(m + "/") or (m.startswith(p + "/") and dep(m) - dep(p) <= 2) for p in pointers)


# ---------------------------------------------------------------- TYPEEQ / MSET / MULTI (expectations.md §6.2, §6.3, §6.5)

def pair_projection(equal, key, path, original=False):
    """World Y: two retries y1, y2 differing only at path of key (or, original=True, the original and one retry y1)."""
    if original:
        base = {"outcome": "ASSESSED", "refused": [], "retry": {"admitted": ["y1"], "contributing": ["y1"], "conflicts": [], "inconsistent": [],
                                                               "score": "6/6", "withheld": [], "claimed": True}}
        if not equal:
            base["retry"].update(inconsistent=[[key, "y1", [path]]], score=None, withheld=[IN], claimed=False)
        return base
    base = {"outcome": "ASSESSED", "refused": [], "retry": {"admitted": ["y1", "y2"], "contributing": ["y1"], "conflicts": [], "inconsistent": [],
                                                           "score": "6/6", "withheld": [], "claimed": True}}
    if not equal:
        base["retry"].update(conflicts=[[key, "y1", "y2", [path]]], score=None, withheld=[CF], claimed=False)
    return base


MULTI_CODES = {"B01": [RRI], "B02": [RRI], "B03": [RRI], "B04": [RRI], "B05": [RRI], "B06": [RRI], "B07": [ARI], "B08": [ARI], "B09": [RRI], "B10": [RRI]}


def multi_projection(spec):
    refused = sorted(([n.lower(), s, MULTI_CODES[n]] for n, s in spec.items() if n != "a1"), key=lambda e: e[1])
    view = None
    if "a1" in spec:
        view = {"admitted": ["a1"], "contributing": ["a1"], "conflicts": [], "inconsistent": [], "score": "8/8", "withheld": [], "claimed": True}
    return {"outcome": "ASSESSED", "refused": refused, "retry": view}
