#!/usr/bin/env python3
"""AV-A4 Repair 2 evidence helper. Written AFTER the expectations commit 771af3c7 (expectations.md, expected.json).

It holds the repaired reference retry accounting of AV-A4.md § Repair 2: attempt records, retry admission bound to the
original's execution AND comparison identities, ordering by append sequence, and per-item provenance of the retry view.
It is a reference for the specification, not AV-B9. It reads expected.json and never writes it.

It reuses, unchanged: check-a4.py compare() (the reference comparator) and repair-1/check-a4-r1.py record()/measure()
(the Repair 1 primary-outcome precedence and measure record). Neither file is edited. Repair 1's account() is
superseded by account() below and kept as committed evidence.

Faults F01-F18 are switches read by the branch they name; each branch counts a hit only when the defective behaviour
differs from the correct one. A fault is detected only if it hit and the failing checks equal the predicted set exactly.

  python3 check-a4-r2.py [--lib <libs/pathway-language with dist/>]     exit 0 when everything holds as predicted
"""
import copy
import importlib.util
import itertools
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
A4 = os.path.dirname(HERE)
REPO = os.path.abspath(os.path.join(HERE, *[".."] * 8))
_spec = importlib.util.spec_from_file_location("check_a4_r1", os.path.join(A4, "repair-1", "check-a4-r1.py"))
r1 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(r1)
ca, a3 = r1.ca, r1.a3
EXPECTED = json.load(open(os.path.join(HERE, "expected.json"), encoding="utf-8"))
FAULT = None
HITS = {}
NE = "not-evaluated"
INF = float("inf")


def hit(k):
    HITS[k] = HITS.get(k, 0) + 1


def cu(s):
    return s.encode("utf-16-be")


def canon(v):
    return a3.canonical(v)


def fp(doc):
    return None if doc is None else a3.fingerprint(doc)


# ---------------------------------------------------------------- documents and reports (inputs)

_DOCS = {}


def doc(name):
    if name not in _DOCS:
        if name == "ID-10":
            _DOCS[name] = r1.scenarios()[0]["ID-10"][2]
        elif os.path.exists(os.path.join(HERE, "examples", name + ".json")):
            with open(os.path.join(HERE, "examples", name + ".json"), encoding="utf-8") as f:
                _DOCS[name] = a3.strict(f.read())
        else:
            _DOCS[name] = ca.load(name + ".json")
    return copy.deepcopy(_DOCS[name])


def resolve(v):
    if isinstance(v, list):
        return [resolve(x) for x in v]
    if isinstance(v, dict) and set(v) == {"fp"}:
        return fp(doc(v["fp"]))
    if isinstance(v, dict) and set(v) == {"revision"}:  # synthetic revision identity (constructed reports only)
        return a3.digest("ppl-av-prediction-revision/1", {"revisionId": v["revision"]})
    return v


def pointer(d, path):
    parts = path.lstrip("/").split("/")
    for p in parts[:-1]:
        d = d[p]
    return d, parts[-1]


_REPORTS = {}


def report(name):
    if name not in _REPORTS:
        spec = EXPECTED["reports"][name]
        if "committed" in spec:
            r = ca.load(spec["committed"] + ".json")
        elif "compare" in spec:
            b, p, a = spec["compare"]
            r = ca.compare(doc(b), doc(p), doc(a), None, None)
        else:
            r = copy.deepcopy(report(spec["edit"]))
            for op in spec["ops"]:
                if op[0] == "set":
                    d, k = pointer(r, op[1])
                    d[k] = resolve(op[2])
                elif op[0] == "del":
                    d, k = pointer(r, op[1])
                    del d[k]
                elif op[0] == "item":
                    c = next(c for c in r["cases"] if c["caseId"] == op[1])
                    next(i for i in c["items"] if i["targetId"] == op[2])[op[3]] = op[4]
        _REPORTS[name] = r
    return copy.deepcopy(_REPORTS[name])


# ---------------------------------------------------------------- reference accounting (AV-A4.md § Repair 2)

MEMBERS = {"attemptId", "sequence", "retryOf", "execution", "actualResults", "report", "label"}
IDENTITY = (("policy",), ("track",), ("inputs", "binding"), ("inputs", "predictions"), ("inputs", "execution"), ("inputs", "actualResults"))


