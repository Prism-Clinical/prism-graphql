#!/usr/bin/env python3
"""K1b batch-pack checks (stdlib only).

usage: check-batches.py                         completeness, dependency, state and method-lock checks
       check-batches.py --self-test             negative controls (file mutations) and tracker-transition scenarios
       check-batches.py --controls RECORDS.json negative controls of the accepted record checker on one records file
       check-batches.py --sample RECORDS.json TARGET_SHA [K]
                                                reviewer sample seeded by the review target commit
Exit: 0 pass, 1 fail, 2 usage or I/O error.
"""
import hashlib, json, os, random, re, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
PACK = os.path.dirname(HERE)
CORPUS = os.path.normpath(os.path.join(PACK, "..", "corpus"))
EXTRACT = [f"K1b.{i}" for i in range(1, 8)]
BATCHES = EXTRACT + ["K1b.8"]
NESTED = ["PLAN"] + BATCHES
STATES = {"queued", "ready", "in-progress", "in-review", "changes-requested",
          "awaiting-decision", "awaiting-human-review", "accepted", "skipped"}
FILE_STATES = {"in-progress", "in-review", "changes-requested", "awaiting-decision", "accepted"}
PARENT_FOLLOWS = {"in-review", "changes-requested", "awaiting-decision", "accepted"}
LOCK_FILES = ["artifacts/K1/PROTOCOL.md", "artifacts/K1/records.schema.md", "artifacts/K1/check-records.py",
              "artifacts/K1/corpus-classification.json", "artifacts/K1/records/GBS-Pregnancy-Care-Plan.json"]
PILOT = ("GBS-Pregnancy-Care-Plan.docx.txt", "artifacts/K1/records/GBS-Pregnancy-Care-Plan.json")
CASES = ["K-012", "K-013", "K-014"]
K1B_CRITERIA = [
    "Records for every care-plan source; `check-records.py` passes on all of them (K-012).",
    "Every record has exactly one provenance class; interpretations are not labelled explicit; "
    "no executable translation, no inferred clinical rule (K-013).",
    "Missing-information catalogue present (K-014).",
    "A reviewer sample of 10 records per source (or all, if fewer) can be verified against the source.",
]


def review_path(i):
    return "reviews/K1b.md" if i == "K1b.8" else f"reviews/K1b/{i}.md"


def expected_requires(i):
    if i == "PLAN":
        return ["K1a"]
    if i == "K1b.1":
        return ["PLAN", "K1a"]
    if i == "K1b.8":
        return list(EXTRACT)
    return [f"K1b.{int(i.split('.')[1]) - 1}"]


def derive_parent(s8):
    return s8 if s8 in PARENT_FOLLOWS else "in-progress"


