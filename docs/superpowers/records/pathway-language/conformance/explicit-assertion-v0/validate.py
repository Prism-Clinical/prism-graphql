#!/usr/bin/env python3
"""Structural validator for the explicit-assertion-v0 fixtures.

Checks format, references, case coverage, canonical ordering, pair relationships and
the canonicalization fixtures. It is NOT an evaluator: it never computes an expected
evidence result, cause, Need or trace fact.

Canonicalization subset (README, "Canonicalization checks"): this helper serializes
null, booleans, strings, arrays and objects per RFC 8785. It does NOT serialize
numbers. Any payload containing a number is reported as deferred, never as verified.
Such payloads are verified by check-canonical.cjs, which uses a maintained RFC 8785
implementation.

Usage: python3 validate.py [--self-test]
"""
import copy, hashlib, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
CASE_RANGE = range(1, 150)
# R8a: cases 150-158 and 160 (159 is R7's GERD-pair case, evidenced by unit tests, not an EA case).
# Each is mapped to fixtures in index["cases"] or named in index["casesOutsideFixtures"], never both.
REQUIRED_CASES = set(CASE_RANGE) | set(range(150, 159)) | {160}


def is_episode_only(rule):
    """Exactly the authored episode-only rule {"anyInEpisode": true} (D-R7-1): one member, the Boolean
    true by identity. Plain == would accept 1 and 1.0, because Python treats them as equal to True."""
    return isinstance(rule, dict) and list(rule) == ["anyInEpisode"] and rule["anyInEpisode"] is True


KEY_MEMBERS = {"query", "contractDigest", "subject", "episode"}
CAUSES = ["Missing", "Conflicting", "Unavailable", "Invalid", "Inadmissible", "InsufficientEvidence"]
MARKERS = ["excluded", "unknown"]
# Trace facts a partial-stage (S1-S3) fixture may assert.
STAGE_FACTS = {"keyResult", "variants", "occurrences", "rejected", "outOfEnvelope", "outsideEnvelope", "diagnostic",
               "candidacy", "encounterScope", "episodeScope", "assertionKindScope", "admissibility"}
# S4 facts, allowed only when a stage fixture declares stages S1-S4 (contract §2.8).
S4_FACTS = {"selection", "disposition"}
# S5 facts, allowed only when a stage fixture declares stages S1-S5: criterion values (contract §3.5),
# per-record classification (§3.6) and key-level possible classes (§3.7). Materiality stays with S6.
S5_FACTS = {"criterion", "classification", "possibleClasses"}
# S6 facts, allowed only when a stage fixture declares stages S1-S6: gap relevance (contract §1.5,
# §4.1: combined coverage cells, gap relevance and not-current statements) and the step A base result
# (§4.2 step A: `rule` and its `baseCauses`) and step B materiality (`material`, relative to that base).
# No cause attribution or evidence result.
S6_FACTS = {"cell", "gap", "notCurrent", "rule", "baseCauses", "material"}
# Base causes each step A rule can produce (rule 4 has none: its causes come from step C).
RULE_BASE_CAUSES = {1: {"Conflicting"}, 2: set(), 3: set(), 4: set(), 5: {"Missing", "Inadmissible", "InsufficientEvidence"}}
CELL_STATUS = {"Complete", "Incomplete", "Unknown", "Absent"}
GAP_DIMENSIONS = {"recordType", "subject", "sources"}
POSSIBLE_CLASSES = ["Supporting", "Refuting", "NonInformative", "excluded"]
RECORD_CLASSES = {"Supporting", "Refuting", "NonInformative", "Unclassified"}
SELECTION_STATUS = {"Selected", "Unresolved", "Inadmissible", "OutOfDomain", "Retracted", "NoRecord"}
REV_DECL = {"key": {"source", "localId"}, "revision": None, "recordType": None, "subject": None,
            "supersedes": {"source", "localId", "revision"}, "episode": None, "encounter": None,
            "concept": {"system", "code"}, "assertion": None, "assertionKind": None,
            "author": {"actor", "permissions"}, "provenance": {"acquisition", "sourceRecordRef"}}


class Unsupported(ValueError):
    """Input that RFC 8785 / I-JSON cannot represent (CANONICALIZATION.md section 7)."""


class OutsideSubset(ValueError):
    """Valid RFC 8785 input that this helper deliberately does not serialize (numbers)."""


def _reject_constant(tok):
    raise Unsupported(f"non-finite number {tok}")


def _no_duplicates(pairs):
    keys = [k for k, _ in pairs]
    if len(keys) != len(set(keys)):
        raise Unsupported("duplicate member name")
    return dict(pairs)


def strict_loads(text):
    return json.loads(text, object_pairs_hook=_no_duplicates, parse_constant=_reject_constant)