def is_fp(v):
    return isinstance(v, dict) and set(v) == {"scheme", "sha256"} and all(isinstance(x, str) for x in v.values())


def valid_seq(v):
    return type(v) is int


def get(d, path):
    for p in path:
        if not isinstance(d, dict) or d.get(p) is None:
            return None
        d = d[p]
    return d


def observations(rep, keys):
    """{key: (record, item, count)} for the baseline keys in a report. Reasons belonging to no case that decide validity
    or compatibility (ranks 1-2) apply to every item, as in Repair 1 entries_from_report()."""
    cases = rep.get("cases") or []
    case_reasons = {x for c in cases for x in c.get("reasons", [])}
    sub = [x for x in (rep.get("submission") or {}).get("reasons", []) if x not in case_reasons and ca.rank_of(x) <= 2]
    want = set(keys)
    found, extra = {}, 0
    for c in cases:
        for i in c.get("items", []):
            k = f"{c['caseId']}/{i['targetId']}"
            if k not in want:
                extra += 1
                continue
            found.setdefault(k, []).append((r1.record(i["status"], list(c.get("reasons", [])) + sub), i))
    out = {k: (v[0][0], v[0][1]) for k, v in found.items() if len(v) == 1}
    complete = extra == 0 and len(out) == len(want) and all(len(v) == 1 for v in found.values())
    return out, complete


def obs_value(rec, item):
    return canon([rec["primary"], item["status"], item.get("fields")])


def has_result(o):
    return o is not None and o[0]["primary"] != NE


def validate_original(orig, baseline, keys):
    why = []
    if not isinstance(orig, dict) or set(orig) - MEMBERS or not isinstance(orig.get("attemptId"), str) or not orig.get("attemptId"):
        raise ValueError("ORIGINAL-INVALID: record shape")
    rep = orig.get("report")
    if orig.get("retryOf") is not None:
        why.append("retryOf")
    if not valid_seq(orig.get("sequence")):
        why.append("sequence")
    if rep is None:
        why.append("report")
    else:
        if orig.get("execution") != get(rep, ("inputs", "execution")) or orig.get("actualResults") != get(rep, ("inputs", "actualResults")):
            why.append("declared identity contradicts the report")
        if rep.get("track") != "original":
            why.append("track")
        if get(rep, ("inputs", "predictions")) != [baseline]:
            why.append("baseline")
        if not observations(rep, keys)[1]:
            why.append("baseline keys")
    if why:
        raise ValueError("ORIGINAL-INVALID: " + ", ".join(why))