def sha_file(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def cells(line):
    return [c.strip() for c in line.strip().strip("|").split("|")]


def tables(path):
    """{'## heading': [rows of cells without header/separator]} for every table under a level-2 heading."""
    out, head, seen_header = {}, None, False
    for line in open(path, encoding="utf-8"):
        if line.startswith("## "):
            head, seen_header = line.strip(), False
            out.setdefault(head, [])
        elif line.startswith("|") and head:
            if re.match(r"^\|\s*-", line):
                continue
            if not seen_header:
                seen_header = True
                continue
            out[head].append(cells(line))
        else:
            seen_header = False
    return out


def code(c):
    return c.strip().strip("`")


def prompt_fields(text):
    return {m.group(1): m.group(2).strip() for m in re.finditer(r"^- \*\*([^*:]+):\*\* (.+)$", text, re.M)}


def last_verdict(path):
    if not os.path.exists(path):
        return None
    v = re.findall(r"\*\*Verdict — ([a-z -]+?)\*\*", open(path, encoding="utf-8").read())
    return v[-1].strip() if v else None


def load(root, corpus=CORPUS):
    t = tables(os.path.join(root, "K1b", "TRACKER.md"))
    m = {"root": root, "corpus": corpus,
         "lock": [(code(r[0]), code(r[1])) for r in t.get("## Method lock", []) if len(r) >= 2],
         "inv": [], "rows": {}, "order": [], "top": {}, "top_ev": {}, "prompts": {}}
    for r in t.get("## Source inventory", []):
        if len(r) == 8:
            m["inv"].append(dict(zip(["file", "sha", "cls", "cap", "batch", "prefix", "records", "lines"],
                                     [code(x) for x in r])))
        else:
            m.setdefault("shape", []).append(f"inventory row has {len(r)} cells: {r[:1]}")
    for r in t.get("## Batches", []):
        if len(r) != 5:
            m.setdefault("shape", []).append(f"batch row has {len(r)} cells: {r[:1]}")
            continue
        m["order"].append(r[0])
        m["rows"][r[0]] = {"requires": [x.strip() for x in r[2].split(",") if x.strip() not in ("", "—")],
                           "state": r[3], "evidence": r[4]}
    for line in open(os.path.join(root, "TRACKER.md"), encoding="utf-8"):
        if line.startswith("|"):
            c = cells(line)
            if len(c) == 5 and re.match(r"^(PLAN|K\d[a-c]?)$", c[0]):
                m["top"][c[0]] = c[3]
                m["top_ev"][c[0]] = (c[2], c[4])
    pdir = os.path.join(root, "K1b", "prompts")
    for f in sorted(os.listdir(pdir)) if os.path.isdir(pdir) else []:
        if f.endswith(".md"):
            text = open(os.path.join(pdir, f), encoding="utf-8").read()
            m["prompts"][f[:-3]] = {"text": text, "f": prompt_fields(text)}
    return m


def state_of(m):
    st = {i: m["rows"][i]["state"] for i in m["rows"]}
    for i in ("K1a", "K1b", "K1c"):
        st[i] = m["top"].get(i, "?")
    return st


def facts(m):
    """Review verdicts and record-file presence, the file-system inputs of the state invariants."""
    root = m["root"]
    rev = {i: last_verdict(os.path.join(root, review_path(i))) == "accepted"
           and review_path(i).split("/")[-1] in m["rows"].get(i, {}).get("evidence", "") for i in NESTED}
    rec = {}
    for r in m["inv"]:
        if r["cap"] == "extraction" and r["records"].startswith("artifacts/"):
            rec[r["batch"]] = os.path.exists(os.path.join(root, r["records"]))
    return rev, rec


# ---------- state invariants (shared by the real check and the scenarios) ----------

def invariants(st, reviewed, records):
    E = []
    nested = [i for i in NESTED if i in st]
    for i in nested:
        if st[i] not in STATES:
            E.append(f"state: {i} has unknown state {st[i]!r}")
        if st[i] == "skipped":
            E.append(f"state: {i} is skipped; no K1b batch may be skipped")
    if st.get("PLAN") != "accepted":
        for i in BATCHES:
            if st.get(i) != "queued":
                E.append(f"state: {i} is {st.get(i)} but the subdivision planning is not accepted")
    prog = [i for i in nested if st[i] == "in-progress"]
    if len(prog) > 1:
        E.append(f"state: more than one batch in-progress: {prog}")
    if prog and st.get("K1a") != "accepted":
        E.append(f"state: {prog[0]} in-progress while K1a is {st.get('K1a')} (method not accepted)")
    ready = [i for i in nested if st[i] == "ready"]
    if len(ready) > 1:
        E.append(f"state: more than one batch ready: {ready}")
    for i in nested:
        if st[i] in ("ready", "in-progress"):
            for d in expected_requires(i):
                if st.get(d) != "accepted":
                    E.append(f"state: {i} is {st[i]} but its prerequisite {d} is {st.get(d)}")
        if st[i] == "ready" and any(st[j] in ("changes-requested", "in-progress") for j in nested if j != i):
            E.append(f"state: {i} is ready while another batch is in repair or in progress")
        if st[i] == "accepted" and not reviewed.get(i):
            E.append(f"state: {i} accepted without an accepted verdict in {review_path(i)} linked from its row "
                     "(self-acceptance or missing review)")
    if st.get("K1b.8") not in (None, "queued"):
        for b in EXTRACT:
            if st.get(b) != "accepted":
                E.append(f"state: K1b.8 is {st['K1b.8']} but {b} is {st.get(b)} (premature consolidation)")
    if "K1b.8" in st and st.get("K1b") != derive_parent(st["K1b.8"]):
        E.append(f"state: parent K1b is {st.get('K1b')}, expected {derive_parent(st['K1b.8'])} from K1b.8 "
                 f"{st['K1b.8']} (README §5)")
    if st.get("K1c", "queued") != "queued" and st.get("K1b") != "accepted":
        E.append(f"state: K1c is {st.get('K1c')} while parent K1b is {st.get('K1b')}")
    for b, present in records.items():
        if present and st.get(b) not in FILE_STATES:
            E.append(f"state: records file of {b} exists while {b} is {st.get(b)} (no files before a claim)")
        if not present and st.get(b) in ("in-review", "accepted"):
            E.append(f"state: {b} is {st.get(b)} but its records file is missing")
    return E


# ---------- structural checks ----------

def structural(m):
    E = list(m.get("shape", []))
    root, corpus = m["root"], m["corpus"]
    # method lock
    if [p for p, _ in m["lock"]] != LOCK_FILES:
        E.append(f"lock: method-lock files {[p for p, _ in m['lock']]} != {LOCK_FILES}")
    for p, h in m["lock"]:
        fp = os.path.join(root, p)
        if not os.path.exists(fp):
            E.append(f"lock: {p} missing")
        elif sha_file(fp) != h:
            E.append(f"lock: {p} changed (sha {sha_file(fp)[:12]}… != pinned {h[:12]}…)")
    # inventory vs manifest and classification
    man = {f["file"]: f["sha256"] for f in json.load(open(os.path.join(corpus, "manifest.json")))["files"]}
    cls = {f["file"]: f["class"] for f in
           json.load(open(os.path.join(root, "artifacts/K1/corpus-classification.json")))["files"]}
    files = [r["file"] for r in m["inv"]]
    for f in sorted(set(man) - set(files)):
        E.append(f"inventory: manifest file {f} missing")
    for f in sorted(set(files) - set(man)):
        E.append(f"inventory: {f} not in the manifest")
    for f in sorted({f for f in files if files.count(f) > 1}):
        E.append(f"inventory: {f} listed more than once")
    batch_src, prefixes, recpaths = {}, [], []
    for r in m["inv"]:
        f = r["file"]
        if f not in man:
            continue
        if r["sha"] != man[f]:
            E.append(f"inventory: {f} hash differs from the manifest")
        fp = os.path.join(corpus, f)
        if not os.path.exists(fp) or sha_file(fp) != man[f]:
            E.append(f"inventory: {f} file missing or its hash differs from the manifest")
        elif r["lines"] != str(open(fp, "rb").read().count(b"\n")):
            E.append(f"inventory: {f} line count {r['lines']} is wrong")
        if r["cls"] != cls.get(f):
            E.append(f"inventory: {f} class {r['cls']!r} != classification {cls.get(f)!r}")
        stem = re.sub(r"(\.docx)?\.txt$", "", f)
        if cls.get(f) == "design discussion":
            if (r["cap"], r["batch"], r["prefix"], r["records"]) != ("not extracted", "—", "—", "—"):
                E.append(f"inventory: design discussion {f} must be 'not extracted' with no batch, prefix or records")
            continue
        if f == PILOT[0]:
            if (r["cap"], r["batch"], r["records"]) != ("accepted pilot", "K1a", PILOT[1]):
                E.append(f"inventory: {f} must be the accepted pilot (K1a, {PILOT[1]}), never re-extracted")
            else:
                pilot = json.load(open(os.path.join(root, PILOT[1])))
                if pilot.get("idPrefix") != r["prefix"]:
                    E.append(f"inventory: pilot prefix {r['prefix']} != records idPrefix {pilot.get('idPrefix')}")
        else:
            if r["cap"] != "extraction" or r["batch"] not in EXTRACT:
                E.append(f"inventory: care-plan source {f} must be 'extraction' in one of {EXTRACT}")
            else:
                batch_src.setdefault(r["batch"], []).append(r)
            if r["records"] != f"artifacts/K1/records/{stem}.json":
                E.append(f"inventory: {f} records path must be artifacts/K1/records/{stem}.json")
        if not re.fullmatch(r"[A-Z][A-Z0-9]*", r["prefix"]):
            E.append(f"inventory: {f} prefix {r['prefix']!r} is not an upper-case identifier")
        prefixes.append(r["prefix"])
        recpaths.append(r["records"])
    for b in EXTRACT:
        if len(batch_src.get(b, [])) != 1:
            E.append(f"inventory: {b} must have exactly one source, has {len(batch_src.get(b, []))}")
    for p in sorted({p for p in prefixes if prefixes.count(p) > 1}):
        E.append(f"inventory: prefix {p} is not unique")
    for p in sorted({p for p in recpaths if recpaths.count(p) > 1}):
        E.append(f"inventory: records path {p} is not unique")
    # unexpected record files
    rdir = os.path.join(root, "artifacts/K1/records")
    known = {os.path.basename(p) for p in recpaths}
    for f in sorted(os.listdir(rdir)):
        if f.endswith(".json") and f not in known:
            E.append(f"records: unexpected file artifacts/K1/records/{f}")
    # batch rows and dependencies
    if m["order"] != NESTED:
        E.append(f"tracker: batch rows {m['order']} != {NESTED}")
    for i in NESTED:
        if i in m["rows"] and m["rows"][i]["requires"] != expected_requires(i):
            E.append(f"tracker: {i} requires {m['rows'][i]['requires']} != {expected_requires(i)} (no bypass)")
    graph = {i: [d for d in m["rows"][i]["requires"] if d in m["rows"]] for i in m["rows"]}
    done, stack = set(), []

    def visit(n):
        if n in stack:
            E.append(f"tracker: dependency cycle through {n}")
            return
        if n in done:
            return
        stack.append(n)
        for d in graph.get(n, []):
            visit(d)
        stack.pop()
        done.add(n)
    for n in graph:
        visit(n)
    # prompts
    if sorted(m["prompts"]) != sorted(BATCHES):
        E.append(f"prompts: {sorted(m['prompts'])} != {BATCHES}")
    outs = []
    for b in BATCHES:
        p = m["prompts"].get(b)
        if not p:
            continue
        f = p["f"]
        if f.get("Batch") != b:
            E.append(f"prompts/{b}: Batch field {f.get('Batch')!r}")
        if b in m["rows"] and f.get("Requires") != ", ".join(m["rows"][b]["requires"]):
            E.append(f"prompts/{b}: Requires {f.get('Requires')!r} != tracker {m['rows'][b]['requires']}")
        if "PROTOCOL.md r2" not in f.get("Method", "") or "k1-records/2" not in f.get("Method", ""):
            E.append(f"prompts/{b}: Method must name PROTOCOL.md r2 and k1-records/2")
        if f.get("Review") != f"`{review_path(b)}`":
            E.append(f"prompts/{b}: Review must be `{review_path(b)}`")
        outs.append(f.get("Review"))
        if b == "K1b.8":
            if f.get("Artifact") != "`artifacts/K1b.md`, `artifacts/K1/missing-information.md`":
                E.append("prompts/K1b.8: Artifact must be artifacts/K1b.md and artifacts/K1/missing-information.md")
            if not all(c in f.get("Cases (primary, via parent K1b)", "") for c in CASES):
                E.append("prompts/K1b.8: must account for K-012, K-013 and K-014")
            continue
        src = batch_src.get(b, [{}])[0]
        for key, val in (("Source", f"`{src.get('file')}`"), ("SHA-256", f"`{src.get('sha')}`"),
                         ("Prefix", f"`{src.get('prefix')}`"), ("Records", f"`{src.get('records')}`"),
                         ("Artifact", f"`artifacts/K1b/{b}.md`"), ("Contributes to", ", ".join(CASES))):
            if f.get(key) != val:
                E.append(f"prompts/{b}: {key} {f.get(key)!r} != {val!r}")
        outs.append(f.get("Artifact"))
    for o in sorted({o for o in outs if outs.count(o) > 1}):
        E.append(f"prompts: output path {o} used twice")
    # README reading-aid table agrees with the inventory
    rt = tables(os.path.join(root, "K1b", "README.md")).get("## 3. Batches and sources", [])
    inv_by_batch = {r["batch"]: r for r in m["inv"]}
    for r in rt:
        bid = re.sub(r"\[([^\]]+)\].*", r"\1", r[0])
        if bid in EXTRACT and (code(r[1]) != inv_by_batch.get(bid, {}).get("file")
                               or code(r[2]) != inv_by_batch.get(bid, {}).get("prefix")):
            E.append(f"README: batch table row {bid} disagrees with the inventory")
    if len([r for r in rt if re.sub(r"\[([^\]]+)\].*", r"\1", r[0]) in BATCHES]) != len(BATCHES):
        E.append("README: batch table must list K1b.1-K1b.8")
    # integration with the Composition pack
    req, ev = m["top_ev"].get("K1b", ("", ""))
    if req != "K1a" or "K1b/TRACKER.md" not in ev:
        E.append("top tracker: K1b must require K1a and link K1b/TRACKER.md")
    if m["top_ev"].get("K1c", ("",))[0] != "K1b":
        E.append("top tracker: K1c must require K1b")
    k1b = open(os.path.join(root, "prompts", "K1b.md"), encoding="utf-8").read()
    if "**Requires:** K1a." not in k1b or "../K1b/README.md" not in k1b or "K-012, K-013, K-014" not in k1b:
        E.append("prompts/K1b.md: must keep Requires K1a, cases K-012-K-014 and link the batch pack")
    for c in K1B_CRITERIA:
        if c not in k1b:
            E.append(f"prompts/K1b.md: original acceptance criterion missing: {c[:50]}…")
    owners = {c[0]: c[3] for c in (cells(l) for l in open(os.path.join(root, "CASES.md"), encoding="utf-8")
                                   if l.startswith("| K-")) if len(c) > 3}
    for c in CASES:
        if owners.get(c) != "K1b":
            E.append(f"CASES: {c} primary owner is {owners.get(c)!r}, must stay K1b")
    dec = open(os.path.join(root, "DECISIONS.md"), encoding="utf-8").read()
    if not re.search(r"^\| D-K1b-1 \|.*\| approved", dec, re.M):
        E.append("DECISIONS: D-K1b-1 (owner authorization) missing or not approved")
    return E


def check(root=PACK, corpus=CORPUS):
    m = load(root, corpus)
    E = structural(m)
    rev, rec = facts(m)
    return E + invariants(state_of(m), rev, rec)


# ---------- transition scenarios ----------

def can_promote(st, i):
    if st.get(i) != "queued" or st.get("PLAN") != "accepted" or st.get("K1a") != "accepted":
        return False
    if any(st.get(d) != "accepted" for d in expected_requires(i)):
        return False
    return not any(st[j] in ("changes-requested", "in-progress", "ready") for j in NESTED if j != i)


def can_claim(st, i):
    """ready -> in-progress, or changes-requested -> in-progress (repair)."""
    if st.get(i) not in ("ready", "changes-requested") or st.get("K1a") != "accepted":
        return False
    if any(st[j] == "in-progress" for j in NESTED):
        return False
    return not any(st.get(t) == "in-progress" for t in ("K0", "K1a"))


def can_claim_top_repair(st, t):
    """A top-level slice in changes-requested may be repaired: the parent K1b row is not an active claim."""
    return st.get(t) == "changes-requested" and not any(st[j] == "in-progress" for j in NESTED)


def eligible(st):
    return sorted({i for i in NESTED if can_claim(st, i) or can_promote(st, i)})


def set8(st, s):
    st["K1b.8"] = s
    st["K1b"] = derive_parent(s)


def scenarios():
    out = []
    ok = lambda name, cond: out.append((name, bool(cond)))
    base = {**{i: "queued" for i in NESTED}, "PLAN": "in-review", "K0": "accepted", "K1a": "accepted",
            "K1b": "in-progress", "K1c": "queued"}
    rv = {i: False for i in NESTED}
    rec = {b: False for b in EXTRACT}
    inv = lambda st: invariants(st, rv, rec)

    st = dict(base)
    ok("T1 initial planning state valid; nothing promotable; K1c not promotable",
       not inv(st) and eligible(st) == [] and st["K1c"] == "queued")
    st["PLAN"] = "accepted"; rv["PLAN"] = True
    ok("T2 planning accepted: exactly K1b.1 eligible", eligible(st) == ["K1b.1"] and not inv(st))
    trace_ok = True
    for n, b in enumerate(EXTRACT):
        trace_ok &= eligible(st) == [b] and can_promote(st, b)
        st[b] = "ready"; trace_ok &= not inv(st) and eligible(st) == [b]
        st[b] = "in-progress"; rec[b] = True; trace_ok &= not inv(st) and eligible(st) == []
        st[b] = "in-review"; trace_ok &= not inv(st) and eligible(st) == []
        if b == "K1b.4":
            st[b] = "changes-requested"
            t4 = eligible(st) == ["K1b.4"] and not can_promote(st, "K1b.5") and not inv(st)
            st[b] = "in-progress"; t4 &= not inv(st) and not can_promote(st, "K1b.5")
            st[b] = "in-review"; t4 &= not inv(st) and not can_promote(st, "K1b.5")
            ok("T4 K1b.4 returned for repair and re-reviewed; K1b.5 waits throughout", t4)
        st[b] = "accepted"; rv[b] = True; trace_ok &= not inv(st)
    ok("T3 normal progression K1b.1..K1b.7: one eligible step at a time, invariants hold", trace_ok)
    done7 = dict(st)

    # T5 blocked methodology issue (replayed from K1b.3 in review)
    st = {**done7, **{b: "queued" for b in EXTRACT[3:]}, "K1b.3": "in-review"}
    rv5 = {**rv, **{b: False for b in EXTRACT[2:]}}
    rec5 = {**rec, **{b: False for b in EXTRACT[3:]}}
    i5 = lambda s: invariants(s, rv5, rec5)
    st["K1b.3"] = "changes-requested"; st["K1a"] = "changes-requested"; rec5["K1b.3"] = True
    t5 = not i5(st) and not can_claim(st, "K1b.3") and can_claim_top_repair(st, "K1a")
    st["K1a"] = "in-progress"; t5 &= not i5(st) and eligible(st) == []
    bad = dict(st, **{"K1b.3": "in-progress"})
    t5 &= bool(i5(bad))  # no batch work while the method is under repair
    st["K1a"] = "accepted"; st["K1b.1"] = "changes-requested"  # affected; K1b.2 named unaffected, stays accepted
    t5 &= not i5(st) and st["K1b.2"] == "accepted" and eligible(st) == ["K1b.1", "K1b.3"]
    st["K1b.1"] = "in-progress"; t5 &= not i5(st) and not can_claim(st, "K1b.3")
    st["K1b.1"] = "accepted"; st["K1b.3"] = "in-progress"; t5 &= not i5(st)
    st["K1b.3"] = "accepted"; rv5["K1b.3"] = True
    t5 &= not i5(st) and eligible(st) == ["K1b.4"]
    ok("T5 method limitation: K1a reopened and repaired first, affected K1b.1 revalidated, K1b.2 kept", t5)

    # T6 premature consolidation refused
    st = {**done7, "K1b.7": "in-review"}
    rv6 = {**rv, "K1b.7": False}
    t6 = not can_promote(st, "K1b.8") and not invariants(st, rv6, rec)
    t6 &= bool(invariants({**st, "K1b.8": "ready"}, rv6, rec))
    t6 &= bool(invariants({**done7, "K1b.3": "changes-requested", "K1b.8": "in-progress"}, rv, rec))
    t6 &= bool(invariants({**done7, "K1b.8": "in-review", "K1b": "accepted"}, rv, rec))
    ok("T6 consolidation refused before all seven are accepted; parent cannot run ahead of K1b.8", t6)

    # T7 completion and K1c readiness
    st = dict(done7)
    t7 = eligible(st) == ["K1b.8"]
    set8(st, "ready"); t7 &= not inv(st) and st["K1b"] == "in-progress"
    set8(st, "in-progress"); t7 &= not inv(st)
    set8(st, "in-review"); t7 &= not inv(st) and st["K1b"] == "in-review"
    t7 &= bool(inv({**st, "K1c": "ready"}))
    set8(st, "accepted")
    t7 &= bool(inv(st))  # without the parent review record it is self-acceptance
    rv["K1b.8"] = True
    t7 &= not inv(st) and st["K1b"] == "accepted" and not inv({**st, "K1c": "ready"})
    ok("T7 K1b.8 accepted with its review: parent accepted, K1c may become ready", t7)

    # direct negative invariants, each built so that only the named invariant is violated
    two = {**done7, "K1b.3": "in-progress", "K1b.6": "in-progress"}  # both prerequisites accepted (after a reopen)
    ok("N1 two batches in-progress rejected", bool(invariants(two, rv, rec)))
    ok("N2 accepted without review rejected", bool(invariants({**done7}, {**rv, "K1b.5": False}, rec)))
    ok("N3 records file for a queued batch rejected", bool(invariants(dict(base), rv, {**rec, "K1b.2": True})))
    ok("N4 batch claimed while K1a changes-requested rejected",
       bool(inv({**done7, "K1a": "changes-requested", "K1b.3": "in-progress"})))
    ok("N5 skipped batch rejected", bool(inv({**done7, "K1b.6": "skipped"})))
    iso = {**base, "PLAN": "accepted", "K1b.1": "accepted", "K1b.2": "ready", "K1b.3": "accepted", "K1b.4": "ready"}
    rvi = {**rv, "K1b.1": True, "K1b.3": True}
    reci = {**{b: False for b in EXTRACT}, "K1b.1": True, "K1b.3": True}
    ok("N6 two ready rows rejected (each with its prerequisite accepted)", bool(invariants(iso, rvi, reci)))
    ok("N6b control: one of those ready rows alone is valid",
       not invariants({**iso, "K1b.4": "queued"}, rvi, reci))
    ok("N7 K1b.8 in review while an extraction batch is reopened rejected",
       bool(invariants({**done7, "K1b.3": "changes-requested", "K1b.8": "in-review", "K1b": "in-review"}, rv, rec)))
    ok("N8 batch ready before its predecessor is accepted rejected",
       bool(invariants({**base, "PLAN": "accepted", "K1b.1": "accepted", "K1b.3": "ready"},
                       rvi, {**{b: False for b in EXTRACT}, "K1b.1": True})))
    return out


# ---------- file-mutation controls ----------

def sub(rel, old, new):
    def f(root):
        p = os.path.join(root, rel)
        t = open(p, encoding="utf-8").read()
        if old not in t:
            return False
        open(p, "w", encoding="utf-8").write(t.replace(old, new, 1))
        return True
    return f


def tracker_state(bid, state):
    def f(root):
        p = os.path.join(root, "K1b", "TRACKER.md")
        t = open(p, encoding="utf-8").read()
        n, c = re.subn(r"^(\| %s \|[^|]*\|[^|]*\| )[a-z-]+( \|)" % re.escape(bid), r"\g<1>%s\2" % state, t, flags=re.M)
        open(p, "w", encoding="utf-8").write(n)
        return c == 1
    return f


def both(*fs):
    return lambda root: all(f(root) for f in fs)


def touch(rel, content="{}\n"):
    def f(root):
        open(os.path.join(root, rel), "w").write(content)
        return True
    return f


def remove(rel):
    def f(root):
        os.remove(os.path.join(root, rel))
        return True
    return f


ACCEPTED_PLAN_REVIEW = "# K1b planning review\n\n**Verdict — accepted** at `0000000`.\n"


def accept_plan(root):
    os.makedirs(os.path.join(root, "reviews", "K1b"), exist_ok=True)
    open(os.path.join(root, "reviews", "K1b", "PLAN.md"), "w").write(ACCEPTED_PLAN_REVIEW)
    return both(tracker_state("PLAN", "accepted"),
                sub("K1b/TRACKER.md", "review goes to [reviews/K1b/PLAN.md]", "accepted in [reviews/K1b/PLAN.md]"))(root)


T = "K1b/TRACKER.md"
MUTATIONS = [
    ("inventory hash differs from the manifest (tracker and prompt agree)",
     both(sub(T, "`ea4a6cea16d84e8080f08a07af1665d18428c504431690f15ba5b4110f5d5737` | care",
              "`ea4a6cea16d84e8080f08a07af1665d18428c504431690f15ba5b4110f5d5738` | care"),
          sub("K1b/prompts/K1b.1.md", "ea4a6cea16d84e8080f08a07af1665d18428c504431690f15ba5b4110f5d5737",
              "ea4a6cea16d84e8080f08a07af1665d18428c504431690f15ba5b4110f5d5738"))),
    ("pilot reassigned for re-extraction", sub(T, "| accepted pilot | K1a |", "| extraction | K1a |")),
    ("design discussion assigned", sub(T, "| design discussion | not extracted | — | — | — | 88 |",
                                       "| design discussion | extraction | K1b.7 | `TL` | — | 88 |")),
    ("source missing from inventory", lambda r: _drop_line(r, T, "| `UTI_Pregnancy_Care_Pathway.txt` |")),
    ("source listed twice", lambda r: _dup_line(r, T, "| `GERD-Pregnancy-Care-Pathway.txt` |")),
    ("duplicate prefix (tracker, prompt and README agree)",
     both(sub(T, "| K1b.2 | `GDM` |", "| K1b.2 | `THY` |"), sub("K1b/prompts/K1b.2.md", "`GDM`", "`THY`"),
          sub("K1b/README.md", "| `GDM` |", "| `THY` |"))),
    ("prefix equal to the pilot (tracker, prompt and README agree)",
     both(sub(T, "| K1b.1 | `THY` |", "| K1b.1 | `GBS` |"), sub("K1b/prompts/K1b.1.md", "`THY`", "`GBS`"),
          sub("K1b/README.md", "| `THY` |", "| `GBS` |"))),
    ("wrong line count", sub(T, "| 321 |", "| 320 |")),
    ("records path not the K1 path", sub(T, "`artifacts/K1/records/UTI_Pregnancy_Care_Pathway.json`",
                                         "`artifacts/K1b/UTI_Pregnancy_Care_Pathway.json`")),
    ("prompt hash disagrees", sub("K1b/prompts/K1b.3.md", "f8b6ed55c0b5", "f8b6ed55c0b6")),
    ("prompt prefix disagrees", sub("K1b/prompts/K1b.4.md", "- **Prefix:** `GERD`", "- **Prefix:** `GRD`")),
    ("bypass: K1b.3 requires K1b.1 (tracker and prompt)",
     both(sub(T, "(prompts/K1b.3.md) | K1b.2 |", "(prompts/K1b.3.md) | K1b.1 |"),
          sub("K1b/prompts/K1b.3.md", "- **Requires:** K1b.2", "- **Requires:** K1b.1"))),
    ("cycle: K1b.1 requires K1b.2", sub(T, "(prompts/K1b.1.md) | PLAN, K1a |", "(prompts/K1b.1.md) | K1b.2 |")),
    ("consolidation without K1b.7", sub(T, "K1b.5, K1b.6, K1b.7 | queued", "K1b.5, K1b.6 | queued")),
    ("missing prompt", remove("K1b/prompts/K1b.5.md")),
    ("prompt drops a case contribution", sub("K1b/prompts/K1b.6.md", "- **Contributes to:** K-012, K-013, K-014",
                                             "- **Contributes to:** K-012, K-013")),
    ("batch ready before planning acceptance", tracker_state("K1b.1", "ready")),
    ("batch active before planning acceptance (no other rule applies)", tracker_state("K1b.1", "awaiting-decision")),
    ("self-accepted planning (no review record)", tracker_state("PLAN", "accepted")),
    ("two batches in progress", lambda r: accept_plan(r) and tracker_state("K1b.1", "in-progress")(r)
     and tracker_state("K1b.2", "in-progress")(r)),
    ("premature consolidation", lambda r: accept_plan(r) and tracker_state("K1b.8", "ready")(r)),
    ("parent accepted early", sub("TRACKER.md", "(prompts/K1b.md) | K1a | in-progress |", "(prompts/K1b.md) | K1a | accepted |")),
    ("K1c promoted early", sub("TRACKER.md", "(prompts/K1c.md) | K1b | queued |", "(prompts/K1c.md) | K1b | ready |")),
    ("records file before a claim", touch("artifacts/K1/records/gestational-diabetes-care-plan.json")),
    ("unexpected records file", touch("artifacts/K1/records/notes.json")),
    ("method lock changed", sub("artifacts/K1/PROTOCOL.md", "## 9. Ambiguity", "## 9. Ambiguity ")),
    ("case owner changed", lambda r: _case_owner(r, "K-013", "K1c")),
    ("original K1b criterion removed", sub("prompts/K1b.md", "Missing-information catalogue present (K-014).",
                                           "Missing-information catalogue optional (K-014).")),
    ("owner authorization missing", sub("DECISIONS.md", "| D-K1b-1 |", "| D-K1b-0 |")),
    ("README table disagrees", sub("K1b/README.md", "| `UTI` |", "| `UT` |")),
]


def _drop_line(root, rel, start):
    p = os.path.join(root, rel)
    lines = open(p, encoding="utf-8").read().split("\n")
    keep = [l for l in lines if not l.startswith(start)]
    open(p, "w", encoding="utf-8").write("\n".join(keep))
    return len(keep) == len(lines) - 1


def _dup_line(root, rel, start):
    p = os.path.join(root, rel)
    lines = open(p, encoding="utf-8").read().split("\n")
    i = next((k for k, l in enumerate(lines) if l.startswith(start)), None)
    if i is None:
        return False
    lines.insert(i, lines[i])
    open(p, "w", encoding="utf-8").write("\n".join(lines))
    return True


def _case_owner(root, cid, owner):
    p = os.path.join(root, "CASES.md")
    out, hit = [], False
    for l in open(p, encoding="utf-8").read().split("\n"):
        if l.startswith(f"| {cid} |"):
            c = l.split("|")
            c[4] = f" {owner} "
            l, hit = "|".join(c), True
        out.append(l)
    open(p, "w", encoding="utf-8").write("\n".join(out))
    return hit


def with_copy(fn):
    tmp = tempfile.mkdtemp()
    try:
        dst = os.path.join(tmp, "composition")
        shutil.copytree(PACK, dst, ignore=shutil.ignore_patterns("__pycache__"))
        return fn(dst)
    finally:
        shutil.rmtree(tmp)


def self_test():
    ok = True
    base = check()
    print(("PASS" if not base else "FAIL") + f": positive control: the pack as committed ({len(base)} errors)")
    ok &= not base
    for e in base[:5]:
        print("   ", e)
    for name, mut in MUTATIONS:
        def run(dst, mut=mut):
            if not mut(dst):
                return None
            return check(dst)
        errs = with_copy(run)
        if errs is None:
            print(f"FAIL: mutation {name}: anchor not found")
            ok = False
            continue
        print(("PASS" if errs else "FAIL") + f": mutation {name} -> {errs[:1]}")
        ok &= bool(errs)

    def post(dst):
        accept_plan(dst)
        tracker_state("K1b.1", "ready")(dst)
        return check(dst)
    errs = with_copy(post)
    print(("PASS" if not errs else "FAIL") + f": positive control: planning accepted with review, K1b.1 ready ({errs[:1]})")
    ok &= not errs
    for name, res in scenarios():
        print(("PASS" if res else "FAIL") + f": scenario {name}")
        ok &= res
    print("self-test:", "all controls passed" if ok else "FAILED")
    return ok


# ---------- per-batch record-checker controls ----------

def record_controls(path):
    doc = json.load(open(path, encoding="utf-8"))
    checker = os.path.join(PACK, "artifacts", "K1", "check-records.py")
    reqs = doc["requirements"]
    cases = [("unmodified copy (positive)", None, lambda d: True)]

    def c_hash(d):
        d["source"]["sha256"] = "0" * 64
        return True

    def c_excerpt(d):
        d["requirements"][0]["source"]["excerpt"] += " zzqx-not-in-source"
        return True

    def c_cover(d):
        d["coverage"].pop()
        return True

    def c_pattern(d):
        for r in d["requirements"]:
            if (len(r["conditions"]) < 2 and "conjunctions-alternatives" not in r["patterns"]
                    and not r.get("ambiguities")):
                r["patterns"].append("conjunctions-alternatives")
                return True
        return False

    def c_ambig(d):
        for r in d["requirements"]:
            for a in r.get("ambiguities", []):
                if all("logic" in x for x in a["readings"]):
                    r["logic"] = a["readings"][0]["logic"]
                    return True
        return False

    def c_group(d):
        for g in d["groups"]:
            if not g["shared"]:
                continue
            s = g["shared"][0]
            for r in d["requirements"]:
                if r.get("group") == g["id"] and r["provenance"] != "unstated-clinical":
                    keep = [c for c in r["conditions"]
                            if not (c["source"]["lines"] == s["lines"] and c["source"]["excerpt"] == s["excerpt"])]
                    if len(keep) < len(r["conditions"]):
                        r["conditions"] = keep
                        return True
        return False

    def c_modsrc(d):
        for r in d["requirements"]:
            if "modalitySource" in r:
                del r["modalitySource"]
                return True
        return False
    cases += [("wrong document hash", "E-HASH", c_hash), ("excerpt not at its lines", "E-EXCERPT", c_excerpt),
              ("coverage short of the last line", "E-COVER", c_cover),
              ("pattern not supported by the record", "E-PATTERN", c_pattern),
              ("definitive logic beside structural readings", "E-AMBIG", c_ambig),
              ("shared group condition dropped", "E-GROUP", c_group),
              ("modality evidence removed", "E-CUE", c_modsrc)]
    ok = True
    tmp = tempfile.mkdtemp()
    try:
        for name, want, mut in cases:
            d = json.load(open(path, encoding="utf-8"))
            if not mut(d):
                print(f"N/A : {name} — no record in this file has the structure the control needs")
                continue
            p = os.path.join(tmp, os.path.basename(path))
            json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False)
            r = subprocess.run([sys.executable, "-I", checker, "--corpus", CORPUS, p], capture_output=True, text=True)
            codes = sorted({l.split()[0] for l in r.stdout.splitlines() if l.startswith("E-")})
            good = (r.returncode == 0 and not codes) if want is None else (r.returncode == 1 and want in codes)
            good &= "Traceback" not in r.stderr
            print(("PASS" if good else "FAIL") + f": {name}: exit {r.returncode}, codes {codes}"
                  + ("" if want is None else f", expected {want}"))
            ok &= good
    finally:
        shutil.rmtree(tmp)
    print("controls:", "all applicable controls behaved as intended" if ok else "FAILED")
    return ok


