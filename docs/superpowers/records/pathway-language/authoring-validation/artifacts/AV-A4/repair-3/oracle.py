#!/usr/bin/env python3
"""AV-A4 Repair 3 independent oracle. Committed with the expectations, BEFORE account3.py exists; never imports it.

1. matrix_expect(abstract): the expected projection of one world-M history, computed from the ABSTRACT records
   (ids, sequences, links, per-case symbols, report/binding flags) by the decision table of expectations.md §5.
   It never reads a report, a fingerprint or a field: the implementation reads only the concrete JSON.
2. malformed_expect(...): the expected refusal codes of a malformed retry, from the hand table of expectations.md §6.
"""

SYM_PRIMARY = {"A": "match", "B": "mismatch", "B2": "mismatch", "NE": "not-evaluated", "INV": "invalid", "INC": "incompatible"}
ELIGIBLE = {"A", "B", "B2"}
PATH = {"f": "/status/value", "p": "/decision/value"}
KEYS = [("c1", "f"), ("c1", "p"), ("c2", "f"), ("c2", "p")]


def key_str(c, t):
    return c + "/" + t


def item_values(content):
    """{(case, target): symbol} from the abstract per-case symbols."""
    out = {}
    for cid, sym in zip(("c1", "c2"), content):
        if isinstance(sym, tuple):
            out[(cid, "f")], out[(cid, "p")] = sym[1], sym[2]
        else:
            out[(cid, "f")] = out[(cid, "p")] = sym
    return out


def differences(t, a, b):
    """The differing observation members between two eligible symbols (expectations.md §4.3)."""
    if a == b:
        return []
    if "A" in (a, b):
        return ["#status", PATH[t]]
    return [PATH[t]]


def measure(primaries, withheld=()):
    counts = {}
    for p in primaries:
        counts[p] = counts.get(p, 0) + 1
    d = len(primaries)
    ne = counts.get("not-evaluated", 0)
    status = "empty" if d == 0 else "complete" if ne == 0 else "not-evaluated" if ne == d else "partial"
    num = counts.get("match", 0)
    diag = f"{num}/{d}" if status == "complete" else None
    return {"status": status, "numerator": num, "counts": dict(sorted(counts.items())), "diagnosticScore": diag,
            "score": diag if not withheld else None, "withheld": sorted(withheld), "claimed": not withheld}


def same_record(x, y):
    return all(x[k] == y[k] for k in ("id", "seq", "retryOf", "content", "report", "binding"))


def matrix_expect(recs):
    orig, retries = recs[0], recs[1:]
    if orig["invalid"]:
        return {"outcome": "ORIGINAL-INVALID", "original": None, "refused": [], "retry": None}
    ovals = item_values(orig["content"])
    omeas = measure([SYM_PRIMARY[ovals[k]] for k in KEYS])
    om = {k: omeas[k] for k in ("status", "numerator", "score", "counts")}
    has_ne = any(v == "NE" for v in ovals.values())
    reasons = []
    for i, r in enumerate(retries):
        pos = i + 1
        rs = set()
        group = [x for j, x in enumerate(recs) if x["id"] == r["id"]]
        if len(group) > 1:
            rs.add("ATTEMPT-ID-DUPLICATE" if all(same_record(x, group[0]) for x in group) else "ATTEMPT-ID-CONFLICT")
        if not r["seq"] > orig["seq"]:
            rs.add("ATTEMPT-SEQUENCE-INVALID")
        elif any(j != pos and x["id"] != r["id"] and x["seq"] == r["seq"] for j, x in enumerate(recs) if j > 0):
            rs.add("ATTEMPT-SEQUENCE-DUPLICATE")
        ro = r["retryOf"]
        if ro is None:
            rs.add("RETRY-LINK-MISSING")
        elif ro == r["id"]:
            rs.add("RETRY-SELF-REFERENCE")
        elif ro != orig["id"]:
            others = {x["id"] for j, x in enumerate(recs) if j != pos}
            rs.add("RETRY-LINK-INVALID" if ro in others else "RETRY-ORIGINAL-UNKNOWN")
        if not has_ne:
            rs.add("RETRY-NOT-PERMITTED")
        if r["report"] == "missing":
            rs.add("ATTEMPT-REPORT-MISSING")
        elif r["report"] == "malformed":
            rs.add("RETRY-REPORT-INVALID")
        elif r["binding"] == "other":
            rs.add("RETRY-BINDING-DIFFERS")
        reasons.append(sorted(rs))
    refused = sorted(([r["id"], r["seq"], rs] for r, rs in zip(retries, reasons) if rs), key=lambda e: (e[1], e[0], e[2]))
    admitted = sorted((r for r, rs in zip(retries, reasons) if not rs), key=lambda r: r["seq"])
    out = {"outcome": "ASSESSED", "original": om, "refused": refused, "retry": None}
    if not admitted:
        return out
    avals = [(r, item_values(r["content"])) for r in admitted]
    items, conflicts, inconsistent, supplied = {}, [], [], {}
    for (c, t) in KEYS:
        k = (c, t)
        ov = ovals[k]
        if ov != "NE":
            items[key_str(c, t)] = [SYM_PRIMARY[ov], orig["id"], False]
            if ov in ELIGIBLE:
                for r, vals in avals:
                    if vals[k] in ELIGIBLE and vals[k] != ov:
                        inconsistent.append([key_str(c, t), r["id"], differences(t, ov, vals[k])])
            continue
        first = next(((r, vals) for r, vals in avals if vals[k] in ELIGIBLE), None)
        if first is None:
            items[key_str(c, t)] = ["not-evaluated", orig["id"], False]
            continue
        fr, fv = first
        items[key_str(c, t)] = [SYM_PRIMARY[fv[k]], fr["id"], True]
        supplied[fr["id"]] = supplied.get(fr["id"], 0) + 1
        for r, vals in avals:
            if r["seq"] > fr["seq"] and vals[k] in ELIGIBLE and vals[k] != fv[k]:
                conflicts.append([key_str(c, t), fr["id"], r["id"], differences(t, fv[k], vals[k])])
    withheld = (["EVALUATED-RESULT-CONFLICT"] if conflicts else []) + (["ORIGINAL-RESULT-INCONSISTENT"] if inconsistent else [])
    m = measure([items[key_str(c, t)][0] for c, t in KEYS], withheld)
    out["retry"] = {"admitted": [r["id"] for r in admitted], "contributing": [r["id"] for r in admitted if r["id"] in supplied],
                    "attempts": [[r["id"], supplied.get(r["id"], 0), sum(1 for k in KEYS if vals[k] in ELIGIBLE)] for r, vals in avals],
                    "items": items, "conflicts": conflicts, "inconsistent": inconsistent, "measure": m}
    return out