def admission(orig, retries, baseline, keys, orig_obs):
    """Reasons for every later record (§1.4). Every check is independent; every reason is kept."""
    orep = orig["report"]
    has_ne = any(o[0]["primary"] == NE for o in orig_obs.values())
    records = [orig] + list(retries)
    retry_ids = {r.get("attemptId") for r in retries if isinstance(r, dict) and isinstance(r.get("attemptId"), str)}
    out = []
    for idx, r in enumerate(retries):
        reasons = set()

        def bypass(code, fault, cond):
            """Adds code when cond holds, unless one of the named faults is on (then counts the hit)."""
            if cond:
                if FAULT in fault:
                    hit(FAULT)
                else:
                    reasons.add(code)
        if not isinstance(r, dict):
            out.append(["ATTEMPT-RECORD-INVALID"])
            continue
        aid = r.get("attemptId")
        if set(r) - MEMBERS or not isinstance(aid, str) or not aid or not is_fp(r.get("execution")) or not is_fp(r.get("actualResults")):
            reasons.add("ATTEMPT-RECORD-INVALID")
        if isinstance(aid, str):
            same = [x for j, x in enumerate(records) if isinstance(x, dict) and x.get("attemptId") == aid and x is not r]
            if same:
                identical = all(canon(x) == canon(r) for x in same) and len({canon(x) for x in same}) == 1
                bypass("ATTEMPT-ID-DUPLICATE" if identical else "ATTEMPT-ID-CONFLICT", ("F08",), True)
        seq = r.get("sequence")
        if not (valid_seq(seq) and seq > orig["sequence"]):
            reasons.add("ATTEMPT-SEQUENCE-INVALID")
        elif any(isinstance(x, dict) and x is not r and x.get("attemptId") != aid and x.get("sequence") == seq and valid_seq(x.get("sequence"))
                 for x in retries):
            reasons.add("ATTEMPT-SEQUENCE-DUPLICATE")
        ro = r.get("retryOf")
        bypass("RETRY-LINK-MISSING", ("F07",), ro is None)
        bypass("RETRY-SELF-REFERENCE", ("F07",), ro is not None and ro == aid)
        bypass("RETRY-LINK-INVALID", ("F07",), ro is not None and ro != aid and ro != orig["attemptId"] and ro in retry_ids)
        bypass("RETRY-ORIGINAL-UNKNOWN", ("F07",), ro is not None and ro != aid and ro != orig["attemptId"] and ro not in retry_ids)
        if not has_ne:
            reasons.add("RETRY-NOT-PERMITTED")
        rep = r.get("report")
        if rep is None:
            reasons.add("ATTEMPT-REPORT-MISSING")
            if FAULT == "F06" and r.get("execution") != get(orep, ("inputs", "execution")):
                hit("F06")
                reasons.add("RETRY-INPUTS-DIFFER")
        else:
            if any(get(rep, p) is None for p in IDENTITY):
                reasons.add("RETRY-REPORT-INVALID")
            rx, rar = get(rep, ("inputs", "execution")), get(rep, ("inputs", "actualResults"))
            contradicts = (rx is not None and r.get("execution") != rx) or (rar is not None and r.get("actualResults") != rar)
            bypass("ATTEMPT-REPORT-CONTRADICTS", ("F06",), contradicts)
            if FAULT == "F06":  # trusts the declaration
                differs_true = rx is not None and rx != get(orep, ("inputs", "execution"))
                differs_declared = r.get("execution") != get(orep, ("inputs", "execution"))
                if differs_true != differs_declared:
                    hit("F06")
                if differs_declared:
                    reasons.add("RETRY-INPUTS-DIFFER")
            elif rx is not None and rx != get(orep, ("inputs", "execution")):
                reasons.add("RETRY-INPUTS-DIFFER")
            comparison = ("F01",)
            bypass("RETRY-POLICY-DIFFERS", comparison, rep.get("policy") is not None and rep.get("policy") != orep.get("policy"))
            bypass("RETRY-TRACK-DIFFERS", comparison + ("F05",), rep.get("track") is not None and rep.get("track") != "original")
            rb = get(rep, ("inputs", "binding"))
            bypass("RETRY-BINDING-DIFFERS", comparison + ("F03",), rb is not None and rb != get(orep, ("inputs", "binding")))
            rp = get(rep, ("inputs", "predictions"))
            bypass("RETRY-BASELINE-DIFFERS", comparison + ("F02",), rp is not None and rp != [baseline])
            ro_obs, complete = observations(rep, keys)
            if not complete:
                reasons.add("RETRY-REPORT-INVALID")
            mapping = False
            for k, (_, item) in ro_obs.items():
                oi = orig_obs[k][1]
                if any(item.get(f) != oi.get(f) for f in ("kind", "scope", "from")):
                    mapping = True
                if item.get("declarationId") is not None and oi.get("declarationId") is not None and item["declarationId"] != oi["declarationId"]:
                    mapping = True
            bypass("RETRY-MAPPING-DIFFERS", comparison + ("F04",), mapping)
        out.append(sorted(reasons, key=cu))
    return out


def seq_key(r):
    s = r.get("sequence") if isinstance(r, dict) else None
    return (s if valid_seq(s) else INF, cu(json.dumps(r.get("attemptId") if isinstance(r, dict) else None)), cu(canon(r) if isinstance(r, dict) else "null"))