def payload(occ):
    """Normalized payload per CANONICALIZATION.md sections 1-5 (revisions)."""
    out, undeclared = {}, []
    for k, v in occ.items():
        if k not in REV_DECL:
            undeclared.append(k)
            continue
        sub = REV_DECL[k]
        if isinstance(sub, set) and isinstance(v, dict):
            undeclared += [f"{k}.{k2}" for k2 in v if k2 not in sub]
            v = {k2: v2 for k2, v2 in v.items() if k2 in sub}
        out[k] = copy.deepcopy(v)
    for k in ("key", "revision", "provenance"):
        out.pop(k, None)
    perms = out["author"].get("permissions") if isinstance(out.get("author"), dict) else None
    if isinstance(perms, list) and all(isinstance(p, str) for p in perms):
        out["author"]["permissions"] = sorted(set(perms), key=lambda s: s.encode("utf-16-be"))
    return out, sorted(undeclared)


_ESC = {'"': '\\"', "\\": "\\\\", "\b": "\\b", "\t": "\\t", "\n": "\\n", "\f": "\\f", "\r": "\\r"}


def es_string(s):
    """RFC 8785 section 3.2.2.2 string serialization."""
    out = []
    for ch in s:
        if 0xD800 <= ord(ch) <= 0xDFFF:
            raise Unsupported("lone surrogate")
        out.append(_ESC.get(ch) or ("\\u%04x" % ord(ch) if ord(ch) < 0x20 else ch))
    return '"' + "".join(out) + '"'


def canonical(v):
    """RFC 8785 serialization for the number-free subset."""
    if v is None:
        return "null"
    if v is True:
        return "true"
    if v is False:
        return "false"
    if isinstance(v, (int, float)):
        raise OutsideSubset("numbers are verified by check-canonical.cjs, not by this helper")
    if isinstance(v, str):
        return es_string(v)
    if isinstance(v, list):
        return "[" + ",".join(canonical(x) for x in v) + "]"
    if isinstance(v, dict):
        items = sorted(v.items(), key=lambda kv: kv[0].encode("utf-16-be"))
        return "{" + ",".join(es_string(k) + ":" + canonical(x) for k, x in items) + "}"
    raise Unsupported(f"unsupported value type {type(v).__name__}")


def sha(s):
    return hashlib.sha256(s.encode("utf-8")).hexdigest()


def id_key(i):
    """Canonical order of revision/variant ids: (source, localId, revision, digest) by code point."""
    if i in MARKERS:
        return (1, MARKERS.index(i))
    rev_part, _, dig = i.partition("#")
    keypart, _, rev = rev_part.partition("@")
    src, _, lid = keypart.partition("/")
    return (0, src, lid, rev, dig)


def rev_ref(o):
    return f'{o["key"]["source"]}/{o["key"]["localId"]}@{o["revision"]}'


def load():
    errors, fixtures = [], {}
    fx_dir = os.path.join(HERE, "fixtures")
    for name in sorted(os.listdir(fx_dir)):
        try:
            fx = strict_loads(open(os.path.join(fx_dir, name), encoding="utf-8").read())
        except (json.JSONDecodeError, Unsupported) as e:
            errors.append(f"{name}: invalid JSON: {e}")
            continue
        if fx.get("id") + ".json" != name:
            errors.append(f"{name}: file name does not match id")
        if fx["id"] in fixtures:
            errors.append(f"{name}: duplicate id")
        fixtures[fx["id"]] = fx
    index = strict_loads(open(os.path.join(HERE, "index.json"), encoding="utf-8").read())
    query = strict_loads(open(os.path.join(HERE, "query", "q.demo.json"), encoding="utf-8").read())
    return fixtures, index, query, errors


def load_twin():
    return strict_loads(open(os.path.join(HERE, "query", "q.demo-eo.json"), encoding="utf-8").read())