def sample(path, sha, k=10):
    if not re.fullmatch(r"[0-9a-f]{40}", sha):
        print("usage error: TARGET_SHA must be a full 40-character commit SHA", file=sys.stderr)
        return 2
    d = json.load(open(path, encoding="utf-8"))
    rng = random.Random(int(sha, 16))
    ids = [r["id"] for r in d["requirements"]]
    pick = sorted(rng.sample(range(len(ids)), min(k, len(ids))))
    an = [c["lines"] for c in d["coverage"] if c["disposition"] == "analyzed"]
    ex = [c["lines"] for c in d["coverage"] if c["disposition"] == "excluded"]
    print(f"sample seed {sha} from {os.path.basename(path)} ({len(ids)} records)")
    print("records:", ", ".join(ids[i] for i in pick))
    print("analyzed segments (source-to-record):", sorted(rng.sample(an, min(3, len(an)))))
    print("excluded segments:", sorted(rng.sample(ex, min(2, len(ex)))))
    return 0


def main(argv):
    a = argv[1:]
    try:
        if a == ["--self-test"]:
            return 0 if self_test() else 1
        if len(a) == 2 and a[0] == "--controls":
            return 0 if record_controls(a[1]) else 1
        if len(a) in (3, 4) and a[0] == "--sample":
            return sample(a[1], a[2], int(a[3]) if len(a) == 4 else 10)
        if a:
            print(__doc__, file=sys.stderr)
            return 2
    except (OSError, ValueError) as e:
        print(f"error: {e}", file=sys.stderr)
        return 2
    errs = check()
    for e in errs:
        print("ERROR:", e)
    print(f"check-batches: {len(errs)} error(s)")
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