def account(baseline, keys, original, retries, independent=True):
    """AV-A4.md § Repair 2. `original` is the attempt the measure-1 record designates (never found by position);
    `retries` are the later records of its history, in any order."""
    keys = sorted((f"{c}/{t}" for c, t in keys), key=cu)
    validate_original(original, baseline, keys)
    orig_obs, _ = observations(original["report"], keys)
    orig_fp = fp(original["report"])
    orig_entries = [(k, orig_obs[k][0]) for k in keys]
    reasons = admission(original, retries, baseline, keys, orig_obs)
    admitted = [r for r, rs in zip(retries, reasons) if not rs]
    refused = sorted(({"attemptId": r.get("attemptId") if isinstance(r, dict) else None,
                       "sequence": r.get("sequence") if isinstance(r, dict) else None, "reasons": rs}
                      for r, rs in zip(retries, reasons) if rs),
                     key=lambda e: (e["sequence"] if valid_seq(e["sequence"]) else INF, cu(json.dumps(e["attemptId"])), cu(canon(e["reasons"]))))
    candidates = sorted(admitted, key=seq_key)
    if FAULT == "F14":
        in_input = [r for r in retries if any(r is a for a in admitted)]
        if [id(x) for x in in_input] != [id(x) for x in candidates]:
            hit("F14")
        candidates = in_input
    if FAULT == "F13":
        extra = [r for r, rs in zip(retries, reasons) if rs and isinstance(r, dict)]
        if extra:
            hit("F13")
        candidates = sorted(candidates + extra, key=seq_key)
    out = {"original": r1.measure(orig_entries, len(keys), independent), "refused": refused, "retry": None,
           "_originalItems": {k: orig_obs[k][0]["primary"] for k in keys}}
    if not candidates:
        return out
    cobs = [(r, observations(r["report"], keys)[0] if r.get("report") else {}) for r in candidates]

    def prov(r, rec, recovered):
        return {"primary": rec["primary"], "attribution": rec["attribution"], "recovered": recovered, "attempt": r["attemptId"],
                "sequence": r["sequence"], "report": fp(r.get("report")), "actualResults": r.get("actualResults")}
    items, entries, inconsistent, conflicts = {}, [], [], []
    for k in keys:
        o = orig_obs[k]
        if o[0]["primary"] != NE:
            supplier, rec = original, o[0]
            for r, ob in cobs:
                if has_result(ob.get(k)) and obs_value(*ob[k]) != obs_value(*o):
                    inconsistent.append({"key": k, "attempt": r["attemptId"], "sequence": r["sequence"],
                                         "original": o[0]["primary"], "observed": ob[k][0]["primary"]})
            if FAULT == "F12":
                first = next(((r, ob) for r, ob in cobs if has_result(ob.get(k)) and obs_value(*ob[k]) != obs_value(*o)), None)
                if first:
                    hit("F12")
                    supplier, rec = first[0], first[1][k][0]
            items[k] = prov(supplier, rec, False)
            entries.append((k, rec))
            continue
        found = next(((r, ob) for r, ob in cobs if has_result(ob.get(k))), None)
        if found is None:
            items[k] = prov(original, o[0], False)
            entries.append((k, o[0]))
            continue
        supplier, credited = found[0], found[1][k]
        for r, ob in cobs:
            if r is not supplier and has_result(ob.get(k)) and obs_value(*ob[k]) != obs_value(*credited):
                conflicts.append({"key": k, "credited": supplier["attemptId"], "attempt": r["attemptId"], "sequence": r["sequence"],
                                  "creditedPrimary": credited[0]["primary"], "observedPrimary": ob[k][0]["primary"]})
        if FAULT == "F11" and credited[0]["primary"] != "match":
            later = next(((r, ob) for r, ob in cobs if seq_key(r) > seq_key(supplier) and has_result(ob.get(k)) and ob[k][0]["primary"] == "match"), None)
            if later:
                hit("F11")
                supplier, credited = later[0], later[1][k]
        shown = supplier
        if FAULT == "F09" and candidates[0] is not supplier:
            hit("F09")
            shown = candidates[0]
        if FAULT == "F10" and candidates[-1] is not supplier:
            hit("F10")
            shown = candidates[-1]
        items[k] = prov(shown, credited[0], True)
        if FAULT == "F18":
            hit("F18")
            items[k]["report"] = orig_fp
        entries.append((k, credited[0]))
        if FAULT == "F17":
            hit("F17")
            entries.append((k, credited[0]))
    if FAULT == "F15" and (inconsistent or conflicts):
        hit("F15")
        inconsistent, conflicts = [], []
    m = r1.measure(entries, len(keys), independent)
    seqs = {}
    for v in items.values():
        if v["attempt"] != original["attemptId"] or v["sequence"] != original["sequence"]:
            seqs.setdefault((v["attempt"], v["sequence"]), v["sequence"])
    contributing = [a for (a, _), s in sorted(seqs.items(), key=lambda x: (x[1] if valid_seq(x[1]) else INF, cu(x[0][0])))]
    admitted_ids = [r["attemptId"] for r in (sorted(admitted, key=seq_key) if FAULT != "F14" else [r for r in retries if any(r is a for a in admitted)])]
    out["retry"] = {"measure": m, "admitted": admitted_ids, "contributing": contributing, "items": items,
                    "inconsistent": sorted(inconsistent, key=lambda e: (cu(e["key"]), e["sequence"])),
                    "conflicts": sorted(conflicts, key=lambda e: (cu(e["key"]), e["sequence"]))}
    if FAULT == "F16" and canon(out["original"]) != canon(m):
        hit("F16")
        out["original"] = m
    return out