def check(fixtures, index, query, twin=None):
    """Return (errors, deferred) for the given in-memory fixture set."""
    errors, deferred = [], []
    twin = load_twin() if twin is None else twin
    # The episode-only twin: identical to the shared query except admissible.encounter, with its own digest.
    same_but_encounter = copy.deepcopy(twin)
    same_but_encounter.get("query", {}).get("contract", {}).get("admissible", {})["encounter"] = \
        query["query"]["contract"]["admissible"]["encounter"]
    same_but_encounter["contractDigest"] = query["contractDigest"]
    twin_ok = same_but_encounter == query and twin.get("contractDigest") not in (None, query["contractDigest"]) \
        and is_episode_only(twin["query"]["contract"]["admissible"]["encounter"])
    if not twin_ok:
        errors.append("q.demo-eo.json: twin query must equal q.demo.json except admissible.encounter {anyInEpisode: true} and its own contract digest")

    def err(where, msg):
        errors.append(f"{where}: {msg}")

    def check_sorted(where, lst, key):
        if lst != sorted(lst, key=key):
            err(where, f"not in canonical order: {lst}")

    referenced = set()
    for case, ids in index["cases"].items():
        for i in ids:
            referenced.add(i)
            if i not in fixtures:
                err("index", f"case {case} references missing fixture {i}")
            elif int(case) not in fixtures[i]["contractCases"]:
                err(i, f"index maps case {case} but fixture does not declare it")
    outside = index.get("casesOutsideFixtures", {})
    mapped = set(map(int, index["cases"]))
    if mapped & set(map(int, outside)) or mapped | set(map(int, outside)) != REQUIRED_CASES \
            or not all(isinstance(v, str) and v for v in outside.values()):
        err("index", f"contract cases {sorted(REQUIRED_CASES)[0]}-{sorted(REQUIRED_CASES)[-1]} (not 159) not all mapped exactly once")
    for i in fixtures:
        if i not in referenced:
            err("index", f"fixture {i} is not referenced by any case")
    for group in ("pairs", "contrasts", "historyResolution"):
        for entry in index[group]:
            ids = entry.get("fixtures") or [entry.get("before"), entry.get("after")] + entry.get("controls", [])
            for i in ids:
                if i not in fixtures:
                    err("index", f"{group} references missing fixture {i}")

    def check_variants(i, fx, exp):
        recs = fx["input"]["records"]
        for t in exp["traceAssertions"]:
            if t["fact"] == "variants":
                try:
                    computed = sorted({rev_ref(o) + "#" + sha(canonical(payload(o)[0]))
                                       for o in recs if rev_ref(o) == t["ref"]}, key=id_key)
                except OutsideSubset:
                    deferred.append(f"{i} variants {t['ref']}")
                    continue
                if computed != t["value"]:
                    err(i, f"variant ids for {t['ref']} do not match payload digests")
            if t["fact"] == "keyResult" and "possibleCurrent" in t:
                check_sorted(i + " possibleCurrent", t["possibleCurrent"], id_key)

    for i, fx in fixtures.items():
        kind = fx["kind"]
        if kind == "canonicalization":
            raws = fx["input"]["rawOccurrences"]
            seen = []
            for v in fx["expected"]["variants"]:
                if sha(v["canonicalBytes"]) != v["digest"]:
                    err(i, "digest does not match canonicalBytes")
                for o in v["occurrences"]:
                    seen.append(o)
                    try:
                        got = canonical(payload(strict_loads(raws[o]))[0])
                    except OutsideSubset:
                        deferred.append(f"{i} occurrence {o}")
                        continue
                    except Unsupported as e:
                        err(i, f"occurrence {o} is not representable under RFC 8785: {e}")
                        continue
                    if got != v["canonicalBytes"]:
                        err(i, f"occurrence {o} canonicalizes to {got}")
            if sorted(seen) != list(range(len(raws))):
                err(i, "occurrences not partitioned into variants")
            if fx["expected"]["equalPayload"] != (len(fx["expected"]["variants"]) == 1):
                err(i, "equalPayload inconsistent with variants")
            for u in fx["expected"]["undeclaredFields"]:
                if payload(strict_loads(raws[u["occurrence"]]))[1] != sorted(u["paths"]):
                    err(i, "undeclared fields mismatch")
            continue
        if kind in ("compilation", "preview"):
            if "inline" not in fx["query"]:
                err(i, "authoring fixture must inline its full query")
            continue
        if kind == "stage":
            # Partial-stage fixture: S1-S3, S1-S4, S1-S5 (criterion, classification, possibleClasses) or S1-S6
            # (gap relevance only) facts, and no downstream expectation.
            stages = fx["expected"].get("stages")
            # S1-S6 may also state the final evidence (contract §5.1); never a decision, attribution or Needs.
            fields = {"stages", "traceAssertions"} | ({"evidence"} if stages and "S6" in stages else set())
            if fx["comparison"] != "stage-v1" or not {"stages", "traceAssertions"} <= set(fx["expected"]) <= fields \
                    or stages not in (["S1", "S2", "S3"], ["S1", "S2", "S3", "S4"], ["S1", "S2", "S3", "S4", "S5"], ["S1", "S2", "S3", "S4", "S5", "S6"]):
                err(i, "stage fixture must expect exactly stages [S1, S2, S3], [S1, S2, S3, S4], [S1, S2, S3, S4, S5] or [S1, S2, S3, S4, S5, S6] and traceAssertions (S1-S6 may add evidence)")
            if "evidence" in fx["expected"]:
                ev = fx["expected"]["evidence"]
                ids = ev.get("supportingEvidenceIds" if ev.get("status") == "Known" else "candidateEvidenceIds")
                ok = isinstance(ids, list) and all(isinstance(x, str) and "/" in x and "@" in x for x in ids) and len(set(ids)) == len(ids)
                if ev.get("status") == "Known":
                    ok = ok and set(ev) == {"status", "value", "supportingEvidenceIds"} and isinstance(ev["value"], bool) and len(ids) > 0
                else:
                    cs = ev.get("causes")
                    ok = ok and ev.get("status") == "Unresolved" and set(ev) == {"status", "causes", "candidateEvidenceIds"} \
                        and isinstance(cs, list) and len(cs) > 0 and set(cs) <= set(CAUSES) and len(set(cs)) == len(cs)
                if not ok:
                    err(i, "stage evidence: Known(value, nonempty distinct supportingEvidenceIds) or Unresolved(nonempty distinct causes, distinct candidateEvidenceIds)")
                else:
                    check_sorted(i + " evidence ids", ids, id_key)
                    if ev["status"] == "Unresolved":
                        check_sorted(i + " evidence causes", ev["causes"], CAUSES.index)
            allowed = STAGE_FACTS | (S4_FACTS if stages and "S4" in stages else set()) | (S5_FACTS if stages and "S5" in stages else set()) \
                | (S6_FACTS if stages and "S6" in stages else set())
            for t in fx["expected"]["traceAssertions"]:
                if t["fact"] not in allowed:
                    err(i, f"stage fixture asserts {t['fact']}, which is outside {stages[0]}-{stages[-1]}" if stages else "no stages")
                if t["fact"] == "selection":
                    if t["value"] not in SELECTION_STATUS:
                        err(i, f"unknown selection status {t['value']}")
                    if ("unresolvedBy" in t) != (t["value"] == "Unresolved") or ("selected" in t) != (t["value"] == "Selected"):
                        err(i, f"selection fact for {t['ref']}: unresolvedBy only with Unresolved, selected only with Selected")
                    check_sorted(i + " unresolvedBy", t.get("unresolvedBy", []), None)
                if t["fact"] == "disposition":
                    if ("blockers" in t) != (t["value"] == "NotSelected") or t["value"] not in ("Selected", "NotSelected"):
                        err(i, f"disposition fact for {t['ref']}: blockers exactly when NotSelected")
                    check_sorted(i + " blockers", t.get("blockers", []), None)
                if t["fact"] == "criterion":
                    if t.get("criterion") not in ("establishes", "refutes") or t["value"] not in ("True", "False", "Unknown"):
                        err(i, f"criterion fact for {t['ref']}: criterion establishes/refutes, value True/False/Unknown")
                    if ("causes" in t) != (t["value"] == "Unknown") or ("causes" in t and not t["causes"]):
                        err(i, f"criterion fact for {t['ref']}: nonempty causes exactly when Unknown")
                if t["fact"] == "classification":
                    if t["value"] not in RECORD_CLASSES:
                        err(i, f"classification fact for {t['ref']}: value must be one of {sorted(RECORD_CLASSES)}")
                    if ("causes" in t) != (t["value"] == "Unclassified") or ("causes" in t and not t["causes"]):
                        err(i, f"classification fact for {t['ref']}: nonempty causes exactly when Unclassified")
                if t["fact"] == "possibleClasses":
                    if not isinstance(t["value"], list) or not set(t["value"]) <= set(POSSIBLE_CLASSES)                             or t["value"] != sorted(set(t["value"]), key=POSSIBLE_CLASSES.index):
                        err(i, f"possibleClasses fact for {t['ref']}: distinct classes from {POSSIBLE_CLASSES}, in that order")
                if t["fact"] == "cell" and t.get("value") not in CELL_STATUS:
                    err(i, f"cell fact for {t.get('source')}: value must be one of {sorted(CELL_STATUS)}")
                if t["fact"] == "gap":
                    if not isinstance(t.get("relevant"), bool) or ("provenBy" in t) == t["relevant"] or t.get("provenBy", "sources") not in GAP_DIMENSIONS:
                        err(i, f"gap fact for {t.get('ref')}: boolean relevant; provenBy (recordType, subject or sources) exactly when irrelevant")
                if t["fact"] == "rule" and t.get("value") not in RULE_BASE_CAUSES:
                    err(i, "rule fact: value must be a step A rule, 1-5")
                if t["fact"] == "baseCauses":
                    rules = [x["value"] for x in fx["expected"]["traceAssertions"] if x["fact"] == "rule"]
                    v = t.get("value")
                    if len(rules) != 1 or not isinstance(v, list) or len(set(v)) != len(v) \
                            or not set(v) <= RULE_BASE_CAUSES.get(rules[0], set()) or (rules[0] == 1) != (v == ["Conflicting"]):
                        err(i, "baseCauses fact: needs exactly one rule fact and only that rule's base causes")
                    else:
                        check_sorted(i + " baseCauses", v, CAUSES.index)
                if t["fact"] == "material":
                    # Materiality is relative to the step A base (§4.2 step B), so the base rule must be stated.
                    rules = [x for x in fx["expected"]["traceAssertions"] if x["fact"] == "rule"]
                    if not isinstance(t.get("value"), bool) or not isinstance(t.get("ref"), str) or "@" in t["ref"] or len(rules) != 1:
                        err(i, "material fact: boolean value for a key ref, with exactly one rule fact")
                if t["fact"] == "admissibility":
                    if t["value"] == "Inadmissible" and not t.get("reasons", [t.get("reason")])[0]:
                        err(i, "Inadmissible admissibility fact without a reason")
                    if "reasons" in t:
                        check_sorted(i + " reasons", t["reasons"], None)
                if "causes" in t:
                    check_sorted(i + " causes", t["causes"], CAUSES.index)
        if "inline" in fx["query"]:
            # A modified contract (e.g. another authored assertionKind set): full query, own digest.
            q = fx["query"]["inline"]
            if set(q) != set(query) or q["query"]["id"] != query["query"]["id"] or q["contractDigest"] == query["contractDigest"]:
                err(i, "inline evaluation query must be a full query with its own contract digest")
            digest = q["contractDigest"]
            encounter = q["query"]["contract"]["admissible"].get("encounter")
            episode_only = is_episode_only(encounter)
            if not episode_only and encounter != query["query"]["contract"]["admissible"]["encounter"]:
                err(i, "inline query admissible.encounter must be the shared query's rule or exactly {anyInEpisode: true}")
        elif fx["query"].get("file") == "../query/q.demo-eo.json":
            if twin.get("contractDigest") != fx["query"]["contractDigest"]:
                err(i, "query reference mismatch")
            digest, episode_only = twin.get("contractDigest"), True
        else:
            if fx["query"].get("file") != "../query/q.demo.json" or query["contractDigest"] != fx["query"]["contractDigest"]:
                err(i, "query reference mismatch")
            digest, episode_only = query["contractDigest"], False
        exp = fx["expected"]
        if kind == "stage":
            check_variants(i, fx, exp)
            continue
        ev = exp["evidence"]
        if ev["status"] == "Known":
            check_sorted(i + " supportingEvidenceIds", ev["supportingEvidenceIds"], id_key)
            want = {"value": "True" if ev["value"] else "False"}
            if exp["causeAttribution"]:
                err(i, "Known result with cause attribution")
            if exp["needs"]["evidence"] or exp["needs"]["obligations"]:
                err(i, "Known result with Needs")
        else:
            check_sorted(i + " causes", ev["causes"], CAUSES.index)
            check_sorted(i + " candidateEvidenceIds", ev["candidateEvidenceIds"], id_key)
            want = {"value": "Unknown", "causes": ev["causes"]}
            if sorted({a["cause"] for a in exp["causeAttribution"]}, key=CAUSES.index) != ev["causes"]:
                err(i, "attributed causes differ from evidence causes")
            check_sorted(i + " causeAttribution",
                         [(CAUSES.index(a["cause"]), a["origin"], a["reason"]) for a in exp["causeAttribution"]], None)
            n = exp["needs"]
            if n["evidence"] is None and n["deferred"] is None:
                err(i, "Unresolved result without evidence Need or deferral")
            if n["evidence"] is not None and n["evidence"]["causes"] != ev["causes"]:
                err(i, "Need state causes differ from result causes")
            keys = [o["needKey"] for o in n["obligations"]]
            if n["evidence"] is not None:
                keys.append(n["evidence"]["key"])
            if any(k["contractDigest"] != digest for k in keys):
                err(i, "Need key contract digest differs from the fixture's contract")
            # D-R7-2(b): encounter is a key member iff the contract's encounter rule is same-encounter.
            if any(set(k) != (KEY_MEMBERS if episode_only else KEY_MEMBERS | {"encounter"}) for k in keys):
                err(i, "Need key members do not match the contract's encounter rule")
            check_sorted(i + " obligations", [(o["kind"], o.get("record", "")) for o in n["obligations"]], None)
        if exp["decision"] != want:
            err(i, "decision is not the projection of evidence")
        historical = {(t.get("cause"), t.get("reason")) for t in exp["traceAssertions"]
                      if t["fact"] == "diagnostic" and t["code"] == "HistoricalDefect"}
        for a in exp["causeAttribution"]:
            if (a["cause"], a["reason"]) in historical and a["origin"] in {
                    t["ref"].split("@")[0] for t in exp["traceAssertions"] if t.get("code") == "HistoricalDefect"}:
                err(i, f"historical defect {a['reason']} also listed as an active cause")
        check_variants(i, fx, exp)

    for p in index["pairs"]:
        if p["before"] not in fixtures or p["after"] not in fixtures:
            continue
        fa, fb = fixtures[p["before"]], fixtures[p["after"]]
        a, b = fa["expected"], fb["expected"]
        if p["compare"] == "result":
            # Before/after a proven boundary attempt: diagnostics and trace may legitimately differ.
            if (a["evidence"], a["decision"], a["needs"]) != (b["evidence"], b["decision"], b["needs"]):
                err("pair", f'{p["before"]}/{p["after"]} results differ')
        elif p["compare"] == "wholeExpected":
            # Input permutation: every expected field, including attribution and trace assertions.
            if a != b:
                diff = sorted(k for k in set(a) | set(b) if a.get(k) != b.get(k))
                err("pair", f'{p["before"]}/{p["after"]} expected outputs differ in {diff}')
            ia, ib = fa["input"], fb["input"]
            norm = lambda xs: sorted(json.dumps(x, sort_keys=True) for x in xs)
            for k in ia:
                same = norm(ia[k]) == norm(ib[k]) if isinstance(ia[k], list) else ia[k] == ib[k]
                if not same:
                    err("pair", f'{p["before"]}/{p["after"]} inputs are not a permutation ({k})')
            if ia == ib:
                err("pair", f'{p["before"]}/{p["after"]} inputs are identical, not permuted')
        else:
            err("pair", f'unknown compare mode {p["compare"]}')

    for h in index["historyResolution"]:
        if all(x in fixtures for x in [h["before"], h["after"]] + h["controls"]):
            if fixtures[h["before"]]["expected"]["evidence"]["status"] != "Unresolved":
                err("historyResolution", f'{h["before"]} should be the unresolved before-state')
            if fixtures[h["after"]]["expected"]["evidence"]["status"] != "Known":
                err("historyResolution", f'{h["after"]} should be the resolved after-state')
            for c in h["controls"]:
                if fixtures[c]["expected"]["evidence"]["status"] != "Unresolved":
                    err("historyResolution", f"control {c} should remain unresolved")
    return errors, deferred