# ---------------------------------------------------------------- malformed retries (expectations.md §6)

VALID_VARIANTS = {  # (field type, variant) pairs that are structurally VALID: excluded from the catalogue as not malformed
    ("label", "missing"), ("label", "empty"), ("label", "space"),
    ("reason", "empty"), ("reason", "space"),
}
ORIGINAL_ALSO_VALID = {("/sequence", "int"), ("/report/inputs/binding", "contradicts")}  # sequence 1 and another binding are valid for an original


def retry_codes(pointer, ftype, variant):
    """Expected refusal codes of a malformed retry r1 (followed by a valid r2), or None when the pair is valid."""
    if (ftype, variant) in VALID_VARIANTS:
        return None
    if variant == "contradicts" and pointer.startswith("/report/inputs/"):
        return {"/report/inputs/execution": ["ATTEMPT-REPORT-CONTRADICTS", "RETRY-INPUTS-DIFFER"],
                "/report/inputs/actualResults": ["ATTEMPT-REPORT-CONTRADICTS"],
                "/report/inputs/binding": ["RETRY-BINDING-DIFFERS"],
                "/report/inputs/predictions/0": ["RETRY-BASELINE-DIFFERS"]}[pointer]
    if pointer.startswith("/report/"):
        return ["RETRY-REPORT-INVALID"]
    if pointer == "/report":
        if variant == "missing":
            return ["ATTEMPT-RECORD-INVALID", "ATTEMPT-REPORT-MISSING"]
        if variant == "null":
            return ["ATTEMPT-REPORT-MISSING"]
        return ["RETRY-REPORT-INVALID"]
    if pointer == "/sequence":
        return ["ATTEMPT-RECORD-INVALID", "ATTEMPT-SEQUENCE-INVALID"] if variant == "missing" else ["ATTEMPT-SEQUENCE-INVALID"]
    if pointer == "/retryOf":
        if variant == "missing":
            return ["ATTEMPT-RECORD-INVALID", "RETRY-LINK-MISSING"]
        if variant == "null":
            return ["RETRY-LINK-MISSING"]
        return ["ATTEMPT-RECORD-INVALID"]
    if ftype == "fp" and variant == "contradicts":
        return ["ATTEMPT-REPORT-CONTRADICTS"]
    return ["ATTEMPT-RECORD-INVALID"]


def original_invalid(pointer, ftype, variant):
    """True when the mutated original must give ORIGINAL-INVALID; False when the pair is valid for an original."""
    if (ftype, variant) in VALID_VARIANTS or (pointer, variant) in ORIGINAL_ALSO_VALID:
        return False
    return True


LOCATED_CODES = {"ATTEMPT-RECORD-INVALID", "RETRY-REPORT-INVALID", "ATTEMPT-SEQUENCE-INVALID"}


def needs_location(codes, variant):
    """A structural refusal must name where: some diagnostic pointer p equals the mutated pointer M, lies below M,
    or lies at most two levels above M (expectations.md §6.3). Semantic codes carry no location requirement."""
    return variant != "contradicts" and (codes is True or bool(set(codes) & LOCATED_CODES))


def located(pointers, m):
    def depth(x):
        return 0 if x == "" else x.count("/")
    return any(p == m or p.startswith(m + "/") or (m.startswith(p + "/") and depth(m) - depth(p) <= 2) for p in pointers)