# ---------------------------------------------------------------- scenarios

def keys_of(baseline_doc):
    return [(e["caseId"], e["targetId"]) for e in baseline_doc["expectations"]]


def attempt(spec, is_original=False):
    rep = report(spec["report"]) if spec.get("report") else None
    a = {"attemptId": spec["attemptId"], "sequence": spec["sequence"], "retryOf": None if is_original else spec.get("retryOf"),
         "execution": get(rep, ("inputs", "execution")) if rep else None, "actualResults": get(rep, ("inputs", "actualResults")) if rep else None,
         "report": rep}
    if not is_original and "retryOf" not in spec:
        del a["retryOf"]
    for k, v in spec.items():
        if k in ("attemptId", "sequence", "retryOf", "report"):
            continue
        if k == "execution":
            a[k] = get(report(v["executionOf"]), ("inputs", "execution"))
        elif k == "actualResults":
            a[k] = get(report(v["actualResultsOf"]), ("inputs", "actualResults"))
        else:
            a[k] = v
    return a


def build_case(cid):
    c = EXPECTED["cases"][cid]
    base = doc(c["baseline"])
    return fp(base), keys_of(base), attempt(c["original"], True), [attempt(s) for s in c["retries"]]


def normalize(res):
    def meas(m):
        return {"denominator": m["denominator"], "status": m["status"], "numerator": m["numerator"], "score": m["score"],
                "counts": {k: v for k, v in sorted(m["counts"].items()) if v}}
    v = res["retry"]
    return {"original": meas(res["original"]), "refused": res["refused"],
            "retry": None if v is None else {
                "measure": meas(v["measure"]), "admitted": v["admitted"], "contributing": v["contributing"],
                "items": {k: {"primary": i["primary"], "attempt": i["attempt"], "recovered": i["recovered"]} for k, i in v["items"].items()},
                "inconsistent": [{k: e[k] for k in ("key", "attempt", "original", "observed")} for e in v["inconsistent"]],
                "conflicts": [{k: e[k] for k in ("key", "credited", "attempt", "creditedPrimary", "observedPrimary")} for e in v["conflicts"]]}}


def run_case(cid):
    b, k, o, rs = build_case(cid)
    return account(b, k, o, rs)


def check_case(cid):
    want = EXPECTED["cases"][cid]["expect"]
    try:
        res = run_case(cid)
    except ValueError as e:
        msg = str(e)
        if "raises" in want:
            return msg.startswith(want["raises"]), f"raised {msg}"
        return False, f"exception {msg}"
    if "raises" in want:
        return False, "did not raise"
    got = normalize(res)
    ok = canon(got) == canon(want)
    v = got["retry"]
    note = (
        f"original {got['original']['status']} score {got['original']['score']}; refused {[(x['attemptId'], x['reasons']) for x in got['refused']]}; "
        + ("no view" if v is None else f"view {v['measure']['status']} score {v['measure']['score']} admitted {v['admitted']} contributing {v['contributing']}"
           + (f" inconsistent {len(v['inconsistent'])}" if v["inconsistent"] else "") + (f" conflicts {len(v['conflicts'])}" if v["conflicts"] else "")))
    if not ok:
        note += f"\n      got {canon(got)}\n      want {canon(want)}"
    return ok, note


def reversed_report(rep):
    r = copy.deepcopy(rep)
    if r is None:
        return None
    r["cases"] = list(reversed(r.get("cases", [])))
    for c in r["cases"]:
        c["items"] = list(reversed(c.get("items", [])))
        c["reasons"] = list(reversed(c.get("reasons", [])))
    if "submission" in r:
        r["submission"]["reasons"] = list(reversed(r["submission"]["reasons"]))
    return r