def self_test(fixtures, index, query):
    """Negative checks on in-memory copies; committed files are never modified."""
    twin = load_twin()

    def encounter_in_key(e):
        e["needs"]["evidence"]["key"]["encounter"] = "N1"

    def null_encounter_in_obligation(e):
        e["needs"]["obligations"][0]["needKey"] = dict(e["needs"]["obligations"][0]["needKey"], encounter=None)

    def drop_encounter_from_key(e):
        del e["needs"]["evidence"]["key"]["encounter"]

    def twin_changed_elsewhere():
        t = copy.deepcopy(twin)
        t["query"]["contract"]["admissible"]["assertionKind"] = {"in": ["ClinicianDocumented"]}
        return check(fixtures, index, query, t)[0]

    def twin_with_shared_digest():
        return check(fixtures, index, query, dict(copy.deepcopy(twin), contractDigest=query["contractDigest"]))[0]

    def case_unmapped(c):
        ix = copy.deepcopy(index)
        del ix["casesOutsideFixtures"][c]
        return check(fixtures, ix, query)[0]

    def case_twice():
        ix = copy.deepcopy(index)
        ix["casesOutsideFixtures"]["150"] = "duplicate"
        return check(fixtures, ix, query)[0]

    def mutated(fx_id, change):
        fx = copy.deepcopy(fixtures)
        change(fx[fx_id]["expected"])
        return check(fx, index, query)[0]

    def bump_reason(e):
        e["causeAttribution"][0]["reason"] = "Fork"

    def add_trace(e):
        e["traceAssertions"].append({"fact": "rule", "value": 1})

    def add_diagnostic(e):
        e["traceAssertions"].append({"fact": "diagnostic", "code": "CrossKeyCorrection", "ref": "s1/r1"})

    def change_result(e):
        e["evidence"]["supportingEvidenceIds"] = ["s2/r21@1"]

    def shared_digest_key(e):
        e["needs"]["evidence"]["key"]["contractDigest"] = "d1"

    def add_evidence(e):
        e["evidence"] = {"status": "Unresolved", "causes": ["Inadmissible"], "candidateEvidenceIds": ["s1/r119@1"]}

    def add_decision(e):
        e["decision"] = {"value": "Unknown", "causes": ["Missing"]}

    def drop_evidence_causes(e):
        e["evidence"]["causes"] = []

    def misorder_candidates(e):
        e["evidence"]["candidateEvidenceIds"].reverse()

    def add_s4_fact_to_s3_stage(e):
        e["traceAssertions"].append({"fact": "selection", "ref": "s1/r119", "value": "Inadmissible"})

    def add_downstream_fact(e):
        e["traceAssertions"].append({"fact": "classification", "ref": "s1/r119@1", "value": "Supporting"})

    def add_criterion_fact(e):
        e["traceAssertions"].append({"fact": "criterion", "ref": "s1/r126@1", "criterion": "establishes", "value": "True"})

    def add_material(e):
        e["traceAssertions"].append({"fact": "material", "ref": "s1/r130a", "value": True})

    def misorder_possible_classes(e):
        next(t for t in e["traceAssertions"] if t["fact"] == "possibleClasses" and len(t["value"]) > 1)["value"].reverse()

    def drop_unclassified_causes(e):
        next(t for t in e["traceAssertions"] if t["fact"] == "classification" and t["value"] == "Unclassified").pop("causes")

    def bad_class(e):
        next(t for t in e["traceAssertions"] if t["fact"] == "classification")["value"] = "NotEvaluated"

    def add_gap_fact(e):
        e["traceAssertions"].append({"fact": "gap", "ref": "f1", "relevant": True})

    def gap_proven_by_episode(e):
        next(t for t in e["traceAssertions"] if t["fact"] == "gap" and not t["relevant"])["provenBy"] = "episode"

    def relevant_gap_with_proof(e):
        next(t for t in e["traceAssertions"] if t["fact"] == "gap" and t["relevant"])["provenBy"] = "subject"

    def add_material_s6(e):
        e["traceAssertions"].append({"fact": "material", "ref": "s1/r135a", "value": True})

    def material_not_boolean(e):
        next(t for t in e["traceAssertions"] if t["fact"] == "material")["value"] = "yes"

    def rule_out_of_range(e):
        next(t for t in e["traceAssertions"] if t["fact"] == "rule")["value"] = 6

    def gap_cause_as_base_cause(e):
        next(t for t in e["traceAssertions"] if t["fact"] == "baseCauses")["value"] = ["Unavailable"]

    def base_cause_under_rule_4(e):
        next(t for t in e["traceAssertions"] if t["fact"] == "baseCauses")["value"] = ["Missing"]

    def drop_unknown_causes(e):
        next(t for t in e["traceAssertions"] if t["fact"] == "criterion" and t["value"] == "Unknown").pop("causes")

    def twin_encounter(rule):
        t = copy.deepcopy(twin)
        t["query"]["contract"]["admissible"]["encounter"] = rule
        return check(fixtures, index, query, t)[0]

    def inline_encounter(rule):
        fx = copy.deepcopy(fixtures)
        fx["EA-115a"]["query"]["inline"]["query"]["contract"]["admissible"]["encounter"] = rule
        return check(fx, index, query)[0]

    # R8a repair F2: the episode-only rule is exact; JSON 1 and 1.0 load as int/float, equal to True under ==.
    malformed = [("1", {"anyInEpisode": 1}), ("1.0", {"anyInEpisode": 1.0}), ("false", {"anyInEpisode": False}),
                 ("0", {"anyInEpisode": 0}), ('"true"', {"anyInEpisode": "true"}), ("null", {"anyInEpisode": None}),
                 ("an extra member", {"anyInEpisode": True, "x": True}), ("a misspelled member", {"anyInEpsiode": True})]

    def inline_with_shared_digest():
        fx = copy.deepcopy(fixtures)
        fx["EA-115a"]["query"]["inline"]["contractDigest"] = query["contractDigest"]
        return check(fx, index, query)[0]

    tests = [
        ("permutation pair: cause attribution only", mutated("EA-071", bump_reason), "EA-070/EA-071 expected outputs differ"),
        ("permutation pair: trace assertions only", mutated("EA-071", add_trace), "EA-070/EA-071 expected outputs differ"),
        ("result pair: added diagnostic is allowed", mutated("EA-022", add_diagnostic), None),
        ("result pair: changed result is rejected", mutated("EA-022", change_result), "EA-001/EA-022 results differ"),
        ("inline contract: Need key with the shared digest is rejected", mutated("EA-115a", shared_digest_key), "Need key contract digest differs"),
        ("stage fixture: a downstream evidence expectation is rejected", mutated("EA-119", add_evidence), "must expect exactly stages"),
        ("stage fixture: an S5 fact is rejected", mutated("EA-119", add_downstream_fact), "outside S1-S3"),
        ("stage fixture: an S4 fact in an S1-S3 fixture is rejected", mutated("EA-119", add_s4_fact_to_s3_stage), "outside S1-S3"),
        ("stage fixture: an S5 fact in an S1-S4 fixture is rejected", mutated("EA-126", add_downstream_fact), "outside S1-S4"),
        ("stage fixture: a criterion fact in an S1-S4 fixture is rejected", mutated("EA-126", add_criterion_fact), "outside S1-S4"),
        ("stage fixture: material in an S1-S5 fixture is rejected", mutated("EA-130", add_material), "outside S1-S5"),
        ("stage fixture: possibleClasses out of canonical order is rejected", mutated("EA-134", misorder_possible_classes), "in that order"),
        ("stage fixture: an Unclassified classification without causes is rejected", mutated("EA-133", drop_unclassified_causes), "nonempty causes exactly when Unclassified"),
        ("stage fixture: a classification outside the four classes is rejected", mutated("EA-133", bad_class), "value must be one of"),
        ("stage fixture: an Unknown criterion without causes is rejected", mutated("EA-131", drop_unknown_causes), "nonempty causes exactly when Unknown"),
        ("stage fixture: a gap fact in an S1-S5 fixture is rejected", mutated("EA-134", add_gap_fact), "outside S1-S5"),
        ("stage fixture: material without a step A rule is rejected", mutated("EA-135", add_material_s6), "with exactly one rule fact"),
        ("stage fixture: a gap proven irrelevant by episode is rejected", mutated("EA-135", gap_proven_by_episode), "provenBy (recordType, subject or sources)"),
        ("stage fixture: a relevant gap with a proving dimension is rejected", mutated("EA-136", relevant_gap_with_proof), "exactly when irrelevant"),
        ("stage fixture: a rule outside 1-5 is rejected", mutated("EA-137", rule_out_of_range), "must be a step A rule"),
        ("stage fixture: a gap cause as a base cause is rejected", mutated("EA-137", gap_cause_as_base_cause), "only that rule's base causes"),
        ("stage fixture: a base cause under rule 4 is rejected", mutated("EA-139", base_cause_under_rule_4), "only that rule's base causes"),
        ("stage fixture: material with a non-boolean value is rejected", mutated("EA-142", material_not_boolean), "boolean value for a key ref"),
        ("stage fixture: a decision expectation in an S1-S6 fixture is rejected", mutated("EA-142", add_decision), "must expect exactly stages"),
        ("stage fixture: an evidence expectation in an S1-S5 fixture is rejected", mutated("EA-134", add_evidence), "must expect exactly stages"),
        ("stage fixture: Unresolved evidence without causes is rejected", mutated("EA-146", drop_evidence_causes), "stage evidence:"),
        ("stage fixture: candidateEvidenceIds out of canonical order are rejected", mutated("EA-147", misorder_candidates), "not in canonical order"),
        ("inline contract: reusing the shared digest is rejected", inline_with_shared_digest(), "must be a full query with its own contract digest"),
        ("episode-only: an encounter member in the Need key is rejected", mutated("EA-153b", encounter_in_key), "Need key members do not match"),
        ("episode-only: a null encounter in an obligation key is rejected", mutated("EA-154", null_encounter_in_obligation), "Need key members do not match"),
        ("same-encounter: a key without encounter is rejected", mutated("EA-005", drop_encounter_from_key), "Need key members do not match"),
        ("episode-only: a twin differing outside admissible.encounter is rejected", twin_changed_elsewhere(), "twin query must equal"),
        ("episode-only: a twin sharing d1 is rejected", twin_with_shared_digest(), "twin query must equal"),
        ("episode-only: the twin with true is accepted", twin_encounter({"anyInEpisode": True}), None),
        *[(f"episode-only: the twin with {n} is rejected", twin_encounter(r), "twin query must equal") for n, r in malformed],
        ("episode-only: an inline query with true is classified episode-only", inline_encounter({"anyInEpisode": True}), "Need key members do not match"),
        *[(f"episode-only: an inline query with {n} is rejected", inline_encounter(r), "inline query admissible.encounter must be") for n, r in malformed],
        ("cases: an unmapped case 157 is rejected", case_unmapped("157"), "not all mapped exactly once"),
        ("cases: a case both mapped and outside fixtures is rejected", case_twice(), "not all mapped exactly once"),
    ]
    failed = 0
    for name, errs, expect in tests:
        ok = (not errs) if expect is None else any(expect in e for e in errs)
        failed += not ok
        print(f"{'PASS' if ok else 'FAIL'}: {name}" + ("" if ok else f" -> {errs}"))
    return failed


def main():
    fixtures, index, query, load_errors = load()
    errors, deferred = check(fixtures, index, query)
    errors = load_errors + errors
    if errors:
        print("\n".join(errors))
        sys.exit(1)
    print(f"OK: {len(fixtures)} fixtures, {len(index['cases'])} contract cases, "
          f"{len(index['pairs'])} pairs, {len(index['historyResolution'])} history-resolution groups")
    print(f"Deferred to check-canonical.cjs (numbers, outside this helper's subset): {len(deferred)}")
    if "--self-test" in sys.argv:
        sys.exit(1 if self_test(fixtures, index, query) else 0)


if __name__ == "__main__":
    main()