def properties(cids):
    out = {}
    runnable = [c for c in cids if "raises" not in EXPECTED["cases"][c]["expect"]]
    results = {c: run_case(c) for c in runnable}
    # P-ORDER
    bad = []
    for c in EXPECTED["propertyCases"]["P-ORDER"]:
        b, k, o, rs = build_case(c)
        base = canon({x: y for x, y in results[c].items() if not x.startswith("_")})
        for perm in itertools.permutations(range(len(rs))):
            alt = account(b, k, o, [rs[i] for i in perm])
            if canon({x: y for x, y in alt.items() if not x.startswith("_")}) != base:
                bad.append(f"{c} perm {perm}")
                break
    n_rev = 0
    for c in runnable:
        b, k, o, rs = build_case(c)
        o2 = dict(o, report=reversed_report(o["report"]))
        rs2 = [dict(r, report=reversed_report(r.get("report"))) for r in rs]
        if canon(normalize(account(b, list(reversed(k)), o2, rs2))) != canon(normalize(results[c])):
            bad.append(f"{c} reversed report order")
        n_rev += 1
    out["P-ORDER"] = (not bad, f"{len(EXPECTED['propertyCases']['P-ORDER'])} cases, every permutation; {n_rev} cases with reversed report order" + (f"; differ {bad[:4]}" if bad else ""))
    # P-LABEL
    bad = []
    for c in runnable:
        b, k, o, rs = build_case(c)
        alt = account(b, k, dict(o, label="Attempt"), [dict(r, label="Attempt") for r in rs])
        if canon({x: y for x, y in alt.items() if not x.startswith("_")}) != canon({x: y for x, y in results[c].items() if not x.startswith("_")}):
            bad.append(c)
    out["P-LABEL"] = (not bad, f"{len(runnable)} cases with one shared label on every record" + (f"; differ {bad}" if bad else ""))
    # P-PROV and P-RECON
    prov_bad, recon_bad, nviews, nitems = [], [], 0, 0
    for c in runnable:
        res = results[c]
        v = res["retry"]
        if v is None:
            continue
        nviews += 1
        b, k, o, rs = build_case(c)
        keys = sorted((f"{x}/{y}" for x, y in k), key=cu)
        orig_obs, _ = observations(o["report"], keys)
        refused = {(e["attemptId"], canon(e["sequence"])) for e in res["refused"]}
        adm = sorted((r for r in rs if isinstance(r, dict) and (r.get("attemptId"), canon(r.get("sequence"))) not in refused), key=lambda r: r["sequence"])
        for key, it in v["items"].items():
            nitems += 1
            rec = o if (it["attempt"], it["sequence"]) == (o["attemptId"], o["sequence"]) else next(
                (r for r in adm if (r["attemptId"], r["sequence"]) == (it["attempt"], it["sequence"])), None)
            problems = []
            if rec is None:
                problems.append("supplier is neither the original nor an admitted retry")
            else:
                if it["report"] != fp(rec.get("report")) or it["actualResults"] != rec.get("actualResults"):
                    problems.append("report or actual-results identity")
                ob = observations(rec["report"], keys)[0].get(key) if rec.get("report") else None
                if ob is None or ob[0]["primary"] != it["primary"]:
                    problems.append("primary not in the supplier's report")
            if orig_obs[key][0]["primary"] != NE:
                if rec is not o:
                    problems.append("original result not supplied by the original")
            elif it["recovered"]:
                first = next((r for r in adm if has_result(observations(r["report"], keys)[0].get(key) if r.get("report") else None)), None)
                if first is None or rec is not first:
                    problems.append("not the first admitted retry with a result")
            if problems:
                prov_bad.append(f"{c} {key}: {'; '.join(problems)}")
        counts = {}
        for it in v["items"].values():
            counts[it["primary"]] = counts.get(it["primary"], 0) + 1
        m = v["measure"]
        recovered = {key for key, it in v["items"].items() if it["recovered"]}
        by_retry = {key for key, it in v["items"].items() if (it["attempt"], it["sequence"]) != (o["attemptId"], o["sequence"])}
        contrib = []
        for it in sorted((it for it in v["items"].values() if (it["attempt"], it["sequence"]) != (o["attemptId"], o["sequence"])), key=lambda i: i["sequence"]):
            if it["attempt"] not in contrib:
                contrib.append(it["attempt"])
        recon = [set(v["items"]) == set(keys) and len(v["items"]) == m["denominator"],
                 {x: y for x, y in m["counts"].items() if y} == counts, sum(m["counts"].values()) == m["denominator"],
                 m["numerator"] == m["counts"]["match"], recovered <= {x for x in keys if orig_obs[x][0]["primary"] == NE},
                 recovered == by_retry, v["contributing"] == contrib]
        if not all(recon):
            recon_bad.append(f"{c} {[i for i, x in enumerate(recon) if not x]}")
    out["P-PROV"] = (not prov_bad, f"{nitems} view items in {nviews} views traced to their supplying attempt and report" + (f"; {len(prov_bad)} problems, first {prov_bad[:3]}" if prov_bad else ""))
    out["P-RECON"] = (not recon_bad, f"{nviews} views reconcile to their items and suppliers" + (f"; failing {recon_bad[:4]}" if recon_bad else ""))
    # P-ORIG
    bad = []
    for c in runnable:
        b, k, o, rs = build_case(c)
        if canon(normalize(account(b, k, o, []))["original"]) != canon(normalize(results[c])["original"]):
            bad.append(c)
    out["P-ORIG"] = (not bad, f"{len(runnable)} originals unchanged by their later attempts" + (f"; changed {bad}" if bad else ""))
    # P-RETAIN
    bad = []
    for c in runnable:
        b, k, o, rs = build_case(c)
        res = results[c]
        listed = sorted([canon([e["attemptId"], e["sequence"]]) for e in res["refused"]]
                        + [canon([r["attemptId"], r["sequence"]]) for r in rs if isinstance(r, dict)
                           and not any(e["attemptId"] == r["attemptId"] and e["sequence"] == r["sequence"] for e in res["refused"])
                           and (res["retry"] is not None and r["attemptId"] in res["retry"]["admitted"])])
        if len(listed) != len(rs) or len(res["refused"]) + (len(res["retry"]["admitted"]) if res["retry"] else 0) != len(rs):
            bad.append(c)
    out["P-RETAIN"] = (not bad, f"{len(runnable)} cases: every later record admitted or refused, once" + (f"; failing {bad}" if bad else ""))
    # P-DET
    bad = [c for c in runnable if canon({x: y for x, y in run_case(c).items() if not x.startswith("_")}) != canon({x: y for x, y in results[c].items() if not x.startswith("_")})]
    out["P-DET"] = (not bad, f"{len(runnable)} cases processed twice: identical" + (f"; differ {bad}" if bad else ""))
    return out


# ---------------------------------------------------------------- input checks

def statuses(rep):
    return {c["caseId"]: {i["targetId"]: i["status"] for i in c["items"]} for c in rep["cases"]}


def input_checks(lib):
    out = {}
    # REV-INPUTS: the reviewer's construction, verbatim, against the committed variants
    b, p = ca.load("B-01.json"), ca.load("P-01.json")
    next(e for e in p["expectations"] if e["caseId"] == "missing" and e["targetId"] == "applicability")["expected"]["decision"]["value"] = "False"
    b["tracks"]["original"]["baseline"] = a3.fingerprint(p)
    same = canon(b) == canon(doc("B-01x")) and canon(p) == canon(doc("P-01x"))
    out["REV-INPUTS"] = (same, f"reviewer's b and p {'equal' if same else 'DIFFER from'} B-01x and P-01x")
    # RPT
    diff = [n for n, want in EXPECTED["reportStatuses"].items() if statuses(report(n)) != want]
    out["RPT"] = (not diff, f"{len(EXPECTED['reportStatuses'])} comparator reports' item statuses as predicted" + (f"; differ {diff}" if diff else ""))
    # W-ENGINE
    W = os.path.join(ca.A3, "worked")
    pr = subprocess.run(["node", os.path.join(A4, "probe-a4.cjs"), lib, os.path.join(REPO, "libs/pathway-language/try/programs/schematic.ppl.json"),
                         os.path.join(HERE, "examples", "cases-W.json"), os.path.join(W, "configuration.json")], capture_output=True, text=True)
    if pr.returncode:
        out["W-ENGINE"] = (False, f"probe failed: {pr.stderr[:300]}")
        return out
    seen = json.loads(pr.stdout)
    eng = {c["caseId"]: c for c in seen["cases"]}
    diffs, n = [], 0
    for name in ("AR-W0", "AR-W1", "AR-W2", "AR-W3"):
        d = doc(name)
        if canon(seen["compile"]) != canon(d["compile"]):
            diffs.append(f"{name} compile")
        for c in d["cases"]:
            if c["class"] != "evaluated":
                continue
            n += 1
            g = eng[c["caseId"]]
            if g["class"] != "evaluated" or canon(g["outputs"]) != canon(c["outputs"]):
                diffs.append(f"{name} {c['caseId']}")
    out["W-ENGINE"] = (diffs == ["AR-W3 visit-2"], f"{n} evaluated case records compared with the engine; differing: {diffs} "
                       "(AR-W3 visit-2 is the constructed nondeterministic value and must differ)")
    return out


def run_checks(lib, inputs):
    out = dict(inputs) if FAULT else input_checks(lib)
    cids = list(EXPECTED["cases"])
    for c in cids:
        out[c] = check_case(c)
    out.update(properties(cids))
    return out


def main(argv):
    global FAULT
    lib = argv[argv.index("--lib") + 1] if "--lib" in argv else os.path.join(REPO, "libs/pathway-language")
    print(f"node {subprocess.run(['node', '--version'], capture_output=True, text=True).stdout.strip()}; python {sys.version.split()[0]}")
    pre = []
    for cmd, want in (([sys.executable, "-B", os.path.join(A4, "build-examples.py"), "--check"], None),
                      ([sys.executable, "-B", os.path.join(A4, "check-a4.py"), "--lib", lib], "check-a4: 11/11 as predicted"),
                      ([sys.executable, "-B", os.path.join(A4, "repair-1", "build-r1.py"), "--check"], None),
                      ([sys.executable, "-B", os.path.join(A4, "repair-1", "check-a4-r1.py"), "--lib", lib],
                       "check-a4-r1: 76/76 as predicted (61/61 checks, 12/12 faults, 3/3 prerequisites)"),
                      ([sys.executable, "-B", os.path.join(HERE, "build-r2.py"), "--check"], None),
                      ([sys.executable, "-B", os.path.join(HERE, "write-expected.py"), "--check"], None)):
        p = subprocess.run(cmd, capture_output=True, text=True)
        last = p.stdout.strip().splitlines()[-1] if p.stdout.strip() else ""
        ok = p.returncode == 0 and (want is None or last == want)
        pre.append(ok)
        print(f"{'ok  ' if ok else 'FAIL'} prerequisite {os.path.relpath(cmd[2], A4)}: exit {p.returncode}; {last}")
    order = EXPECTED["checks"]
    clean = run_checks(lib, None)
    inputs = {k: clean[k] for k in ("REV-INPUTS", "RPT", "W-ENGINE")}
    for k in order:
        ok, note = clean[k]
        print(f"{'ok  ' if ok else 'FAIL'} {k}: {note}")
    clean_ok = [k for k in order if clean[k][0]]
    fault_ok = []
    for f, spec in EXPECTED["faults"].items():
        FAULT = f
        HITS.clear()
        try:
            got = run_checks(lib, inputs)
        finally:
            FAULT = None
        failing = [k for k in order if not got[k][0]]
        ok = HITS.get(f, 0) > 0 and failing == spec["failing"]
        fault_ok.append(ok)
        print(f"{'ok  ' if ok else 'FAIL'} fault {f}: hits {HITS.get(f, 0)}; failing {failing}"
              + ("" if ok else f"\n      predicted {spec['failing']}\n      missing {[k for k in spec['failing'] if k not in failing]} extra {[k for k in failing if k not in spec['failing']]}"))
    after = run_checks(lib, inputs)
    after_ok = all(after[k][0] for k in order) and json.dumps([after[k] for k in order]) == json.dumps([clean[k] for k in order])
    print(f"{'ok  ' if after_ok else 'FAIL'} clean run after the faults: identical to the first")
    total = len(order) + len(fault_ok) + len(pre) + 1
    passed = len(clean_ok) + sum(fault_ok) + sum(pre) + after_ok
    print(f"check-a4-r2: {passed}/{total} as predicted ({len(clean_ok)}/{len(order)} checks, {sum(fault_ok)}/{len(fault_ok)} faults, "
          f"{sum(pre)}/{len(pre)} prerequisites, clean rerun {int(after_ok)}/1)")
    return 0 if passed == total else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
