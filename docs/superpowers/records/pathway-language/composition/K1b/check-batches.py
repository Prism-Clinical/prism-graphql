#!/usr/bin/env python3
"""K1b batch-pack checks (stdlib only).

usage: check-batches.py                  check the real pack: inventory, prompts, method lock, states, serial order
       check-batches.py --next           print the single next action for the real pack (README §6 rule 1)
       check-batches.py --scope ID BASE [TARGET]
                                         check the files and tracker rows that work item ID (PLAN, K1b.1-K1b.8)
                                         changed between two commits (TARGET defaults to HEAD); README §6.1
       check-batches.py --self-test [TEXT]
                                         positive check of the real pack, then controls on deterministic synthetic
                                         fixtures that do not depend on the real tracker state; with TEXT only the
                                         controls whose names contain it (used by the fault-injection runs)
       check-batches.py --lifecycle      build every synthetic lifecycle state as a complete pack and run the copied
                                         checker inside each (plain check, --next and --self-test)
       check-batches.py --controls RECORDS.json
                                         negative controls of the accepted record checker on one records file
       check-batches.py --sample RECORDS.json TARGET_SHA [K]
                                         reviewer sample seeded by the review target commit
       check-batches.py --part-sample PART TARGET_SHA [K]
                                         the same, restricted to one K1b.7 part's records and segments (§8.1)
       check-batches.py --partial PART   validate PART as a complete submission of the intact cumulative K1b.7 file:
                                         document identity, extracted extent (every part with content, so a repaired
                                         earlier part keeps the later parts), acceptance digests, cross-part ledger,
                                         declared changes, forward citations and the classified accepted checker
                                         (README §8.1.5); with the extent at line 1678 the full checker, no waiver
       check-batches.py --digest PART [--raw]
                                         PART's acceptance digest, the ledger value (README §8.1.3); withheld with
                                         exit 1 on an identity, change or update error; --raw prints the
                                         diagnostic digest of the unmodified region, never a ledger value
Exit: 0 pass, 1 fail, 2 usage or I/O error.
"""
import ast, hashlib, json, os, random, re, shutil, subprocess, sys, tempfile, traceback

HERE = os.path.dirname(os.path.abspath(__file__))
PACK = os.path.dirname(HERE)
WHOLE = [f"K1b.{i}" for i in range(1, 7)]       # extraction batches that cover a whole source
AGG = "K1b.7"                                    # aggregate row of the subdivided source (D-K1b-2): never claimed
PARTS = [f"K1b.7{c}" for c in "abcde"]           # its executable parts, README §8.1
EXTRACT = WHOLE + [AGG]                          # one row per extraction source (the inventory batch column)
CHAIN = WHOLE + PARTS                            # executable extraction items in serial order
NESTED = ["PLAN"] + WHOLE + [AGG] + PARTS + ["K1b.8"]
BATCHES = NESTED[1:]
TOP = ["K0", "K1a", "K1b", "K1c", "K2", "K3", "K4", "K5", "K6", "K7", "K8", "K9"]
STATES = {"queued", "ready", "in-progress", "in-review", "changes-requested", "awaiting-decision",
          "awaiting-human-review", "accepted", "skipped", "subdivided"}
OPEN = {"in-progress", "in-review", "changes-requested", "awaiting-decision", "awaiting-human-review"}
FILE_STATES = OPEN | {"accepted", "subdivided"}
PARENT_FOLLOWS = {"in-review", "changes-requested", "awaiting-decision", "accepted"}
RETURN_VERDICTS = {"changes-requested", "blocker confirmed", "blocker rejected", "reopened"}
BLOCKER_TOKEN = "blocker requested"
BLOCKER_FIELDS = ["Batch", "Source", "Blocker", "Location", "Evidence", "Provision", "Completed", "Incomplete",
                  "Affects", "Recovery"]
LOCK_FILES = ["artifacts/K1/PROTOCOL.md", "artifacts/K1/records.schema.md", "artifacts/K1/check-records.py",
              "artifacts/K1/corpus-classification.json", "artifacts/K1/records/GBS-Pregnancy-Care-Plan.json"]
PILOT = ("GBS-Pregnancy-Care-Plan.docx.txt", "artifacts/K1/records/GBS-Pregnancy-Care-Plan.json")
OUTPUTS8 = ["artifacts/K1b.md", "artifacts/K1/missing-information.md"]
CASES = ["K-012", "K-013", "K-014"]
XD_COLS = ["ID", "From part", "Kind", "Source lines", "Anchor record", "Anchor condition", "Cited lines",
           "Expected target", "Relation", "Evidence", "Why not final", "Status", "Origin record", "Target record",
           "Rationale", "Gate"]
# fixed for the life of an obligation (README §8.1.4); 'Anchor record' is fixed once it is not '—'
XD_IDENTITY = ["From part", "Kind", "Source lines", "Anchor condition", "Cited lines", "Expected target", "Evidence"]
KIND_STATUS = {"relation": {"open", "recorded", "unsupported", "reading-dependent", "defect"},
               "forward-citation": {"open", "citation-verified", "defect"}}
XD_STATUS = set().union(*KIND_STATUS.values())
# repair 7 (D-K1b-3): canonical positive ASCII decimal suffix, 01-09 then 10 upward, one spelling per number,
# no ceiling; [0-9] (never \d) so non-ASCII digits are rejected; the part letter must match From part
XD_ID = re.compile(r"XD-7([a-e])-(?:0[1-9]|[1-9][0-9]+)")
# Canonical ASCII suffixes (D-K1b-4; K1a PROTOCOL r3 section 17): records R001-R999 then R1000 upward, groups and
# earlier-part change IDs 01-99 then 100 upward. [0-9] is ASCII only; nothing is normalized.
REC_NUM = r"(?:00[1-9]|0[1-9][0-9]|[1-9][0-9]{2,})"
GRP_NUM = r"(?:0[1-9]|[1-9][0-9]+)"
CHG_NUM = GRP_NUM


def id_key(digits):
    """Order of canonical suffixes: digit count, then digits. No int(), so no integer digit limit applies."""
    return (len(digits), digits)


def rec_key(rid, prefix=r"[A-Z0-9]+"):
    """id_key of a canonical record ID, or None (non-canonical IDs own no position in any block)."""
    m = re.fullmatch(rf"{prefix}-R({REC_NUM})", rid) if isinstance(rid, str) else None
    return id_key(m.group(1)) if m else None


def in_block(block, rid):
    k = rec_key(rid)
    return bool(block and k and block[0] <= k <= block[1])


def succ(digits):
    """The next canonical suffix of the same kind (fixture numbering): '009' -> '010', '999' -> '1000'."""
    d, i = list(digits), len(digits) - 1
    while i >= 0 and d[i] == "9":
        d[i], i = "0", i - 1
    if i < 0:
        return "1" + "".join(d)
    d[i] = chr(ord(d[i]) + 1)
    return "".join(d)
CHANGE_COLS = ["Change", "XD", "Record", "Field", "Added value"]
UPDATE_COLS = ["Change", "Record", "Relation", "Old target", "New target"]
DOC_SCHEMA, DOC_PROTOCOL = "k1-records/3", "PROTOCOL.md r3"     # document identity of the cumulative K1b.7 file
PART_COLS = ["Part", "Lines", "Record IDs", "Region SHA-256"]
K1B_CRITERIA = [
    "Records for every care-plan source; `check-records.py` passes on all of them (K-012).",
    "Every record has exactly one provenance class; interpretations are not labelled explicit; "
    "no executable translation, no inferred clinical rule (K-013).",
    "Missing-information catalogue present (K-014).",
    "A reviewer sample of 10 records per source (or all, if fewer) can be verified against the source.",
]
# planning files a synthetic fixture copies from the pack it runs in; every stateful file is generated
STATIC = ["K1b/README.md", "K1b/check-batches.py", "CASES.md", "DECISIONS.md", "prompts/K1b.md"] + LOCK_FILES


def review_path(i):
    return "reviews/K1b.md" if i == "K1b.8" else f"reviews/K1b/{i}.md"


def artifact_path(i):
    return "artifacts/K1b.md" if i == "K1b.8" else f"artifacts/K1b/{i}.md"


def expected_requires(i):
    if i == "PLAN":
        return ["K1a"]
    if i == "K1b.1":
        return ["PLAN", "K1a"]
    if i == "K1b.8":
        return list(EXTRACT)
    if i == AGG:
        return list(PARTS)
    if i == PARTS[0]:
        return [WHOLE[-1]]
    if i in PARTS:
        return [PARTS[PARTS.index(i) - 1]]
    return [f"K1b.{int(i.split('.')[1]) - 1}"]


def earlier(i):
    """The executable items that precede i in the serial chain (the aggregate follows the whole-source batches)."""
    if i in CHAIN:
        return CHAIN[:CHAIN.index(i)]
    return list(WHOLE) if i == AGG else list(CHAIN)


def source_batch(i):
    """The inventory batch whose source item i extracts (a part extracts the aggregate's source)."""
    return AGG if i in PARTS else i


def derive_parent(s8):
    return s8 if s8 in PARENT_FOLLOWS else "in-progress"


def sha_file(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def cells(line):
    return [c.strip() for c in line.strip().strip("|").split("|")]


def code(c):
    return c.strip().strip("`")


def tables(text):
    """{'## heading': [data rows]} for every table under a level-2 heading (header and separator skipped)."""
    out, head, header_seen = {}, None, False
    for line in text.splitlines():
        if line.startswith("## "):
            head, header_seen = line.strip(), False
            out.setdefault(head, [])
        elif line.startswith("|") and head:
            if re.match(r"^\|\s*-", line):
                continue
            if not header_seen:
                header_seen = True
                continue
            out[head].append(cells(line))
        else:
            header_seen = False
    return out


def fields(text):
    return {m.group(1): m.group(2).strip() for m in re.finditer(r"^- \*\*([^*:]+):\*\* (.+)$", text, re.M)}


def verdicts(path):
    """[(verdict, rest of line)] in file order."""
    if not os.path.exists(path):
        return []
    return [(m.group(1).strip(), m.group(2)) for m in
            re.finditer(r"\*\*Verdict — ([a-z -]+?)\*\*(.*)$", open(path, encoding="utf-8").read(), re.M)]


def read(*p):
    return open(os.path.join(*p), encoding="utf-8").read()


def table_named(text, name):
    """Data rows of the table under the first level-2 heading whose title contains name (numbering ignored)."""
    for head, rows in tables(text).items():
        if name in head:
            return rows
    return None


def span(text):
    """'382–550' or '382-550' -> (382, 550); None if malformed."""
    m = re.fullmatch(r"(\d+)\s*[–-]\s*(\d+)", code(text))
    return (int(m.group(1)), int(m.group(2))) if m else None


def id_block(text, prefix=r"[A-Z0-9]+"):
    """'HDP-R001–HDP-R229' -> ((3, '001'), (3, '229')): id_key of both canonical ends; None if malformed. prefix: the
    pattern BOTH ends must match (PLAN repair 9 F1); load() passes re.escape(<inventory prefix>), so an end with any
    other prefix gives None and no consumer can place it by its suffix. The default serves raw-cell callers only."""
    m = re.fullmatch(rf"(?:{prefix})-R({REC_NUM})\s*[–-]\s*(?:{prefix})-R({REC_NUM})", code(text))
    return (id_key(m.group(1)), id_key(m.group(2))) if m else None


def recpaths(inv):
    """batch -> records path; every K1b.7 part writes the aggregate's single cumulative records file."""
    rp = {r["batch"]: r["records"] for r in inv if r["cap"] == "extraction"}
    for p in PARTS:
        if AGG in rp:
            rp[p] = rp[AGG]
    return rp


def parts_ledger(text, prefix=r"[A-Z0-9]+"):
    """The '## K1b.7 parts' table: {part: {lines, block, digest, raw}} plus shape errors. prefix: as id_block."""
    rows, bad = table_named(text, "K1b.7 parts"), []
    out, order = {}, []
    for r in rows or []:
        if len(r) != len(PART_COLS):
            bad.append(f"parts: ledger row has {len(r)} cells: {r[:1]}")
            continue
        order.append(r[0])
        out[r[0]] = {"lines": span(r[1]), "block": id_block(r[2], prefix), "digest": code(r[3]), "raw": r}
    return out, order, bad


# ---------- loading: one view shared by every check ----------

def top_rows(text):
    rows = {}
    for line in text.splitlines():
        if line.startswith("|"):
            c = cells(line)
            if len(c) == 5 and c[0] in TOP:
                rows[c[0]] = {"requires": c[2], "state": c[3], "evidence": c[4]}
    return rows


def nested_rows(text):
    rows, order, bad = {}, [], []
    for r in tables(text).get("## Batches", []):
        if len(r) != 5:
            bad.append(f"tracker: batch row has {len(r)} cells: {r[:1]}")
            continue
        order.append(r[0])
        rows[r[0]] = {"requires": [x.strip() for x in r[2].split(",") if x.strip() not in ("", "—")],
                      "state": r[3], "evidence": r[4]}
    return rows, order, bad


def inventory(text):
    inv, bad = [], []
    for r in tables(text).get("## Source inventory", []):
        if len(r) == 8:
            inv.append(dict(zip(["file", "sha", "cls", "cap", "batch", "prefix", "records", "lines"],
                                [code(x) for x in r])))
        else:
            bad.append(f"inventory: row has {len(r)} cells: {r[:1]}")
    return inv, bad


def load(root):
    text = read(root, "K1b", "TRACKER.md")
    v = {"root": root, "corpus": os.path.join(os.path.dirname(root), "corpus")}
    v["lock"] = [(code(r[0]), code(r[1])) for r in tables(text).get("## Method lock", []) if len(r) >= 2]
    v["inv"], bad1 = inventory(text)
    v["rows"], v["order"], bad2 = nested_rows(text)
    v["shape"] = bad1 + bad2
    v["top"] = top_rows(read(root, "TRACKER.md"))
    v["st"] = {i: v["rows"].get(i, {}).get("state") for i in NESTED}
    v["st"].update({t: v["top"].get(t, {}).get("state", "?") for t in TOP})
    v["prompts"] = {}
    pdir = os.path.join(root, "K1b", "prompts")
    for f in sorted(os.listdir(pdir)) if os.path.isdir(pdir) else []:
        if f.endswith(".md"):
            t = read(pdir, f)
            v["prompts"][f[:-3]] = {"text": t, "f": fields(t)}
    v["recpath"] = recpaths(v["inv"])
    # PLAN repair 9 F1: both ends of every record block carry the inventory prefix of the subdivided source; with no
    # inventory row nothing parses ((?!) never matches), and parts_shape reports every block
    pre = next((r["prefix"] for r in v["inv"] if r["batch"] == AGG and r["prefix"]), None)
    v["parts"], v["parts_order"], bad3 = parts_ledger(text, re.escape(pre) if pre else "(?!)")
    v["shape"] += bad3
    v["art"] = {i: read(root, artifact_path(i)) for i in PARTS if os.path.exists(os.path.join(root, artifact_path(i)))}
    hp = v["recpath"].get(AGG)
    v["hdp"], v["hdp_error"] = None, None
    if hp and os.path.exists(os.path.join(root, hp)):
        try:
            v["hdp"] = json.load(open(os.path.join(root, hp), encoding="utf-8"))
        except ValueError as e:
            v["hdp_error"] = str(e)
    v["H"] = {}
    for i in NESTED:
        ev = v["rows"].get(i, {}).get("evidence", "")
        vs = verdicts(os.path.join(root, review_path(i)))
        words = [w for w, _ in vs]
        last_acc = max((k for k, w in enumerate(words) if w == "accepted"), default=None)
        art = os.path.join(root, artifact_path(i))
        blocker = None
        if i != "PLAN" and os.path.exists(art):
            a = read(art)
            if "\n## Blocker" in a:
                blocker = fields(a.split("\n## Blocker", 1)[1].split("\n## ", 1)[0])
        v["H"][i] = {
            "linked": review_path(i) in ev, "words": words, "last": words[-1] if words else None,
            # a documented reopening: an accepted verdict, then a later 'reopened' verdict that gives a Reason
            "reopen_ok": last_acc is not None and any(w == "reopened" and "Reason:" in rest
                                                      for w, rest in vs[last_acc + 1:]),
            "reopen_claimed": "reopened" in ev, "blocked": BLOCKER_TOKEN in ev, "blocker": blocker,
            "records": i in v["recpath"] and os.path.exists(os.path.join(root, v["recpath"][i])),
            "artifact": i != "PLAN" and os.path.exists(art)}
    v["outputs8"] = [os.path.exists(os.path.join(root, p)) for p in OUTPUTS8]
    return v


def acc_now(v, i):
    """Currently accepted: accepted row, linked review whose last verdict is accepted, not a blocker submission."""
    h = v["H"][i]
    return v["st"].get(i) == "accepted" and h["linked"] and h["last"] == "accepted" and not h["blocked"]


def reopened(v, i):
    """Previously accepted and reopened by documented independent review, not yet re-accepted."""
    h = v["H"][i]
    return v["st"].get(i) in OPEN and h["linked"] and h["reopen_ok"] and h["reopen_claimed"]


def completed_submission(v, i):
    s = v["st"].get(i)
    return s == "accepted" or (s == "in-review" and not v["H"][i]["blocked"])


# ---------- state invariants ----------

def invariants(v):
    E = []
    st, H = v["st"], v["H"]
    for i in NESTED:
        if st.get(i) not in STATES:
            E.append(f"state: {i} has unknown state {st.get(i)!r}")
        elif st[i] == "skipped":
            E.append(f"state: {i} is skipped; no K1b batch may be skipped")
    plan_acc, plan_repair = acc_now(v, "PLAN"), reopened(v, "PLAN")
    if not plan_acc and not plan_repair:
        # initial planning (README §6 rule 11): PLAN was never accepted, so nothing has started
        for i in BATCHES:
            if st.get(i) != "queued":
                E.append(f"state: {i} is {st.get(i)} but the subdivision planning is not accepted "
                         "(initial planning: every batch stays queued)")
    elif plan_repair:
        # documented reopening of an accepted PLAN: history is preserved, nothing new starts
        for i in BATCHES:
            if st.get(i) in ("ready", "in-progress"):
                E.append(f"plan-repair: {i} is {st.get(i)} while the accepted PLAN is reopened for repair "
                         "(no promotion, claim or batch repair until PLAN is re-accepted)")
        if st.get("K1b.8") in ("in-review", "accepted"):
            E.append(f"plan-repair: K1b.8 is {st.get('K1b.8')} while the accepted PLAN is reopened for repair")
    # the subdivided source (README §8.1): the aggregate is never claimed; its parts are the executable rows
    sa = st.get(AGG)
    started = [p for p in PARTS if st.get(p) not in (None, "queued")]
    if sa in ("ready", "in-progress", "in-review", "awaiting-decision", "awaiting-human-review"):
        E.append(f"aggregate: {AGG} is {sa}; the subdivided source is executed and reviewed only through its parts "
                 f"{PARTS[0]}-{PARTS[-1]} (D-K1b-2)")
    if started and sa not in ("subdivided", "accepted"):
        E.append(f"aggregate: part(s) {started} started while {AGG} is {sa} (the aggregate is subdivided first)")
    if plan_acc and sa == "changes-requested":
        E.append(f"aggregate: {AGG} is changes-requested under an accepted PLAN; after the D-K1b-2 amendment it is "
                 "subdivided or accepted, never repaired as one batch")
    if sa == "accepted" and not all(acc_now(v, p) for p in PARTS):
        E.append(f"aggregate: premature final acceptance: {AGG} accepted while "
                 f"{[p for p in PARTS if not acc_now(v, p)]} not currently accepted")
    if acc_now(v, PARTS[-1]) and sa != "accepted":
        E.append(f"aggregate: {PARTS[-1]} accepted while {AGG} is {sa}; the final source acceptance sets both in one "
                 "review (REVIEW §7)")
    if sa == "subdivided" and H[AGG]["linked"] and H[AGG]["last"] == "accepted":
        E.append(f"aggregate: {AGG} is subdivided but the last verdict in {review_path(AGG)} is accepted (stale final "
                 "acceptance: a reopened verdict must follow)")
    prog = [i for i in NESTED if st.get(i) == "in-progress"]
    if len(prog) > 1:
        E.append(f"state: more than one row in-progress: {prog}")
    for i in NESTED:
        if st.get(i) in ("ready", "in-progress") and st.get("K1a") != "accepted":
            E.append(f"state: {i} is {st.get(i)} while K1a is {st.get('K1a')} (method not accepted)")
    ready = [i for i in NESTED if st.get(i) == "ready"]
    if len(ready) > 1:
        E.append(f"state: more than one row ready: {ready}")
    for i in ready:
        if any(st.get(j) in ("changes-requested", "in-progress") for j in NESTED if j != i):
            E.append(f"state: {i} is ready while another row is in repair or in progress")
    # review evidence
    for i in NESTED:
        s, h = st.get(i), H[i]
        if s == "accepted" and not acc_now(v, i):
            why = ("a blocker submission is never accepted" if h["blocked"] else
                   "no review linked from its row" if not h["linked"] else
                   f"the last verdict in {review_path(i)} is {h['last']!r}")
            E.append(f"accept: {i} accepted without current independent acceptance ({why})")
        if s == "changes-requested" and not (h["linked"] and h["last"] in RETURN_VERDICTS):
            E.append(f"accept: {i} is changes-requested without a linked review whose last verdict returns it "
                     f"({', '.join(sorted(RETURN_VERDICTS))})")
        if h["reopen_claimed"] and s in OPEN and not h["reopen_ok"]:
            E.append(f"reopen: {i} is marked reopened but {review_path(i)} has no accepted verdict followed by a "
                     "'reopened' verdict with a Reason (a row that was never accepted cannot be reopened)")
        if h["blocked"] and s != "in-review":
            E.append(f"blocker: {i} carries '{BLOCKER_TOKEN}' but is {s}; only an in-review submission may")
    # serial chain (README §6 rule 2): no batch leaves queued past a batch that was never accepted
    for b in BATCHES:
        s = st.get(b)
        if s in (None, "queued"):
            continue
        for p in earlier(b):
            if not (acc_now(v, p) or reopened(v, p)):
                E.append(f"serial: {b} is {s} but earlier batch {p} ({st.get(p)}) has not been accepted")
        if s == "ready" and any(not acc_now(v, p) for p in earlier(b)):
            E.append(f"serial: {b} is ready while an earlier batch is not currently accepted")
        if b == "K1b.8" and s in ("ready", "in-progress", "in-review", "accepted") \
                and any(not acc_now(v, p) for p in EXTRACT + PARTS):
            E.append(f"consolidation: K1b.8 is {s} but not every extraction source is finally accepted "
                     f"({[p for p in EXTRACT + PARTS if not acc_now(v, p)]}; a provisional part acceptance never "
                     "unlocks K1b.8)")
        if s == "in-progress" and H[b]["words"] and any(st.get(p) == "changes-requested" for p in earlier(b)):
            E.append(f"repair-order: {b} is being repaired while an earlier batch waits for repair")
    # files
    if H[AGG]["records"] and not any(st.get(p) in FILE_STATES for p in PARTS):
        E.append(f"files: the cumulative records file {v['recpath'][AGG]} exists while no K1b.7 part has been claimed")
    for b in BATCHES:
        s, h = st.get(b), H[b]
        if b in WHOLE and h["records"] and s not in FILE_STATES:
            E.append(f"files: records file of {b} exists while {b} is {s} (no files before a claim)")
        if (b in EXTRACT or b in PARTS) and h["artifact"] and s not in FILE_STATES:
            E.append(f"files: {artifact_path(b)} exists while {b} is {s}")
        if completed_submission(v, b) and b != AGG:
            if b in CHAIN and not h["records"]:
                E.append(f"files: {b} is {s} as a completed submission but its records file is missing")
            if not h["artifact"]:
                E.append(f"files: {b} is {s} but {artifact_path(b)} is missing")
        if s == "in-review" and h["blocked"]:
            missing = [f for f in BLOCKER_FIELDS if not (h["blocker"] or {}).get(f)]
            if missing:
                E.append(f"blocker: {b} blocker submission lacks a '## Blocker' section in {artifact_path(b)} "
                         f"with fields {missing}")
            else:
                src = next((r["file"] for r in v["inv"] if r["batch"] == source_batch(b)), None)
                if h["blocker"]["Batch"] != b or (src and code(h["blocker"]["Source"]) != src):
                    E.append(f"blocker: {b} blocker section names {h['blocker']['Batch']} / "
                             f"{h['blocker']['Source']}, expected {b} / {src}")
    s8 = st.get("K1b.8")
    if any(v["outputs8"]) and s8 not in FILE_STATES:
        E.append(f"consolidation: K1b.8 outputs exist while K1b.8 is {s8}")
    if completed_submission(v, "K1b.8") and not all(v["outputs8"]):
        E.append(f"consolidation: K1b.8 is {s8} but {[p for p, x in zip(OUTPUTS8, v['outputs8']) if not x]} "
                 "is missing")
    if st.get("K1b") != derive_parent(s8):
        E.append(f"parent: K1b is {st.get('K1b')}, expected {derive_parent(s8)} from K1b.8 {s8} (README §5)")
    if st.get("K1c", "queued") != "queued" and not (st.get("K1b") == "accepted" and acc_now(v, "K1b.8") and plan_acc):
        E.append(f"k1c: K1c is {st.get('K1c')} while parent K1b is {st.get('K1b')} and PLAN is "
                 f"{'accepted' if plan_acc else 'not currently accepted'}")
    return E


# ---------- dispatch: exactly one next action (README §6 rule 1) ----------

def next_action(v):
    st, H = v["st"], v["H"]
    for t in ("K0", "K1a"):
        s = st.get(t)
        if s != "accepted":
            return {"changes-requested": f"repair {t} (top-level, priority)",
                    "in-progress": f"continue {t} (active claim)", "in-review": f"review {t} (top-level)",
                    "awaiting-decision": f"wait: owner decision on {t}"}.get(s, f"wait: {t} is {s}")
    for i in NESTED:
        if st.get(i) == "in-progress":
            return f"continue {i} (active claim)"
    for i in NESTED:
        s = st.get(i)
        if s == "accepted" or (i == AGG and s == "subdivided"):
            continue
        if i == AGG and s == "queued":
            return f"promote {PARTS[0]} (opening the subdivided {AGG})"
        if s == "changes-requested":
            return f"repair {i}"
        if s == "in-review":
            return f"review {i}" + (" (blocker confirmation)" if H[i]["blocked"] else "")
        if s in ("awaiting-decision", "awaiting-human-review"):
            return f"wait: {s.replace('awaiting-', '')} for {i}"
        if s == "ready":
            return f"claim {i}"
        return f"promote {i}" if s == "queued" else f"wait: {i} is {s}"
    if st.get("K1c") == "queued":
        return "promote K1c (top-level, by the parent reviewer)"
    return "K1b complete: continue with K1c at top level"


def claimable(v):
    a = next_action(v)
    return [i for i in NESTED if a in (f"claim {i}", f"repair {i}")]


# ---------- structural checks of the planning content ----------

def structural(v):
    E = list(v["shape"])
    root, corpus = v["root"], v["corpus"]
    if [p for p, _ in v["lock"]] != LOCK_FILES:
        E.append(f"lock: method-lock files {[p for p, _ in v['lock']]} != {LOCK_FILES}")
    for p, h in v["lock"]:
        fp = os.path.join(root, p)
        if not os.path.exists(fp):
            E.append(f"lock: {p} missing")
        elif sha_file(fp) != h and v["st"].get("K1a") == "accepted":
            E.append(f"lock: {p} changed (sha {sha_file(fp)[:12]}… != pinned {h[:12]}…) while K1a is accepted; "
                     "only a K1a re-acceptance review updates the lock (README §7)")
    man = {f["file"]: f["sha256"] for f in json.load(open(os.path.join(corpus, "manifest.json")))["files"]}
    cls = {f["file"]: f["class"] for f in
           json.load(open(os.path.join(root, "artifacts/K1/corpus-classification.json")))["files"]}
    files = [r["file"] for r in v["inv"]]
    for f in sorted(set(man) - set(files)):
        E.append(f"inventory: manifest file {f} missing")
    for f in sorted(set(files) - set(man)):
        E.append(f"inventory: {f} not in the manifest")
    for f in sorted({f for f in files if files.count(f) > 1}):
        E.append(f"inventory: {f} listed more than once")
    batch_src, prefixes, recpaths = {}, [], []
    for r in v["inv"]:
        f = r["file"]
        if f not in man:
            continue
        if r["sha"] != man[f]:
            E.append(f"inventory: {f} hash differs from the manifest")
        fp = os.path.join(corpus, f)
        if not os.path.exists(fp) or sha_file(fp) != man[f]:
            E.append(f"inventory: source file {f} is missing or its content hash differs from the manifest")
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
            elif json.load(open(os.path.join(root, PILOT[1]))).get("idPrefix") != r["prefix"]:
                E.append(f"inventory: pilot prefix {r['prefix']} differs from the records idPrefix")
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
    known = {os.path.basename(p) for p in recpaths}
    for f in sorted(os.listdir(os.path.join(root, "artifacts/K1/records"))):
        if f.endswith(".json") and f not in known:
            E.append(f"records: unexpected file artifacts/K1/records/{f}")
    if v["order"] != NESTED:
        E.append(f"tracker: batch rows {v['order']} != {NESTED}")
    for i in NESTED:
        if i in v["rows"] and v["rows"][i]["requires"] != expected_requires(i):
            E.append(f"tracker: {i} requires {v['rows'][i]['requires']} != {expected_requires(i)} (no bypass)")
    if sorted(v["prompts"]) != sorted(BATCHES):
        E.append(f"prompts: {sorted(v['prompts'])} != {BATCHES}")
    for b in BATCHES:
        p = v["prompts"].get(b)
        if not p:
            continue
        f = p["f"]
        if f.get("Batch") != b:
            E.append(f"prompts/{b}: Batch field {f.get('Batch')!r}")
        if f.get("Requires") != ", ".join(expected_requires(b)):
            E.append(f"prompts/{b}: Requires {f.get('Requires')!r} != {expected_requires(b)}")
        proto = ("PROTOCOL.md r3", "k1-records/3") if b in PARTS or b == AGG else ("PROTOCOL.md r2", "k1-records/2")
        if proto[0] not in f.get("Method", "") or proto[1] not in f.get("Method", ""):
            E.append(f"prompts/{b}: Method must name {proto[0]} and {proto[1]}")
        if f.get("Review") != f"`{review_path(b)}`":
            E.append(f"prompts/{b}: Review must be `{review_path(b)}`")
        if b == "K1b.8":
            if f.get("Artifact") != "`artifacts/K1b.md`, `artifacts/K1/missing-information.md`":
                E.append("prompts/K1b.8: Artifact must be artifacts/K1b.md and artifacts/K1/missing-information.md")
            if not all(c in f.get("Cases (primary, via parent K1b)", "") for c in CASES):
                E.append("prompts/K1b.8: must account for K-012, K-013 and K-014")
            continue
        src = batch_src.get(source_batch(b), [{}])[0]
        want = [("Source", f"`{src.get('file')}`"), ("SHA-256", f"`{src.get('sha')}`"),
                ("Prefix", f"`{src.get('prefix')}`"), ("Records", f"`{src.get('records')}`"),
                ("Artifact", f"`artifacts/K1b/{b}.md`"), ("Contributes to", ", ".join(CASES))]
        if b in PARTS and b in v["parts"]:
            want += [("Lines", v["parts"][b]["raw"][1]), ("Record IDs", v["parts"][b]["raw"][2])]
        for key, val in want:
            if f.get(key) != val:
                E.append(f"prompts/{b}: {key} {f.get(key)!r} != {val!r}")
    rt = tables(read(root, "K1b", "README.md")).get("## 3. Batches and sources", [])
    inv_by_batch = {r["batch"]: r for r in v["inv"]}
    ids = [re.sub(r"\[([^\]]+)\].*", r"\1", r[0]) for r in rt]
    for r, bid in zip(rt, ids):
        sb = source_batch(bid)
        if (bid in EXTRACT or bid in PARTS) and (code(r[1]) != inv_by_batch.get(sb, {}).get("file")
                                                 or code(r[2]) != inv_by_batch.get(sb, {}).get("prefix")):
            E.append(f"README: batch table row {bid} disagrees with the inventory")
    if [i for i in ids if i in BATCHES] != BATCHES:
        E.append(f"README: batch table must list {', '.join(BATCHES)} in tracker order")
    k1b = v["top"].get("K1b", {})
    if k1b.get("requires") != "K1a" or "K1b/TRACKER.md" not in k1b.get("evidence", ""):
        E.append("top tracker: K1b must require K1a and link K1b/TRACKER.md")
    if v["top"].get("K1c", {}).get("requires") != "K1b":
        E.append("top tracker: K1c must require K1b")
    text = read(root, "prompts", "K1b.md")
    if "**Requires:** K1a." not in text or "../K1b/README.md" not in text or "K-012, K-013, K-014" not in text:
        E.append("prompts/K1b.md: must keep Requires K1a, cases K-012-K-014 and link the batch pack")
    for c in K1B_CRITERIA:
        if c not in text:
            E.append(f"prompts/K1b.md: original acceptance criterion missing: {c[:50]}…")
    owners = {c[0]: c[3] for c in (cells(l) for l in read(root, "CASES.md").splitlines()
                                   if l.startswith("| K-")) if len(c) > 3}
    for c in CASES:
        if owners.get(c) != "K1b":
            E.append(f"CASES: {c} primary owner is {owners.get(c)!r}, must stay K1b")
    if not re.search(r"^\| D-K1b-1 \|.*\| approved", read(root, "DECISIONS.md"), re.M):
        E.append("DECISIONS: D-K1b-1 (owner authorization) missing or not approved")
    if not re.search(r"^\| D-K1b-2 \|.*\| approved", read(root, "DECISIONS.md"), re.M):
        E.append("DECISIONS: D-K1b-2 (owner approval of the K1b.7 subdivision) missing or not approved")
    return E + parts_checks(v)


# ---------- the subdivided source: ledger, cumulative records file, cross-part ledger (README §8.1) ----------

def locked_patterns():
    """(all patterns, analyst-assigned patterns) as literals in the pinned accepted checker, read without running it."""
    tree = ast.parse(read(PACK, "artifacts", "K1", "check-records.py"))
    got = {}
    for node in tree.body:
        if isinstance(node, ast.Assign) and len(node.targets) == 1 and getattr(node.targets[0], "id", None) in \
                ("PATTERNS", "ANALYST_PATTERNS"):
            got[node.targets[0].id] = ast.literal_eval(node.value)
    return got["PATTERNS"], got["ANALYST_PATTERNS"]


def canon(obj):
    return hashlib.sha256(json.dumps(obj, sort_keys=True, ensure_ascii=False, separators=(",", ":"))
                          .encode("utf-8")).hexdigest()


def region(d, rng):
    """The part of the cumulative records file that belongs to the line range rng: coverage segments and records
    that start in it, and groups with a member record in it (in file order)."""
    a, b = rng
    inr = lambda ls: isinstance(ls, list) and ls and a <= ls[0] <= b
    reqs = [r for r in d.get("requirements", []) if inr(r.get("source", {}).get("lines"))]
    gids = {r.get("group") for r in reqs}
    return {"coverage": [c for c in d.get("coverage", []) if inr(c.get("lines"))],
            "groups": [g for g in d.get("groups", []) if g.get("id") in gids], "requirements": reqs}


def ledger_rows(text, name, cols):
    rows = table_named(text, name)
    if rows is None:
        return None, [f"section '{name}' missing"]
    good, bad = [], []
    for r in rows:
        if len(r) != len(cols):
            bad.append(f"'{name}' row has {len(r)} cells, expected {len(cols)}: {r[:1]}")
        else:
            good.append(dict(zip(cols, [code(x) for x in r])))
    return good, bad


def parts_shape(v):
    """The parts ledger: partition, banners, record blocks and digest presence by state."""
    E, L, st = [], v["parts"], v["st"]
    if v["parts_order"] != PARTS:
        return [f"parts: ledger rows {v['parts_order']} != {PARTS}"]
    src = next((r for r in v["inv"] if r["batch"] == AGG), {})
    n = int(src.get("lines") or 0)
    expect = 1
    for p in PARTS:
        rng = L[p]["lines"]
        if not rng or rng[0] > rng[1]:
            return E + [f"parts: {p} line range {L[p]['raw'][1]!r} is malformed"]
        if rng[0] != expect:
            E.append(f"parts: {p} starts at line {rng[0]}, expected {expect} (a boundary line is missing or overlaps)")
        expect = rng[1] + 1
    if expect - 1 != n:
        E.append(f"parts: the last part ends at line {expect - 1}, the source has {n} lines")
    fp = os.path.join(v["corpus"], src.get("file", ""))
    if src and os.path.exists(fp):
        lines = open(fp, encoding="utf-8").read().split("\n")
        for p in PARTS[1:]:
            a = L[p]["lines"][0]
            if not (1 < a < len(lines) and re.fullmatch(r"=+", lines[a - 1].strip())
                    and lines[a].startswith("SECTION ") and not lines[a - 2].strip()):
                E.append(f"parts: {p} does not start at the opening rule of a top-level section banner (line {a})")
    prev = (0, "")
    for p in PARTS:
        b = L[p]["block"]
        if not b:
            E.append(f"parts: {p} record block {L[p]['raw'][2]!r} is malformed or does not use the inventory prefix "
                     f"{src.get('prefix')} at both ends ('<prefix>-R<n>–<prefix>-R<n>', canonical ASCII numbers)")
        elif b[0] > b[1] or b[0] <= prev:
            E.append(f"parts: {p} record block {L[p]['raw'][2]!r} does not follow the previous block (reversed, "
                     "overlapping or out of order)")
        else:
            prev = b[1]
    for p in PARTS:
        s, dg = st.get(p), L[p]["digest"]
        if (s == "accepted" or (s == "in-review" and not v["H"][p]["blocked"])) and not re.fullmatch(r"[0-9a-f]{64}", dg):
            E.append(f"parts: {p} is {s} but its ledger row has no region SHA-256")
        if s in ("queued", "ready") and dg not in ("—", ""):
            E.append(f"parts: {p} is {s} but its ledger row already has a region SHA-256")
    return E


def parts_checks(v):
    E = parts_shape(v)
    return E if E else hdp_checks(v)


def locked_endpoint_rules():
    """(participation relations, origin-only relations): the keys of the pinned accepted checker's `part` and
    `src_of` dicts, read without running it. A participation relation derives its pattern on both endpoints, an
    origin-only one on its origin; every other relation derives no pattern (PROTOCOL.md §7.17)."""
    got = {}
    for node in ast.walk(ast.parse(read(PACK, "artifacts", "K1", "check-records.py"))):
        if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.value, ast.Dict) and \
                getattr(node.targets[0], "id", None) in ("part", "src_of"):
            got[node.targets[0].id] = {ast.literal_eval(k) for k in node.value.keys}
    return got["part"], got["src_of"]


ALL_PATTERNS, ANALYST = locked_patterns()
DERIVED_PATTERNS = ALL_PATTERNS - ANALYST
PARTICIPATION, ORIGIN_ONLY = locked_endpoint_rules()


def doc_header(d):
    """The document identity members of a records file (README §8.1.3, F4)."""
    return {k: d.get(k) for k in ("schema", "protocol", "idPrefix", "source")}


def pinned_identity(v):
    """The document identity the cumulative K1b.7 file must carry, from the method lock (r3) and the inventory."""
    src = next((r for r in v["inv"] if r["batch"] == AGG), {})
    return {"schema": DOC_SCHEMA, "protocol": DOC_PROTOCOL, "idPrefix": src.get("prefix"),
            "source": {"file": src.get("file"), "sha256": src.get("sha")}}


def acceptance_view(d, rng, strip=(), reverse=()):
    """The acceptance view of a part (README §8.1.3): the document identity plus the part's region, with each
    authorized earlier-part addition in strip [(record, field, value)] removed once and each pending later-reference
    update in reverse [(record, type, new target, old target)] put back to its old target. Returns (view, problems).
    Nothing else is normalized: notes and every other member stay as they are."""
    reg, probs = json.loads(json.dumps(region(d, rng))), []
    by_id = {r.get("id"): r for r in reg["requirements"]}
    for rid, field, val in strip:
        lst = (by_id.get(rid) or {}).get(field)
        if isinstance(lst, list) and val in lst:
            lst.remove(val)
        else:
            probs.append(f"declared change on {rid}.{field} {json.dumps(val, ensure_ascii=False)} is not present")
    for rid, typ, new, old in reverse:
        rels = (by_id.get(rid) or {}).get("relations", [])
        hit = [x for x in rels if isinstance(x, dict) and x.get("type") == typ and x.get("target") == new]
        if len(hit) == 1:
            hit[0]["target"] = old
        else:
            probs.append(f"declared reference update on {rid} {typ} {new} is not present exactly once")
    return {"identity": doc_header(d), "region": reg}, probs


def acceptance_digest(d, rng, strip=(), reverse=()):
    view, probs = acceptance_view(d, rng, strip, reverse)
    return canon(view), probs


def raw_digest(d, rng):
    """Diagnostic only: identity plus the unmodified region. Never the value recorded in the ledger."""
    return canon({"identity": doc_header(d), "region": region(d, rng)})


def pinned_run_doc(root, d, corpus, name="hypertensive-disorders-pregnancy-care-pathway.json"):
    """Run the unchanged accepted checker on a document (written to a temporary file); returns its E- lines."""
    tmp = tempfile.mkdtemp()
    try:
        path = os.path.join(tmp, name)
        json.dump(d, open(path, "w", encoding="utf-8"), ensure_ascii=False)
        r = subprocess.run([sys.executable, "-I", os.path.join(root, "artifacts", "K1", "check-records.py"),
                            "--corpus", corpus, path], capture_output=True, text=True)
        if "Traceback" in r.stderr:
            return [f"E-CRASH accepted checker crashed: {r.stderr.strip().splitlines()[-1]}"]
        return [l for l in r.stdout.splitlines() if l.startswith("E-")]
    finally:
        shutil.rmtree(tmp)


def classify(diags, d, extent_end, n, forward_open):
    """Classify the accepted checker's diagnostics for the cumulative file (README §8.1.5). With the extent short
    of the last line, permitted are exactly one E-COVER 'coverage ends at EXTENT, file has N lines' and an
    E-EXCLUDED for a condition that an open forward-citation row names exactly (record, condition, lines), whose
    cited lines lie wholly beyond the extent. With the extent at the last line nothing is permitted."""
    reqs = d.get("requirements", [])
    E, cover = [], False
    for l in diags:
        if extent_end < n and not cover and l.startswith("E-COVER") and \
                l.endswith(f": coverage ends at {extent_end}, file has {n} lines"):
            cover = True
            continue
        m = re.search(r"requirements\[(\d+)\]\.conditions\[(\d+)\]\.source\.lines: \[(\d+), (\d+)\] includes a line "
                      r"outside analyzed coverage$", l)
        if extent_end < n and l.startswith("E-EXCLUDED") and m:
            i, k, a, b = (int(x) for x in m.groups())
            r = reqs[i] if i < len(reqs) else {}
            cs = r.get("conditions", []) if isinstance(r, dict) else []
            cid = cs[k].get("id") if k < len(cs) and isinstance(cs[k], dict) else None
            if a > extent_end and (r.get("id"), cid, (a, b)) in forward_open:
                continue
        E.append(f"records: accepted checker: {l}")
    if extent_end < n and not cover:
        E.append(f"records: coverage does not end exactly at line {extent_end}, the end of the extracted extent "
                 f"(expected the single E-COVER 'coverage ends at {extent_end}, file has {n} lines')")
    return E


def hdp_context(v, submitting=None):
    """Shared validation of the subdivided source (README §8.1.3-§8.1.5): document identity, extent, regions and
    acceptance digests, cross-part ledger, declared changes, forward citations and the classified accepted-checker
    run. Used by the ordinary check, --partial and --digest, so all three agree. submitting: a part validated as a
    complete submission although its row is not yet in review (the executor's pre-submission run)."""
    E, L, st, d = [], v["parts"], v["st"], v["hdp"]
    ctx = {"strip": {p: [] for p in PARTS}, "reverse": {p: [] for p in PARTS}, "extent": 0, "diags": None}
    if v["hdp_error"]:
        return [f"hdp: the cumulative records file is not valid JSON: {v['hdp_error']}"], ctx
    rng = {p: L[p]["lines"] for p in PARTS}
    part_of = lambda x: next((p for p in PARTS if isinstance(x, int) and rng[p][0] <= x <= rng[p][1]), None)
    content = lambda p: p == submitting or st.get(p) not in (None, "queued", "ready")
    complete = lambda p: p == submitting or st.get(p) == "accepted" or (st.get(p) == "in-review"
                                                                        and not v["H"][p]["blocked"])
    under_repair = [p for p in PARTS if content(p) and not complete(p)
                    and any(content(q) for q in PARTS[PARTS.index(p) + 1:])]
    ctx["extent"] = extent = max((rng[p][1] for p in PARTS if content(p)), default=0)
    src = next((r for r in v["inv"] if r["batch"] == AGG), {})
    n = int(src.get("lines") or 0)
    pidx = PARTS.index
    # ---- part artifacts: ledgers, declared changes, later-reference updates
    ledgers, changes, updates = {}, [], []
    for p in PARTS:
        if p not in v["art"]:
            continue
        rows, bad = ledger_rows(v["art"][p], "Cross-part dependencies", XD_COLS)
        E += [f"xd: {artifact_path(p)}: {b}" for b in bad]
        if rows is not None:
            ids = [r["ID"] for r in rows]
            for x in sorted({i for i in ids if ids.count(i) > 1}):
                E.append(f"xd: {artifact_path(p)}: dependency ID {x} appears {ids.count(x)} times (IDs are unique)")
            ledgers[p] = rows
        for name, cols, sink in (("Earlier-part changes", CHANGE_COLS, changes),
                                 ("Later-reference updates", UPDATE_COLS, updates)):
            crows, cbad = ledger_rows(v["art"][p], name, cols)
            E += [f"changes: {artifact_path(p)}: {b}" for b in cbad if "missing" not in b]
            for c in crows or []:
                if name == "Later-reference updates":
                    sink.append((p, c, None))
                    continue
                try:
                    sink.append((p, c, json.loads(c["Added value"])))
                except ValueError:
                    E.append(f"changes: {artifact_path(p)} {c['Change']}: added value is not JSON")
    order = [p for p in PARTS if p in ledgers]
    # identity of an obligation never changes once it appears (README §8.1.4 carry-forward)
    first, anchor, current = {}, {}, {}
    for p in order:
        for r in ledgers[p]:
            f = first.setdefault(r["ID"], (p, r))
            for col in XD_IDENTITY:
                if r[col] != f[1][col]:
                    E.append(f"xd: {r['ID']} changes its identity field '{col}' from {f[1][col]!r} ({artifact_path(f[0])}) "
                             f"to {r[col]!r} ({artifact_path(p)}); an ID is never reused for another obligation")
            a = r["Anchor record"]
            if a not in ("", "—"):
                prev = anchor.setdefault(r["ID"], (p, a))
                if prev[1] != a:
                    E.append(f"xd: {r['ID']} changes its anchor record from {prev[1]} to {a} in {artifact_path(p)}")
            elif r["ID"] in anchor:
                E.append(f"xd: {r['ID']} drops its anchor record {anchor[r['ID']][1]} in {artifact_path(p)}")
            current[r["ID"]] = (p, r)
    pending_carry = {}
    for x, y in zip(order, order[1:]):
        gone = sorted({r["ID"] for r in ledgers[x]} - {r["ID"] for r in ledgers[y]})
        if not gone:
            continue
        if x in under_repair or not complete(y):
            pending_carry[y] = gone
        else:
            E.append(f"xd: {gone} in {artifact_path(x)} are missing from {artifact_path(y)} (every row is carried "
                     f"forward; after an earlier repair adds rows, {y} is reopened and revalidated)")
    if d is None:
        return E, ctx
    # ---- document identity (F4)
    want = pinned_identity(v)
    have = doc_header(d)
    for k in want:
        if have.get(k) != want[k]:
            E.append(f"identity: {k} is {have.get(k)!r}, expected {want[k]!r} (README §8.1.3: k1-records/3, "
                     "PROTOCOL.md r3, prefix HDP and the pinned source)")
    pre = want["idPrefix"]
    reqs = [r for r in d.get("requirements", []) if isinstance(r, dict)]
    for r in reqs:
        if not re.fullmatch(rf"{re.escape(str(pre))}-R{REC_NUM}", str(r.get("id"))):
            E.append(f"identity: record id {r.get('id')!r} does not use the pinned prefix {pre} with a canonical "
                     "record number (R001-R999, then R1000 upward)")
        s = r.get("source") if isinstance(r.get("source"), dict) else {}
        if s.get("file") != want["source"]["file"] or s.get("sha256") != want["source"]["sha256"]:
            E.append(f"identity: record {r.get('id')} cites {s.get('file')!r} / {str(s.get('sha256'))[:12]}…, not the "
                     "pinned source")
    for g in d.get("groups", []):
        if not re.fullmatch(rf"{re.escape(str(pre))}-G{GRP_NUM}", str(g.get("id") if isinstance(g, dict) else g)):
            E.append(f"identity: group id {g.get('id') if isinstance(g, dict) else g!r} does not use the pinned prefix "
                     "with a canonical group number (G01-G99, then G100 upward)")
    # ---- records, coverage, groups against the extent
    rec_part, by_id, seen = {}, {}, {}
    for r in reqs:
        ls = (r.get("source") or {}).get("lines") or [None]
        p, q = part_of(ls[0]), part_of(ls[-1])
        rid = r.get("id")
        by_id[rid], rec_part[rid] = r, p
        if p is None or p != q:
            E.append(f"hdp: {rid} citation {ls} crosses a part boundary or lies outside the source")
            continue
        if not content(p):
            E.append(f"hdp: {rid} cites lines of {p}, which is {st.get(p)} (no records beyond the extracted extent)")
        if rec_key(rid) and not in_block(L[p]["block"], rid):
            E.append(f"hdp: {rid} lies in {p} but outside its record block {L[p]['raw'][2]}")
        key = (tuple(ls), (r.get("source") or {}).get("excerpt"), r.get("statement"))
        if key in seen:
            E.append(f"hdp: {rid} duplicates {seen[key]} (same citation, excerpt and statement: duplicate source "
                     "occurrence)")
        seen.setdefault(key, rid)
    analyzed = set()
    for c in d.get("coverage", []):
        ls = c.get("lines") or [None, None]
        p = part_of(ls[0])
        if p is None or p != part_of(ls[-1]):
            E.append(f"hdp: coverage segment {ls} crosses a part boundary")
        elif not content(p):
            E.append(f"hdp: coverage segment {ls} lies in {p}, which is {st.get(p)} (coverage beyond the extracted "
                     "extent)")
        if c.get("disposition") == "analyzed" and all(isinstance(x, int) for x in ls[:2]):
            analyzed |= set(range(ls[0], ls[1] + 1))
    for g in d.get("groups", []):
        ps = sorted({rec_part.get(r.get("id")) for r in reqs if r.get("group") == g.get("id")} - {None})
        if len(ps) > 1:
            E.append(f"hdp: group {g.get('id')} has members in {ps} (a group never spans parts)")
    edges = [(r.get("id"), x.get("type"), x.get("target")) for r in reqs for x in r.get("relations", [])
             if isinstance(x, dict)]
    edge_count = {e: edges.count(e) for e in edges}
    # ---- later-reference updates declared by an earlier-part repair (README §8.1.7)
    crosswalk = {}
    for p, u, _ in updates:
        rid, typ, old, new = u["Record"], u["Relation"], u["Old target"], u["New target"]
        rp = rec_part.get(rid)
        blk = L[p]["block"]
        why = ("the record is not in a later part" if rp is None or pidx(rp) <= pidx(p) else
               "the old target is still present (only a retired ID is updated)" if old in by_id else
               # PLAN repair 9 audit A1: a retired ID is a record ID, so it carries the inventory prefix
               f"the old target {old!r} does not use the inventory prefix {src.get('prefix')}"
               if not rec_key(old, re.escape(str(src.get("prefix")))) else
               f"the old target is not an ID of {p}'s block" if not in_block(blk, old) else
               f"the new target is not a record of {p}" if rec_part.get(new) != p else
               f"{rid} does not carry exactly one {typ} relation to {new}" if edge_count.get((rid, typ, new)) != 1 else
               f"{rid} still points at the retired {old}" if (rid, typ, old) in edge_count else
               f"{old} is updated twice" if old in crosswalk and crosswalk[old] != new else None)
        if why:
            E.append(f"updates: {artifact_path(p)} {u['Change']}: {why}")
            continue
        crosswalk[old] = new
        ctx["reverse"][rp].append((rid, typ, new, old))
    cw = lambda x: crosswalk.get(x, x)
    # ---- the cross-part ledger (F2, F5)
    recorded = {}
    for xid, (p, row) in current.items():
        kind, status = row["Kind"], row["Status"]
        m = XD_ID.fullmatch(xid)
        if not m or row["From part"] != "K1b.7" + m.group(1):
            E.append(f"xd: {xid} has a malformed id or originating part {row['From part']!r}")
        if kind not in KIND_STATUS:
            E.append(f"xd: {xid} kind {kind!r} not in {sorted(KIND_STATUS)}")
            continue
        if status not in KIND_STATUS[kind]:
            E.append(f"xd: {xid} status {status!r} is not a disposition of a {kind} obligation "
                     f"({sorted(KIND_STATUS[kind])})")
            continue
        if status != "open" and row["Rationale"] in ("", "—"):
            E.append(f"xd: {xid} is {status} without a rationale (the resolution is recorded explicitly)")
        if status == "recorded":
            o, t = cw(row["Origin record"]), cw(row["Target record"])
            trip = (o, row["Relation"], t)
            if o not in by_id or t not in by_id:
                E.append(f"xd: {xid} is recorded but {o if o not in by_id else t} is not a record in the file")
            elif rec_part.get(o) == rec_part.get(t):
                E.append(f"xd: {xid} is recorded as cross-part but {o} and {t} are both in {rec_part.get(o)}")
            elif trip not in edge_count:
                E.append(f"xd: {xid} is recorded but {o} has no {row['Relation']} relation to {t} (missing, wrong "
                         "origin, target or type, or reversed)")
            recorded.setdefault(trip, []).append(xid)
    for trip, ids in sorted(recorded.items()):
        if len(ids) > 1:
            E.append(f"xd: {ids} record the same relation {' '.join(trip)} (exactly one row per cross-part relation)")
    for e in sorted(edge_count):
        a, b = rec_part.get(e[0]), rec_part.get(e[2])
        if a and b and a != b and e not in recorded:
            E.append(f"xd: cross-part relation {' '.join(e)} ({a} -> {b}) has no recorded row in the cross-part "
                     "ledger (omitted cross-section dependency)")
    # ---- declared earlier-part additions (F3)
    seen_c, seen_v, pat_decl = set(), set(), []
    rel_decl = {}
    for p, c, val in changes:
        cid, rid, field = c["Change"], c["Record"], c["Field"]
        tp, row = rec_part.get(rid), current.get(c["XD"], (None, {}))[1]
        o, typ, t = cw(row.get("Origin record")), row.get("Relation"), cw(row.get("Target record"))
        other = t if rid == o else o
        vkey = (rid, field, canon(val))
        why = (f"change id is not C-7{p[-1]}- with a canonical number of its declaring part (01-99, then 100 upward)"
               if not re.fullmatch(rf"C-7{p[-1]}-{CHG_NUM}", cid)
               else "duplicate change id" if cid in seen_c
               else "the same addition is declared twice" if vkey in seen_v
               else f"field {field!r} (only relations or patterns may be added to an earlier part; anything else "
                    "reopens it)" if field not in ("relations", "patterns")
               else f"{rid} is not a record of an earlier part" if tp is None or pidx(tp) >= pidx(p)
               else f"{c['XD']} is not a recorded relation obligation" if row.get("Kind") != "relation"
                    or row.get("Status") != "recorded"
               else f"{rid} is not an endpoint of {c['XD']}'s {o} {typ} {t}" if rid not in (o, t)
               else f"{c['XD']} records {o} {typ} {t}: its relation does not belong on {rid} (a relation is written "
                    "only on its origin)" if field == "relations" and rid != o
               else f"{p} is not the part of {c['XD']}'s other endpoint {other} and may not complete it"
                    if rec_part.get(other) != p
               else f"{rid} is the target of {c['XD']}'s {typ}, which derives no pattern on its target (only "
                    f"{', '.join(sorted(PARTICIPATION))} derive their pattern on both endpoints)"
                    if rid != o and typ not in PARTICIPATION else None)
        if why is None and field == "relations":
            ok = isinstance(val, dict) and set(val) <= {"type", "target", "note"} and \
                val.get("type") == row["Relation"] and val.get("target") == cw(row["Target record"]) and \
                isinstance(val.get("note", ""), str)
            why = None if ok else f"the added relation {json.dumps(val)} is not {c['XD']}'s {row['Relation']} " \
                                  f"{cw(row['Target record'])}"
            if ok and (by_id.get(rid, {}).get("relations") or []).count(val) != 1:
                why = "the declared relation is not present exactly once on the record (no absent addition)"
        if why is None and field == "patterns":
            if val not in DERIVED_PATTERNS:
                why = f"{json.dumps(val)} is not a derived pattern (analyst-assigned or unknown patterns are never " \
                      "added through a relation)"
            elif (by_id.get(rid, {}).get("patterns") or []).count(val) != 1:
                why = "the declared pattern is not present exactly once on the record (no absent addition)"
        seen_c.add(cid)
        seen_v.add(vkey)
        if why:
            E.append(f"changes: {artifact_path(p)} {cid}: {why}")
            continue
        if field == "relations":
            rel_decl.setdefault(rid, []).append((c["XD"], val))
            ctx["strip"][tp].append((rid, field, val))
        else:
            pat_decl.append((p, cid, rid, val, c["XD"], tp, (o, typ, t)))
    diags = None

    def run_pinned():
        nonlocal diags
        if diags is None:
            diags = pinned_run_doc(v["root"], d, v["corpus"])
        return diags
    idx = {r.get("id"): i for i, r in enumerate(d.get("requirements", [])) if isinstance(r, dict)}
    # exact attribution (README §8.1.3): the unchanged accepted checker decides, on three documents with the
    # declared pattern removed from its record: the full file (still required), the file without every relation
    # between the record and a later part (not yet required) and that file with only the cited relation restored
    # (required again). Redundant relations deriving the same pattern stay valid; a borrowed obligation does not.
    later_than = lambda x, part: rec_part.get(x) is not None and pidx(rec_part[x]) > pidx(part)
    for p, cid, rid, pat, xid, tp, (o, typ, t) in pat_decl:
        if rid == o and xid not in [x for x, _ in rel_decl.get(rid, [])]:
            E.append(f"changes: {artifact_path(p)} {cid}: pattern {pat!r} is declared against {xid}, which adds no "
                     f"relation to {rid} (a derived pattern rides on the relation that derives it)")
            continue
        stored = [x for x in by_id[o].get("relations", []) if isinstance(x, dict) and x.get("type") == typ
                  and x.get("target") == t]
        if len(stored) != 1:
            E.append(f"changes: {artifact_path(p)} {cid}: {xid}'s {o} {typ} {t} is not present exactly once in the file")
            continue
        need = f"requirements[{idx[rid]}].patterns: structure requires '{pat}'"
        full = json.loads(json.dumps(d))
        full["requirements"][idx[rid]]["patterns"].remove(pat)
        before = json.loads(json.dumps(full))
        for r in before["requirements"]:
            if isinstance(r, dict) and isinstance(r.get("relations"), list):
                r["relations"] = [x for x in r["relations"] if not isinstance(x, dict) or not (
                    (r.get("id") == rid and later_than(x.get("target"), tp))
                    or (x.get("target") == rid and later_than(r.get("id"), tp)))]
        cited = json.loads(json.dumps(before))
        cited["requirements"][idx[o]]["relations"].append(stored[0])
        required = lambda doc: any(need in l for l in pinned_run_doc(v["root"], doc, v["corpus"]))
        if not required(full):
            E.append(f"changes: {artifact_path(p)} {cid}: the accepted checker does not derive {pat!r} on {rid} from "
                     "its structure (unrelated or incorrect pattern)")
        elif required(before):
            E.append(f"changes: {artifact_path(p)} {cid}: {pat!r} is already derived on {rid} without its relations "
                     f"to later parts (an existing value declared as new)")
        elif not required(cited):
            E.append(f"changes: {artifact_path(p)} {cid}: {xid}'s {o} {typ} {t} does not by itself derive {pat!r} on "
                     f"{rid} (wrong obligation: a pattern cites the relation that derives it)")
        else:
            ctx["strip"][tp].append((rid, "patterns", pat))
    # ---- forward citations (F5)
    conds = {}
    for i, r in enumerate(reqs):
        for k, c in enumerate(r.get("conditions", []) if isinstance(r.get("conditions"), list) else []):
            if isinstance(c, dict):
                conds[(r.get("id"), c.get("id"))] = (i, k, tuple(((c.get("source") or {}).get("lines") or [])[:2]))
    forward_open = set()
    for xid, (p, row) in current.items():
        if row["Kind"] != "forward-citation" or row["Status"] not in KIND_STATUS["forward-citation"]:
            continue
        cited, key = span(row["Cited lines"]) or span(row["Cited lines"] + "–" + row["Cited lines"]), \
            (row["Anchor record"], row["Anchor condition"])
        hit = conds.get(key)
        where = part_of(cited[0]) if cited else None
        if not cited:
            E.append(f"xd: {xid} forward citation has malformed cited lines {row['Cited lines']!r}")
            continue
        if row["Status"] == "open":
            if hit is None or hit[2] != cited:
                E.append(f"xd: {xid} open forward citation names {key[0]} condition {key[1]} at {row['Cited lines']}, "
                         "which is not a condition of the file with exactly those lines")
            elif where and content(where) and complete(where):
                E.append(f"xd: {xid} cites lines {row['Cited lines']} of {where}, which is submitted; the citation "
                         "is verified or reported as a defect there (it cannot stay open)")
            else:
                forward_open.add((key[0], key[1], cited))
        elif row["Status"] == "citation-verified":
            if hit is None:
                E.append(f"xd: {xid} is citation-verified but {key[0]} has no condition {key[1]} (removed condition)")
            elif hit[2] != cited:
                E.append(f"xd: {xid} is citation-verified for lines {row['Cited lines']} but the condition now cites "
                         f"{list(hit[2])} (changed citation)")
            elif not set(range(cited[0], cited[1] + 1)) <= analyzed:
                E.append(f"xd: {xid} is citation-verified but lines {row['Cited lines']} are not all analyzed "
                         "(excluded or not yet extracted; premature verification)")
            else:
                tag = f"requirements[{hit[0]}].conditions[{hit[1]}]"
                bad = [l for l in run_pinned() if tag in l]
                if bad:
                    E.append(f"xd: {xid} is citation-verified but the accepted checker reports {bad[0]}")
    # ---- region acceptance digests (F1)
    for p in PARTS:
        dg = L[p]["digest"]
        # a later part that was submitted before the reopening keeps a protected baseline; one still being written
        # (in-progress, awaiting-decision) has no submitted region yet and is protected from its own submission on
        baseline = st.get(p) == "changes-requested" and p != submitting and any(pidx(q) < pidx(p) for q in under_repair)
        if not (complete(p) or baseline) or p == submitting:
            continue     # the submitting part's digest is written at its submission (README §8.1.3)
        if not re.fullmatch(r"[0-9a-f]{64}", dg):
            if baseline and not complete(p):
                E.append(f"preserve: {p} has content but no region SHA-256 while an earlier part is under repair "
                         "(the reopening reviewer records its baseline)")
            continue
        cur, probs = acceptance_digest(d, rng[p], ctx["strip"][p])
        E += [f"changes: {x}" for x in probs]
        if dg == cur:
            continue
        pre_dg = acceptance_digest(d, rng[p], ctx["strip"][p], ctx["reverse"][p])[0] if ctx["reverse"][p] else None
        if pre_dg and dg == pre_dg:
            if complete(p) and p != submitting:
                done = sorted({q for q in PARTS for _, _, _, old in ctx["reverse"][p]
                               if part_of_id(L, old) == q and st.get(q) == "accepted" and q not in under_repair})
                if done:
                    E.append(f"preserve: {p} is {st.get(p)} with a reference updated by the accepted repair of "
                             f"{done}; it is reopened and revalidated before it counts as currently accepted")
            continue
        E.append(f"preserve: {p} ({st.get(p)}) region SHA-256 {cur[:12]}… != ledger {dg[:12]}… (content changed "
                 "without an authorized declaration or reopening: stale provisional acceptance)")
    for y, gone in pending_carry.items():
        if complete(y) and not any(pidx(q) < pidx(y) for q in under_repair) and y != submitting:
            E.append(f"xd: {gone} are missing from {artifact_path(y)}, which is {st.get(y)}")
    # ---- classified accepted-checker run when every part with content is a complete submission
    if extent and (submitting or all(complete(p) for p in PARTS if content(p))):
        E += classify(run_pinned(), d, extent, n, forward_open)
    final = st.get(AGG) == "accepted" or complete(PARTS[-1])
    if final:
        left = sorted(x for x, (_, r) in current.items() if r["Status"] in ("open", "defect"))
        if left:
            E.append(f"xd: final reconciliation with rows still {left} open or defect (each needs a disposition)")
        if PARTS[-1] not in ledgers:
            E.append(f"xd: final reconciliation without a cross-part ledger in {artifact_path(PARTS[-1])}")
        if PARTS[-1] in v["art"] and table_named(v["art"][PARTS[-1]], "Source-wide reconciliation") is None:
            E.append(f"xd: {artifact_path(PARTS[-1])} has no 'Source-wide reconciliation' section (README §8.1.6)")
    ctx["diags"] = diags
    return E, ctx


def part_of_id(L, rid):
    return next((p for p in PARTS if in_block(L[p]["block"], rid)), None)


def hdp_checks(v):
    return hdp_context(v)[0]


def check(root=PACK):
    v = load(root)
    return structural(v) + invariants(v)


# ---------- change scope per work type (README §6.1) ----------

PLAN_TOP_FILES = {"TRACKER.md", "DECISIONS.md", "README.md", "EXECUTE.md", "REVIEW.md", "SPEC.md", "prompts/K1b.md",
                  "artifacts/K1b/PLAN.md"}


def work_type(i):
    return ("planning" if i == "PLAN" else "consolidation" if i == "K1b.8"
            else "extraction" if i in EXTRACT or i in PARTS else None)


def scope_errors(d):
    """d: item, changed (paths relative to the composition directory; outside it as '../…'), present (paths at
    the target), rows (changed batch rows), top (changed Composition rows), lock, inventory (tables changed),
    recpath (batch -> records path), state (item's state at the target), blocked (blocker submission),
    ledger (K1b.7 parts whose ledger row changed)."""
    i, E = d["item"], []
    kind = work_type(i)
    if kind is None:
        return [f"scope: unknown work item {i}"]
    if kind == "planning":
        mine = lambda p: p in PLAN_TOP_FILES or p.startswith("K1b/")
        rows_ok, top_ok, required = {"PLAN"}, {"K1b"}, []
    elif kind == "extraction":
        own = {d["recpath"].get(i), artifact_path(i), "K1b/TRACKER.md", "DECISIONS.md"}
        mine = lambda p: p in own
        rows_ok, top_ok = {i}, set()
        required = [artifact_path(i)] + ([] if d["blocked"] else [d["recpath"].get(i)])
    else:
        own = set(OUTPUTS8) | {"K1b/TRACKER.md", "TRACKER.md", "DECISIONS.md"}
        mine = lambda p: p in own
        rows_ok, top_ok = {"K1b.8"}, {"K1b"}
        required = [OUTPUTS8[0]] + ([] if d["blocked"] else [OUTPUTS8[1]])
    for p in d["changed"]:
        if p in LOCK_FILES:
            E.append(f"scope: {i} ({kind}) changes the accepted K1a method file {p}")
        elif p.startswith("reviews/"):
            E.append(f"scope: {i} ({kind}) changes review record {p} (reviewer only)")
        elif p.startswith("artifacts/K1/records/") and not mine(p):
            E.append(f"scope: {i} ({kind}) changes records file {p}, which it does not own")
        elif not mine(p):
            E.append(f"scope: {i} ({kind}) may not change {p}")
    for r in sorted(set(d["rows"]) - rows_ok):
        E.append(f"scope: {i} ({kind}) changes batch tracker row {r}")
    if kind != "planning":
        for r in sorted(set(d.get("struct", [])) - rows_ok):
            E.append(f"scope: {i} ({kind}) changes the Requires of batch tracker row {r} (planning only)")
    for r in sorted(set(d["top"]) - top_ok):
        E.append(f"scope: {i} ({kind}) changes Composition tracker row {r}")
    if d["lock"]:
        E.append(f"scope: {i} ({kind}) changes the method-lock table (only a K1a re-acceptance review may)")
    if d["inventory"] and kind != "planning":
        E.append(f"scope: {i} ({kind}) changes the source inventory (planning only)")
    if kind != "planning":
        for r in sorted(set(d.get("ledger", [])) - {i}):
            E.append(f"scope: {i} ({kind}) changes the K1b.7 parts ledger row of {r}")
    else:
        # PLAN repair 8: a planning amendment may reallocate unexecuted parts' Record IDs, never a source boundary
        # or the row of a part that already carries a region SHA-256 (README section 6.1). PLAN repair 9 (F2, audit
        # A2-A3): the Record IDs cell is the only cell it may change, so an existing row keeps its digest cell even
        # when empty and is never removed, and a new row (initial creation) never carries a digest
        for r, (old, new) in sorted(d.get("ledger_rows", {}).items()):
            if old == new:
                continue
            if not old:
                if new and code(new[3]) not in ("—", ""):
                    E.append(f"scope: {i} ({kind}) adds the K1b.7 parts ledger row of {r} with a region SHA-256 "
                             "(planning never writes region digests)")
                continue
            if not new:
                E.append(f"scope: {i} ({kind}) removes the K1b.7 parts ledger row of {r} (planning may only "
                         "reallocate record blocks)")
                continue
            if code(old[3]) != code(new[3]):
                E.append(f"scope: {i} ({kind}) changes the region SHA-256 cell of {r} in the K1b.7 parts ledger "
                         f"({code(old[3])!r} -> {code(new[3])!r}; planning never writes, replaces or erases region "
                         "digests)")
            if old[1] != new[1]:
                E.append(f"scope: {i} ({kind}) changes the source lines of {r} in the K1b.7 parts ledger")
            if code(old[3]) not in ("—", ""):
                E.append(f"scope: {i} ({kind}) changes the K1b.7 parts ledger row of {r}, which carries a region "
                         "SHA-256")
    if d["state"] == "in-review":
        for p in required:
            if p not in d["present"]:
                E.append(f"scope: {i} ({kind}) submission in review lacks required output {p}")
    return E


def scope_cli(i, base, target):
    top = subprocess.run(["git", "-C", PACK, "rev-parse", "--show-toplevel"], capture_output=True, text=True,
                         check=True).stdout.strip()
    # physical paths on both sides: git reports a physical top level, PACK may be reached through a symlink
    rel = os.path.relpath(os.path.realpath(PACK), os.path.realpath(top))
    git = lambda *a: subprocess.run(["git", "-C", top, *a], capture_output=True, text=True, check=True).stdout
    to_pack = lambda p: p[len(rel) + 1:] if p.startswith(rel + "/") else "../" + p
    changed = [to_pack(p) for p in git("diff", "--name-only", base, target).splitlines()]
    present = {to_pack(p) for p in git("ls-tree", "-r", "--name-only", target, rel).splitlines()}
    show = lambda c, p: git("show", f"{c}:{rel}/{p}")
    old_t, new_t = show(base, "K1b/TRACKER.md"), show(target, "K1b/TRACKER.md")
    old_r, new_r = nested_rows(old_t)[0], nested_rows(new_t)[0]
    se = lambda rows, r: ((rows.get(r) or {}).get("state"), (rows.get(r) or {}).get("evidence"))
    moved = [r for r in set(old_r) | set(new_r) if se(old_r, r) != se(new_r, r)]
    if work_type(i) == "planning":
        # a planning amendment may add a row that is queued with no evidence (README §6.1); never set a state
        moved = [r for r in moved if not (r not in old_r and se(new_r, r) in (("queued", "—"), ("queued", "")))]
    old_top, new_top = top_rows(show(base, "TRACKER.md")), top_rows(show(target, "TRACKER.md"))
    t_old, t_new = tables(old_t), tables(new_t)
    inv, _ = inventory(new_t)
    old_l, new_l = parts_ledger(old_t)[0], parts_ledger(new_t)[0]
    row = new_r.get(i, {})
    E = scope_errors({"item": i, "changed": changed, "present": present,
                      "rows": moved,
                      "struct": [r for r in set(old_r) | set(new_r)
                                 if (old_r.get(r) or {}).get("requires") != (new_r.get(r) or {}).get("requires")],
                      "top": [r for r in set(old_top) | set(new_top) if old_top.get(r) != new_top.get(r)],
                      "lock": t_old.get("## Method lock") != t_new.get("## Method lock"),
                      "inventory": t_old.get("## Source inventory") != t_new.get("## Source inventory"),
                      "recpath": recpaths(inv),
                      "state": row.get("state"), "blocked": BLOCKER_TOKEN in row.get("evidence", ""),
                      "ledger": [r for r in set(old_l) | set(new_l) if old_l.get(r, {}).get("raw") != new_l.get(r, {}).get("raw")],
                      "ledger_rows": {r: (old_l.get(r, {}).get("raw"), new_l.get(r, {}).get("raw"))
                                      for r in set(old_l) | set(new_l)}})
    print(f"scope {i} ({work_type(i)}) {base}..{target}: {len(changed)} file(s) changed")
    for e in E:
        print("ERROR:", e)
    print(f"scope: {len(E)} error(s)")
    return 1 if E else 0


# ---------- deterministic synthetic fixtures ----------

def base_state():
    st = {i: "queued" for i in NESTED}
    st.update({t: "queued" for t in TOP})
    st.update({"PLAN": "in-review", "K0": "accepted", "K1a": "accepted", "K1b": "in-progress"})
    return st


def upto(n, nxt=None, **kw):
    """PLAN and the first n sources accepted (n = 7: K1b.1-K1b.6, every K1b.7 part and the aggregate); the next
    source row (K1b.n+1, the aggregate K1b.7 for n = 6, K1b.8 for n = 7) in state nxt; parent derived."""
    st = base_state()
    st["PLAN"] = "accepted"
    for b in WHOLE[:n]:
        st[b] = "accepted"
    if n >= 7:
        st.update({b: "accepted" for b in PARTS + [AGG]})
    if nxt:
        st[(WHOLE + [AGG, "K1b.8"])[n]] = nxt
    st.update({k.replace("_", "."): s for k, s in kw.items()})
    st["K1b"] = derive_parent(st["K1b.8"])
    return st


def parts(k, nxt=None, **kw):
    """K1b.1-K1b.6 accepted, K1b.7 subdivided, the first k parts provisionally accepted, part k+1 in state nxt."""
    st = upto(6, "subdivided")
    for p in PARTS[:k]:
        st[p] = "accepted"
    if nxt:
        st[PARTS[k]] = nxt
    st.update({key.replace("_", "."): s for key, s in kw.items()})
    st["K1b"] = derive_parent(st["K1b.8"])
    return st


def part_rows(dst):
    """The real ledger's ranges and blocks, which fixtures copy (synthetic digests are filled in by build)."""
    led, _, _ = parts_ledger(read(PACK, "K1b", "TRACKER.md"))
    return led


FWD_LINE = 384   # the forward citation of the synthetic K1b.7a record R001 (a structural line of K1b.7b)


def synth_record(src, lines, rid, ln, rels=(), pats=(), conds=()):
    """A checker-valid synthetic record citing one structural source line (title, banner or section heading) with
    a neutral descriptive statement: test data for the planning checker, never an extraction of the source."""
    text = lines[ln - 1].strip()
    return {"id": rid, "section": {"line": ln, "heading": text},
            "source": {"file": src["file"], "sha256": src["sha"], "lines": [ln, ln], "excerpt": text[:24].strip()},
            "statement": "synthetic planning-test record", "modality": "descriptive", "modalityCue": None,
            "provenance": "explicit", "conditions": list(conds), "patterns": list(pats), "relations": list(rels)}


def synth_condition(lines, ln, cid="c1"):
    return {"id": cid, "text": "synthetic condition", "role": "indication", "scope": "unspecified",
            "temporal": False, "provenance": "explicit",
            "source": {"lines": [ln, ln], "excerpt": lines[ln - 1].strip()[:9]}}


def synth_hdp(data, led, declared, src, lines):
    """The synthetic cumulative file for the parts in data, in source order: one analyzed coverage segment per part
    and two records per part at its first two structural lines, IDs at the start of its block. It carries:
    - R001 (K1b.7a): condition c1 citing line 384 (forward citation XD-7a-02 until K1b.7b covers it);
    - R230 (K1b.7b) depends-on R001 with its derived pattern (XD-7b-01, recorded by K1b.7b);
    - R1400 (K1b.7d, its block's first ID) depends-on R231 with its derived pattern (XD-7d-01, recorded by K1b.7d);
    - when declared and K1b.7c has data, R001 depends-on R600 (K1b.7c's first ID) plus dependent-decisions on R001, declared by K1b.7c
      as earlier-part changes completing XD-7a-01 (README §8.1.4 case 2)."""
    cov, reqs, first = [], [], {}
    for p in PARTS:
        if p not in data:
            continue
        a, b = led[p]["lines"]
        lo = led[p]["block"][0][1]
        cov.append({"lines": [a, b], "disposition": "analyzed"})
        first[p] = f"{src['prefix']}-R{lo}"
        for k in range(2):
            reqs.append(synth_record(src, lines, f"{src['prefix']}-R{lo if k == 0 else succ(lo)}", a + k))
    by = {r["id"]: r for r in reqs}
    pre = src["prefix"]
    if "K1b.7a" in first:
        by[f"{pre}-R001"]["conditions"].append(synth_condition(lines, FWD_LINE))
    if "K1b.7a" in first and "K1b.7b" in first:
        by[f"{pre}-R230"]["relations"].append({"type": "depends-on", "target": f"{pre}-R001"})
        by[f"{pre}-R230"]["patterns"].append("dependent-decisions")
    if "K1b.7b" in first and "K1b.7d" in first:
        by[first["K1b.7d"]]["relations"].append({"type": "depends-on", "target": f"{pre}-R231"})
        by[first["K1b.7d"]]["patterns"].append("dependent-decisions")
    if declared and "K1b.7a" in first and "K1b.7c" in first:
        by[f"{pre}-R001"]["relations"].append({"type": "depends-on", "target": first["K1b.7c"]})
        by[f"{pre}-R001"]["patterns"].append("dependent-decisions")
    doc = {"schema": DOC_SCHEMA, "protocol": DOC_PROTOCOL, "idPrefix": pre,
           "source": {"file": src["file"], "sha256": src["sha"]}, "coverage": cov, "groups": [], "requirements": reqs}
    return doc, first


def part_artifact(p, data, declared):
    """The synthetic artifact of part p: its cumulative cross-part ledger as of p's submission and, for K1b.7c,
    the declared earlier-part changes (README §8.1.3-§8.1.4)."""
    k = PARTS.index(p)
    has = lambda q: q in data and PARTS.index(q) <= k
    rows = []
    if has("K1b.7a"):
        res7c = declared and has("K1b.7c")
        rows.append(dict({c: "—" for c in XD_COLS}, **{
            "ID": "XD-7a-01", "From part": "K1b.7a", "Kind": "relation", "Source lines": "1",
            "Anchor record": "HDP-R001", "Expected target": "a later definition", "Relation": "depends-on",
            "Evidence": "synthetic evidence", "Why not final": "—" if res7c else "target not yet extracted",
            "Status": "recorded" if res7c else ("unsupported" if p == PARTS[-1] else "open"),
            "Origin record": "HDP-R001" if res7c else "—", "Target record": "HDP-R600" if res7c else "—",
            "Rationale": "synthetic: completed by K1b.7c" if res7c else (
                "synthetic: no later producer" if p == PARTS[-1] else "—"),
            "Gate": "K1b.7c" if declared else "K1b.7e"}))
        ver = has("K1b.7b")
        rows.append(dict({c: "—" for c in XD_COLS}, **{
            "ID": "XD-7a-02", "From part": "K1b.7a", "Kind": "forward-citation", "Source lines": "1",
            "Anchor record": "HDP-R001", "Anchor condition": "c1", "Cited lines": str(FWD_LINE),
            "Expected target": "K1b.7b line 384", "Evidence": "synthetic evidence",
            "Why not final": "—" if ver else "line 384 not yet extracted",
            "Status": "citation-verified" if ver else "open",
            "Rationale": "synthetic: line 384 analyzed in K1b.7b; accepted checker silent" if ver else "—",
            "Gate": "K1b.7b"}))
    if has("K1b.7b") and has("K1b.7a"):
        rows.append(dict({c: "—" for c in XD_COLS}, **{
            "ID": "XD-7b-01", "From part": "K1b.7b", "Kind": "relation", "Source lines": "383",
            "Anchor record": "HDP-R230", "Expected target": "K1b.7a", "Relation": "depends-on",
            "Evidence": "synthetic evidence", "Status": "recorded", "Origin record": "HDP-R230",
            "Target record": "HDP-R001", "Rationale": "synthetic", "Gate": "K1b.7b"}))
    if has("K1b.7d") and has("K1b.7b"):
        rows.append(dict({c: "—" for c in XD_COLS}, **{
            "ID": "XD-7d-01", "From part": "K1b.7d", "Kind": "relation", "Source lines": "984",
            "Anchor record": "HDP-R1400", "Expected target": "K1b.7b", "Relation": "depends-on",
            "Evidence": "synthetic evidence", "Status": "recorded", "Origin record": "HDP-R1400",
            "Target record": "HDP-R231", "Rationale": "synthetic", "Gate": "K1b.7d"}))
    tab = lambda cols, rs: "| " + " | ".join(cols) + " |\n|" + "---|" * len(cols) + "\n" + "".join(
        "| " + " | ".join(r[c] if isinstance(r, dict) else r[i] for i, c in enumerate(cols)) + " |\n" for r in rs)
    ch = []
    if declared and p == "K1b.7c" and has("K1b.7a") and has("K1b.7c"):
        ch = [["C-7c-01", "XD-7a-01", "HDP-R001", "relations", '`{"type": "depends-on", "target": "HDP-R600"}`'],
              ["C-7c-02", "XD-7a-01", "HDP-R001", "patterns", '`"dependent-decisions"`']]
    rec_sec = "\n## Source-wide reconciliation\n\nsynthetic\n" if p == PARTS[-1] else ""
    return (f"# {p} (synthetic)\n\n## Cross-part dependencies\n\n{tab(XD_COLS, rows)}\n"
            f"## Earlier-part changes\n\n{tab(CHANGE_COLS, ch)}\n"
            f"## Later-reference updates\n\n{tab(UPDATE_COLS, [])}{rec_sec}")


def fill_digests(dst, parts_with_digest):
    """Write each listed part's acceptance digest into the fixture ledger, computed by the one authoritative
    procedure (hdp_context + acceptance_digest), as the executor does with --digest at submission."""
    v = load(dst)
    _, ctx = hdp_context(v)
    path = os.path.join(dst, "K1b", "TRACKER.md")
    out = []
    for l in read(path).split("\n"):
        c = l.split("|")
        if len(c) == 6 and c[1].strip() in parts_with_digest and v["hdp"] is not None:
            p = c[1].strip()
            c[4] = " " + acceptance_digest(v["hdp"], v["parts"][p]["lines"], ctx["strip"][p])[0] + " "
            l = "|".join(c)
        out.append(l)
    open(path, "w", encoding="utf-8").write("\n".join(out))


def build(dst, st, reviews=None, ex=None):
    """Write a complete pack at dst (with a sibling corpus) for the given states. Planning files (STATIC, prompts)
    are copied from the pack this checker runs in; trackers, reviews, records, artifacts and outputs are generated
    from the arguments, so no fixture depends on the real tracker state or review history.
    reviews: {row: [verdicts]} (default: accepted rows ['accepted'], changes-requested rows ['changes-requested']).
    ex: tokens {row: text}, unlinked [rows], requires {row: [...]}, drop_rows, inv_edits [f(inv)->inv],
        partial / no_records / extra_records / no_artifact [batches], no_blocker_section [batches],
        blocker_fields {batch: {field: value}}, drop_output8 (index), extra_outputs8, after [f(dst)]."""
    ex = ex or {}
    if reviews is None:
        reviews = {i: [st[i]] for i in NESTED if st[i] in ("accepted", "changes-requested")}
    os.makedirs(dst)
    for rel in STATIC:
        os.makedirs(os.path.dirname(os.path.join(dst, rel)), exist_ok=True)
        shutil.copy(os.path.join(PACK, rel), os.path.join(dst, rel))
    shutil.copytree(os.path.join(PACK, "K1b", "prompts"), os.path.join(dst, "K1b", "prompts"))
    shutil.copytree(os.path.join(os.path.dirname(PACK), "corpus"), os.path.join(os.path.dirname(dst), "corpus"))
    inv, _ = inventory(read(PACK, "K1b", "TRACKER.md"))
    if not (len(inv) == 10):
        raise FixtureError(f"fixture: the pack inventory has {len(inv)} rows, expected 10")
    for f in ex.get("inv_edits", []):
        inv = f(inv)
    recpath = recpaths(inv)
    q = lambda s: s if s == "—" else f"`{s}`"
    L = ["# K1b batch tracker (synthetic fixture)", "", "## Method lock", "", "| File | SHA-256 |", "|---|---|"]
    L += [f"| `{p}` | `{sha_file(os.path.join(dst, p))}` |" for p in LOCK_FILES]
    L += ["", "## Source inventory", "",
          "| Manifest file | SHA-256 | Class (K1a) | Capacity | Batch | Prefix | Records | Lines |",
          "|---|---|---|---|---|---|---|---|"]
    L += [f"| `{r['file']}` | `{r['sha']}` | {r['cls']} | {r['cap']} | {r['batch']} | {q(r['prefix'])} | "
          f"{q(r['records'])} | {r['lines']} |" for r in inv]
    tokens = ex.get("tokens", {})
    blocked = {i for i in BATCHES if BLOCKER_TOKEN in tokens.get(i, "")}
    completed = lambda b: st[b] == "accepted" or (st[b] == "in-review" and b not in blocked)
    led = part_rows(dst)
    srow = next(r for r in inv if r["batch"] == AGG)
    src_lines = read(os.path.dirname(dst), "corpus", srow["file"]).split("\n")
    # a part holds content once submitted: accepted, complete in review, or returned / reopened (changes-requested)
    has = lambda p: completed(p) or (st[p] == "changes-requested" and p not in ex.get("no_records", [])) \
        or p in ex.get("partial", [])
    data = [p for p in PARTS if has(p) and p not in ex.get("no_records", [])]
    declared = not ex.get("no_declared_change")
    hdp, first = synth_hdp(data, led, declared, srow, src_lines)
    arts = {p: part_artifact(p, data, declared) for p in PARTS
            if (has(p) or p in blocked) and p not in ex.get("no_artifact", [])}
    digest_parts = [p for p in data if p not in blocked and p not in ex.get("partial", [])
                    and p not in ex.get("no_digest", [])]
    L += ["", "## K1b.7 parts", "", "| " + " | ".join(PART_COLS) + " |", "|---|---|---|---|"]
    for p in PARTS:
        L.append(f"| {p} | {led[p]['raw'][1]} | {led[p]['raw'][2]} | — |")
    L += ["", "## Batches", "", "| ID | Prompt | Requires | State | Evidence / review |", "|---|---|---|---|---|"]
    for i in NESTED:
        if i in ex.get("drop_rows", []):
            continue
        ev = []
        if i in reviews and i not in ex.get("unlinked", []):
            ev.append(f"[review](../{review_path(i)})")
        if tokens.get(i):
            ev.append(tokens[i])
        req = ex.get("requires", {}).get(i, expected_requires(i))
        L.append(f"| {i} | {i} | {', '.join(req)} | {st[i]} | {'; '.join(ev) or '—'} |")
    L += ["", "## Log", "", "Synthetic fixture.", ""]
    open(os.path.join(dst, "K1b", "TRACKER.md"), "w", encoding="utf-8").write("\n".join(L))
    reqs = {"K0": "PLAN", "K1a": "K0", "K1b": "K1a", "K1c": "K1b", "K2": "K1c", "K3": "K2", "K4": "K3", "K5": "K4",
            "K6": "K5", "K7": "K5", "K8": "K6, K7", "K9": "K8"}
    T = ["# Composition tracker (synthetic fixture)", "", "| ID | Slice | Requires | State | Evidence |",
         "|---|---|---|---|---|"]
    T += [f"| {t} | {t} | {reqs[t]} | {st[t]} | {'[batches](K1b/TRACKER.md)' if t == 'K1b' else '—'} |" for t in TOP]
    open(os.path.join(dst, "TRACKER.md"), "w", encoding="utf-8").write("\n".join(T) + "\n")
    for i, words in reviews.items():
        p = os.path.join(dst, review_path(i))
        os.makedirs(os.path.dirname(p), exist_ok=True)
        open(p, "w", encoding="utf-8").write("".join(
            f"## Round {n + 1}\n\n**Verdict — {w}**" + (" Reason: synthetic evidence." if w == "reopened" else "")
            + " at `0000000`.\n\n" for n, w in enumerate(words)))
    os.makedirs(os.path.join(dst, "artifacts", "K1b"), exist_ok=True)
    os.makedirs(os.path.join(dst, "artifacts", "K1", "records"), exist_ok=True)
    if data or "K1b.7" in ex.get("extra_records", []):
        json.dump(hdp, open(os.path.join(dst, recpath[AGG]), "w", encoding="utf-8"), ensure_ascii=False)
    for p, text in arts.items():
        open(os.path.join(dst, artifact_path(p)), "w", encoding="utf-8").write(
            text + ("" if p not in blocked else "\n## Blocker\n\n" + "".join(
                f"- **{k}:** {dict({x: 'synthetic' for x in BLOCKER_FIELDS}, Batch=p, Source='`' + next(r['file'] for r in inv if r['batch'] == AGG) + '`', **ex.get('blocker_fields', {}).get(p, {}))[k]}\n"
                for k in BLOCKER_FIELDS)))
    if st[AGG] in FILE_STATES and AGG not in ex.get("no_artifact", []):
        open(os.path.join(dst, artifact_path(AGG)), "w").write(f"# {AGG} assessment (synthetic)\n")
    for b in BATCHES:
        if b in PARTS or b == AGG:
            continue
        s = st[b]
        completed = s == "accepted" or (s == "in-review" and b not in blocked)
        if b in recpath and (((completed or b in ex.get("partial", [])) and b not in ex.get("no_records", []))
                             or b in ex.get("extra_records", [])):
            open(os.path.join(dst, recpath[b]), "w").write("{}\n")
        if (completed or b in blocked or b in ex.get("partial", [])) and b not in ex.get("no_artifact", []) \
                and not (b == "K1b.8" and ex.get("drop_output8") == 0):
            p = os.path.join(dst, artifact_path(b))
            os.makedirs(os.path.dirname(p), exist_ok=True)
            text = f"# {b} (synthetic)\n"
            if b in blocked and b not in ex.get("no_blocker_section", []):
                src = next((r["file"] for r in inv if r["batch"] == b), "all eight care-plan sources")
                vals = {k: "synthetic" for k in BLOCKER_FIELDS}
                vals.update({"Batch": b, "Source": f"`{src}`"}, **ex.get("blocker_fields", {}).get(b, {}))
                text += "\n## Blocker\n\n" + "".join(f"- **{k}:** {vals[k]}\n" for k in BLOCKER_FIELDS if vals[k])
            open(p, "w").write(text)
    if (st["K1b.8"] == "accepted" or (st["K1b.8"] == "in-review" and "K1b.8" not in blocked)) \
            or ex.get("extra_outputs8"):
        for k, p in enumerate(OUTPUTS8):
            if ex.get("drop_output8") != k:
                os.makedirs(os.path.dirname(os.path.join(dst, p)), exist_ok=True)
                open(os.path.join(dst, p), "w").write("synthetic\n")
    for f in ex.get("before_digest", []):
        f(dst)
    fill_digests(dst, digest_parts)
    for f in ex.get("after", []):
        f(dst)
    return dst


def in_fixture(st, reviews=None, ex=None):
    tmp = tempfile.mkdtemp()
    try:
        dst = build(os.path.join(tmp, "composition"), st, reviews, ex)
        return check(dst), load(dst)
    finally:
        shutil.rmtree(tmp)


def rv(st, **extra):
    """Default reviews for st, with some rows' verdict histories replaced (keys use '_' for '.')."""
    out = {i: [st[i]] for i in NESTED if st[i] in ("accepted", "changes-requested")}
    out.update({k.replace("_", "."): w for k, w in extra.items()})
    return out


def append(rel, text):
    return lambda dst: open(os.path.join(dst, rel), "a").write(text)


def lifecycle():
    """(name, states, reviews, extras, expected next action) for 13 lifecycle states."""
    blk = {"tokens": {"K1b.3": BLOCKER_TOKEN}}
    s9 = upto(2, "changes-requested", K1a="in-progress")
    return [
        ("1 initial planning in review", base_state(), None, None, "review PLAN"),
        ("2 planning changes-requested", dict(base_state(), PLAN="changes-requested"), None, None, "repair PLAN"),
        ("3 planning repair in progress", dict(base_state(), PLAN="in-progress"), {"PLAN": ["changes-requested"]},
         None, "continue PLAN (active claim)"),
        ("4 planning accepted, K1b.1 ready", upto(0, "ready"), None, None, "claim K1b.1"),
        ("5 K1b.1 in progress", upto(0, "in-progress"), None, None, "continue K1b.1 (active claim)"),
        ("6 intermediate batch K1b.3 in review", upto(2, "in-review"), None, None, "review K1b.3"),
        ("7 intermediate batch K1b.3 changes-requested", upto(2, "changes-requested"), None, None, "repair K1b.3"),
        ("8 valid blocked submission K1b.3 (no records file)", upto(2, "in-review"), None, blk,
         "review K1b.3 (blocker confirmation)"),
        ("9 K1a methodology repair in progress, method files edited, lock not yet updated", s9,
         rv(s9, K1b_3=["blocker confirmed"]), {"after": [append("artifacts/K1/PROTOCOL.md", "\nr3 draft\n")]},
         "continue K1a (active claim)"),
        ("10 four batches accepted, K1b.5 ready", upto(4, "ready"), None, None, "claim K1b.5"),
        ("11 all seven accepted, K1b.8 ready", upto(7, "ready"), None, None, "claim K1b.8"),
        ("12 K1b.8 in review (parent in review)", upto(7, "in-review"), None, None, "review K1b.8"),
        ("13 parent accepted, K1c ready", upto(7, "accepted", K1c="ready"), None, None,
         "K1b complete: continue with K1c at top level"),
    ] + [(f"{n} accepted PLAN reopened (K1b.1, K1b.2 accepted, K1b.3 stopped): PLAN {s}",
          dict(plan_repair_state(), PLAN=s), plan_repair_reviews(extra), PLAN_REPAIR_EX, want)
         for n, s, extra, want in ((14, "changes-requested", [], "repair PLAN"),
                                   (15, "in-progress", [], "continue PLAN (active claim)"),
                                   (16, "in-review", [], "review PLAN"))] + [
        ("17 repaired PLAN re-accepted: the stopped K1b.3 resumes", dict(plan_repair_state(), PLAN="accepted"),
         plan_repair_reviews(["accepted"]), PLAN_REPAIR_EX, "repair K1b.3")] + part_lifecycle()


# D-K1b-2: K1b.7 subdivided into parts (README §8.1)
AGG_EX = {"tokens": {"PLAN": "reopened"}}


def amend_state(plan):
    return upto(6, "changes-requested", PLAN=plan)


def amend_reviews(plan_extra=()):
    return rv(amend_state("changes-requested"), PLAN=["accepted", "reopened"] + list(plan_extra),
              K1b_7=["blocker confirmed"])


def prv(st, **extra):
    """Reviews for a subdivided-source state: PLAN reopened then re-accepted, K1b.7 blocker confirmed."""
    return rv(st, **{"PLAN": ["accepted", "reopened", "accepted"], "K1b_7": ["blocker confirmed"], **extra})


def part_lifecycle():
    s = parts(3, "in-review", K1b_7b="changes-requested")
    fin = upto(7, "ready")
    return [
        ("18 D-K1b-2 amendment (PLAN repair) in review, K1b.7 blocker confirmed", amend_state("in-review"),
         amend_reviews(), AGG_EX, "review PLAN"),
        ("19 amended PLAN accepted: K1b.7 subdivided, K1b.7a ready", parts(0, "ready"), prv(parts(0)), AGG_EX,
         "claim K1b.7a"),
        ("20 K1b.7a in progress", parts(0, "in-progress"), prv(parts(0)), AGG_EX, "continue K1b.7a (active claim)"),
        ("21 K1b.7a provisionally accepted, K1b.7b in review", parts(1, "in-review"), prv(parts(1)), AGG_EX,
         "review K1b.7b"),
        ("22 K1b.7c changes-requested", parts(2, "changes-requested"), prv(parts(2, "changes-requested")), AGG_EX,
         "repair K1b.7c"),
        ("23 K1b.7d awaiting an owner decision", parts(3, "awaiting-decision"), prv(parts(3)), AGG_EX,
         "wait: decision for K1b.7d"),
        ("24 K1b.7b reopened after a K1b.7d discovery (K1b.7c stays accepted, K1b.7d finishes its review)", s,
         prv(s, K1b_7b=["accepted", "reopened"]), {"tokens": {"PLAN": "reopened", "K1b.7b": "reopened"}},
         "repair K1b.7b"),
        ("25 four parts provisionally accepted, K1b.7e (final reconciliation) in review", parts(4, "in-review"),
         prv(parts(4)), AGG_EX, "review K1b.7e"),
        ("26 K1b.7 finally accepted (K1b.7e and aggregate in one review), K1b.8 ready", fin,
         prv(fin, K1b_7=["blocker confirmed", "accepted"]), AGG_EX, "claim K1b.8"),
        ("27 methodology blocker submitted on a part (K1b.7c)", parts(2, "in-review"), prv(parts(2)),
         {"tokens": {"PLAN": "reopened", "K1b.7c": BLOCKER_TOKEN}}, "review K1b.7c (blocker confirmation)"),
    ]


def hdp_edit(fn):
    """A fixture hook that rewrites the synthetic cumulative records file."""
    def f(dst):
        path = os.path.join(dst, "artifacts", "K1", "records", "hypertensive-disorders-pregnancy-care-pathway.json")
        d = json.load(open(path, encoding="utf-8"))
        fn(d)
        json.dump(d, open(path, "w", encoding="utf-8"), ensure_ascii=False)
    return f


def rec(d, rid):
    return next(r for r in d["requirements"] if r["id"] == rid)


def part_controls():
    """Negative (and paired positive) controls for the subdivided source."""
    C = []

    def S(st, **kw):
        st = dict(st, **{k.replace("_", "."): s for k, s in kw.items()})
        st["K1b"] = derive_parent(st["K1b.8"])
        return st
    add = lambda name, st, rvs=None, ex=None, err=None, nxt=None: C.append(
        (name, st, rvs if rvs is not None else prv(st), dict(AGG_EX, **(ex or {})), err, nxt))
    T = "K1b/TRACKER.md"
    p3, p2 = parts(3, "ready"), parts(2, "ready")
    # rows, states, serial order, acceptance
    add("P valid: three parts provisionally accepted, K1b.7d ready", p3, nxt="claim K1b.7d")
    add("P aggregate K1b.7 claimed as one batch", S(p3, K1b_7="in-progress"), err="aggregate:")
    add("P aggregate K1b.7 ready", S(parts(0), K1b_7="ready"), err="aggregate:")
    add("P part ready while the aggregate is not subdivided (PLAN still under repair)",
        S(amend_state("in-review"), K1b_7a="ready"), amend_reviews(), err="aggregate:")
    add("P aggregate left changes-requested under the accepted amended PLAN",
        S(parts(0), K1b_7="changes-requested"), err="aggregate:")
    add("P premature aggregate acceptance (K1b.7e in review)", S(parts(4, "in-review"), K1b_7="accepted"),
        err="aggregate: premature")
    add("P K1b.7e accepted without the final aggregate acceptance (all parts only provisional)", parts(5),
        err="aggregate:")
    add("P stale aggregate: subdivided after a final accepted verdict", parts(1, "ready"),
        prv(parts(1), K1b_7=["blocker confirmed", "accepted"]), err="aggregate:")
    add("P provisional acceptance unlocks K1b.8 (K1b.8 ready while K1b.7 subdivided)",
        S(parts(4, "in-review"), K1b_8="ready"), err="consolidation:")
    add("P provisional acceptance unlocks K1c", S(parts(5, K1b_7="accepted"), K1c="ready"),
        prv(parts(5, K1b_7="accepted"), K1b_7=["blocker confirmed", "accepted"]), err="k1c:")
    add("P later part claimed before the earlier part is accepted (K1b.7c in progress, K1b.7b in review)",
        parts(1, "in-review", K1b_7c="in-progress"), err="serial:")
    add("P two parts in progress", parts(1, "in-progress", K1b_7c="in-progress"), err="state: more than one")
    add("P K1b.7a claimed before K1b.6 accepted", S(upto(5, K1b_7="subdivided"), K1b_7a="in-progress"),
        err="serial:")
    # ledger and ranges
    add("P missing boundary line (K1b.7b starts at 384)", p3, None,
        {"after": [text_edit(T, "| K1b.7b | 383–550 |", "| K1b.7b | 384–550 |")]}, err="parts:")
    add("P overlapping boundary (K1b.7c starts at 550)", p3, None,
        {"after": [text_edit(T, "| K1b.7c | 551–983 |", "| K1b.7c | 550–983 |")]}, err="parts:")
    add("P ranges do not reach the last source line", p3, None,
        {"after": [text_edit(T, "| K1b.7e | 1429–1678 |", "| K1b.7e | 1429–1677 |")]}, err="parts:")
    add("P boundary moved off the section banner (ranges still a partition)", p3, None,
        {"after": [text_edit(T, "| K1b.7a | 1–382 |", "| K1b.7a | 1–390 |"),
                   text_edit(T, "| K1b.7b | 383–550 |", "| K1b.7b | 391–550 |")]}, err="parts:")
    add("P record-ID blocks out of order", p3, None,
        {"after": [text_edit(T, "`HDP-R1400–HDP-R2299`", "`HDP-R300–HDP-R2299`")]}, err="parts:")
    add("P accepted part without a region SHA-256", p3, None,
        {"after": [lambda dst: _blank_digest(dst, "K1b.7b")]}, err="parts:")
    # cumulative file
    add("P records beyond the authorized boundary (record in queued K1b.7e)", p3, None,
        {"after": [hdp_edit(lambda d: d["requirements"].append(dict(rec(d, "HDP-R001"), id="HDP-R2300",
                                                                         source={"lines": [1500, 1500], "excerpt": "x"})))]},
        err="hdp:")
    add("P record outside its part's ID block", p3, None,
        {"after": [hdp_edit(lambda d: rec(d, "HDP-R231").update(id="HDP-R229"))]}, err="hdp:")
    add("P duplicate source occurrence", p3, None,
        {"after": [hdp_edit(lambda d: d["requirements"].insert(2, dict(rec(d, "HDP-R001"), id="HDP-R003")))]},
        err="hdp:")
    add("P unauthorized change to an earlier part (accepted K1b.7a statement edited)", p3, None,
        {"after": [hdp_edit(lambda d: rec(d, "HDP-R002").update(statement="changed"))]}, err="preserve:")
    add("P changed accepted condition (earlier part gains a condition)", p3, None,
        {"after": [hdp_edit(lambda d: rec(d, "HDP-R230").update(conditions=[{"id": "C1"}]))]}, err="preserve:")
    add("P stale provisional acceptance (accepted region and digest out of step)", p3, None,
        {"after": [lambda dst: _blank_digest(dst, "K1b.7a", "0" * 64)]}, err="preserve:")
    add("P undeclared earlier-part addition (relation added to K1b.7a without a change row)", p3, None,
        {"no_declared_change": True,
         "after": [hdp_edit(lambda d: rec(d, "HDP-R001")["relations"].append({"type": "refines", "target": "HDP-R600"}))]},
        err="preserve: K1b.7a")
    add("P declared change edits a field other than relations or patterns", p3, None,
        {"after": [text_edit("artifacts/K1b/K1b.7c.md", "| relations |", "| statement |")]}, err="changes:")
    # cross-part ledger
    add("P omitted cross-section dependency (ledger row removed)", p3, None,
        {"after": [_drop_xd("XD-7b-01")]}, err="(omitted cross-section dependency)")
    add("P incorrect cross-part target", p3, None,
        {"after": [hdp_edit(lambda d: rec(d, "HDP-R230")["relations"].__setitem__(0, {"type": "depends-on",
                                                                                       "target": "HDP-R002"}))]},
        err="xd:")
    add("P reversed relation", p3, None,
        {"after": [hdp_edit(lambda d: (rec(d, "HDP-R230")["relations"].clear(),
                                       rec(d, "HDP-R001")["relations"].insert(0, {"type": "depends-on",
                                                                                  "target": "HDP-R230"})))]},
        err="xd: XD-7b-01 is recorded but HDP-R230 has no depends-on")
    add("P ledger row disappears between parts", p3, None,
        {"after": [_drop_xd("XD-7a-02", "artifacts/K1b/K1b.7c.md")]},
        err="xd: ['XD-7a-02'] in artifacts/K1b/K1b.7b.md are missing from artifacts/K1b/K1b.7c.md")
    add("P final reconciliation with an open ledger row", parts(4, "in-review"), None,
        {"after": [text_edit("artifacts/K1b/K1b.7e.md", "| citation-verified |", "| open |")]},
        err="xd: final reconciliation with rows still ['XD-7a-02'] open")
    add("P final reconciliation without its reconciliation section", parts(4, "in-review"), None,
        {"after": [text_edit("artifacts/K1b/K1b.7e.md", "## Source-wide reconciliation", "## Notes")]},
        err="has no 'Source-wide reconciliation' section")
    add("P final reconciliation leaves a row undisposed without rationale", parts(4, "in-review"), None,
        {"no_declared_change": True,
         "after": [text_edit("artifacts/K1b/K1b.7e.md", "synthetic: no later producer", "—")]},
        err="xd: XD-7a-01 is unsupported without a rationale")
    return C


def _blank_digest(dst, part, value="—"):
    p = os.path.join(dst, "K1b", "TRACKER.md")
    out = []
    for l in read(p).split("\n"):
        if l.startswith(f"| {part} | ") and l.count("|") == 5:
            c = l.split("|")
            c[4] = f" {value} "
            l = "|".join(c)
        out.append(l)
    open(p, "w", encoding="utf-8").write("\n".join(out))


def _drop_xd(xid, only=None):
    def f(dst):
        d = os.path.join(dst, "artifacts", "K1b")
        for n in sorted(os.listdir(d)):
            if n.startswith("K1b.7") and n != "K1b.7.md" and (only is None or os.path.join("artifacts/K1b", n) == only):
                path = os.path.join(d, n)
                keep = [l for l in read(path).split("\n") if not l.startswith(f"| {xid} |")]
                open(path, "w", encoding="utf-8").write("\n".join(keep))
    return f


# README §6 rule 11: the accepted PLAN reopened after K1b.1 and K1b.2 were accepted and K1b.3 exposed a planning defect
PLAN_REPAIR_EX = {"tokens": {"PLAN": "reopened"}, "partial": ["K1b.3"]}


def plan_repair_state(**kw):
    return upto(2, "changes-requested", **{"PLAN": "changes-requested", **kw})


def plan_repair_reviews(plan_extra=(), **extra):
    st = plan_repair_state()
    return rv(st, **{"PLAN": ["accepted", "reopened"] + list(plan_extra), "K1b_3": ["blocker confirmed"], **extra})


def state_controls():
    """(name, states, reviews, extras, expected diagnostic prefix or None for a valid state, expected next action)."""
    C = []
    add = lambda name, st, rvs=None, ex=None, err=None, nxt=None: C.append((name, st, rvs, ex, err, nxt))
    R = lambda *ids: {"tokens": {i: "reopened" for i in ids}}
    blk = lambda b="K1b.3", **more: dict({"tokens": {b: BLOCKER_TOKEN}}, **more)
    # F3: serial order and reopening
    add("F3 K1b.1 queued, K1b.2 accepted (linked review, records), K1b.3 ready",
        upto(0, K1b_2="accepted", K1b_3="ready"), err="serial:")
    add("F3 K1b.1 queued, K1b.2 changes-requested", upto(0, K1b_2="changes-requested"), err="serial:")
    add("F3 K1b.1 awaiting-decision, K1b.2 in review", upto(0, "awaiting-decision", K1b_2="in-review"), err="serial:")
    add("F3 acceptance with a missing review file", upto(3), rv(upto(3), K1b_3=[]), err="accept:")
    add("F3 acceptance with an unlinked review", upto(3), None, {"unlinked": ["K1b.2"]}, err="accept:")
    add("F3 acceptance whose last verdict is not accepted", upto(3), rv(upto(3), K1b_2=["accepted", "changes-requested"]),
        err="accept:")
    s = upto(0, "changes-requested", K1b_2="accepted")
    add("F3 never-accepted predecessor labelled reopened", s, rv(s), R("K1b.1"), err="reopen:")
    add("F3 predecessor labelled reopened with an empty review file", s, rv(s, K1b_1=[]), R("K1b.1"), err="reopen:")
    s = upto(4, "in-review", K1b_2="changes-requested")
    add("F3 legitimate reopening of K1b.2 after four acceptances (K1b.3, K1b.4 stay accepted, K1b.5 finishes)", s,
        rv(s, K1b_2=["accepted", "reopened"]), R("K1b.2"), nxt="repair K1b.2")
    s = upto(5, K1b_2="changes-requested", K1b_4="changes-requested")
    r2 = rv(s, K1b_2=["accepted", "reopened"], K1b_4=["accepted", "reopened"])
    add("F3 two required repairs: only the earliest (K1b.2) is eligible", s, r2, R("K1b.2", "K1b.4"),
        nxt="repair K1b.2")
    add("F3 later repair (K1b.4) claimed while the earlier one waits", dict(s, **{"K1b.4": "in-progress"}), r2,
        R("K1b.2", "K1b.4"), err="repair-order:")
    s = upto(7, "changes-requested", K1b_3="changes-requested")
    add("F3 reopening during consolidation: K1b.3 repaired before K1b.8", s,
        rv(s, K1b_3=["accepted", "reopened"], K1b_8=["reopened"]), R("K1b.3"), nxt="repair K1b.3")
    add("F3 consolidation claimed while K1b.3 is reopened", dict(s, **{"K1b.8": "in-progress", "K1b": "in-progress"}),
        rv(s, K1b_3=["accepted", "reopened"], K1b_8=["changes-requested"]), R("K1b.3"), err="consolidation:")
    s = upto(7, "changes-requested")
    add("F3 K1b.3 re-accepted, consolidation resumes", s,
        rv(s, K1b_3=["accepted", "reopened", "accepted"], K1b_8=["changes-requested"]), R("K1b.3"),
        nxt="repair K1b.8")
    add("F3 premature parent acceptance", dict(upto(7, "in-review"), K1b="accepted"), err="parent:")
    add("F3 premature K1c (parent in review)", upto(7, "in-review", K1c="ready"), err="k1c:")
    add("F3 K1b.8 ready while K1b.6 is only in review", upto(5, "in-review", K1b_8="ready"), err="serial:")
    add("F3 normal completion: K1b.8 accepted, K1c ready", upto(7, "accepted", K1c="ready"),
        nxt="K1b complete: continue with K1c at top level")
    # F2: blocker handoff and methodology repair
    add("F2 blocker before any records file exists", upto(2, "in-review"), None, blk(),
        nxt="review K1b.3 (blocker confirmation)")
    add("F2 blocker after partial work (records file present)", upto(2, "in-review"), None, blk(partial=["K1b.3"]),
        nxt="review K1b.3 (blocker confirmation)")
    add("F2 blocker submission without its Blocker section", upto(2, "in-review"), None,
        blk(no_blocker_section=["K1b.3"]), err="blocker:")
    add("F2 blocker submission without a Recovery field", upto(2, "in-review"), None,
        blk(blocker_fields={"K1b.3": {"Recovery": ""}}), err="blocker:")
    add("F2 blocker section naming another source", upto(2, "in-review"), None,
        blk(blocker_fields={"K1b.3": {"Source": "`GERD-Pregnancy-Care-Pathway.txt`"}}), err="blocker:")
    add("F2 completed submission without its records file", upto(2, "in-review"), None, {"no_records": ["K1b.3"]},
        err="files:")
    add("F2 blocked submission marked accepted", upto(3), None, blk(), err="accept:")
    add("F2 blocked batch unlocking its successor", upto(2, "in-review", K1b_4="ready"), None, blk(), err="serial:")
    add("F2 K1b.8 blocker submission (no outputs yet)", upto(7, "in-review"), None, blk("K1b.8"),
        nxt="review K1b.8 (blocker confirmation)")
    s = upto(2, "changes-requested", K1a="changes-requested")
    r9 = rv(s, K1b_3=["blocker confirmed"])
    add("F2 blocker confirmed as a method defect: the K1a repair has priority", s, r9,
        nxt="repair K1a (top-level, priority)")
    add("F2 batch claimed while K1a is under repair", dict(s, **{"K1b.3": "in-progress"}), r9, err="state:")
    add("F2 blocker rejected: the batch resumes", upto(2, "changes-requested"),
        rv(upto(2, "changes-requested"), K1b_3=["blocker rejected"]), nxt="repair K1b.3")
    add("F2 method-lock failure while K1a is accepted", upto(2), None,
        {"after": [append("artifacts/K1/PROTOCOL.md", "\nunreviewed edit\n")]}, err="lock:")
    add("F2 source-hash failure", upto(2), None,
        {"after": [lambda d: open(os.path.join(os.path.dirname(d), "corpus", "UTI_Pregnancy_Care_Pathway.txt"),
                                  "a").write("tampered\n")]}, err="inventory:")
    s = upto(2, "changes-requested", K1b_1="changes-requested")
    add("F2 after K1a re-acceptance: affected K1b.1 reopened, unaffected K1b.2 kept, earliest repair first", s,
        rv(s, K1b_1=["accepted", "reopened"], K1b_3=["blocker confirmed"]), R("K1b.1"), nxt="repair K1b.1")
    s = upto(3, "ready")
    add("F2 recovery complete: K1b.1 and K1b.3 re-accepted, K1b.4 ready", s,
        rv(s, K1b_1=["accepted", "reopened", "accepted"], K1b_3=["blocker confirmed", "accepted"]), R("K1b.1"),
        nxt="claim K1b.4")
    # F2 remaining: reopening the accepted PLAN (README §6 rule 11)
    P, PR = plan_repair_state, PLAN_REPAIR_EX
    add("F2R initial planning: PLAN never accepted, K1b.1 returned", dict(base_state(), PLAN="changes-requested",
                                                                       **{"K1b.1": "changes-requested"}),
        {"PLAN": ["changes-requested"], "K1b.1": ["blocker confirmed"]}, err="state:")
    add("F2R reopening label without a prior PLAN acceptance", P(), plan_repair_reviews() | {"PLAN": ["changes-requested",
                                                                                                "reopened"]},
        PR, err="reopen: PLAN")
    add("F2R PLAN returned without a reopened verdict (changes-requested after acceptance)", P(),
        plan_repair_reviews() | {"PLAN": ["accepted", "changes-requested"]}, PR, err="reopen: PLAN")
    add("F2R reopened verdict without the row label", P(), plan_repair_reviews(), {"partial": ["K1b.3"]},
        err="state:")
    add("F2R confirmed planning blocker during K1b.1", upto(0, "changes-requested", PLAN="changes-requested"),
        {"PLAN": ["accepted", "reopened"], "K1b.1": ["blocker confirmed"]}, {"tokens": {"PLAN": "reopened"},
                                                                              "partial": ["K1b.1"]},
        nxt="repair PLAN")
    add("F2R paused owner decision preserved during PLAN repair", P(K1b_3="awaiting-decision"),
        plan_repair_reviews(), PR, nxt="repair PLAN")
    add("F2R paused submission preserved during PLAN repair", P(K1b_3="in-review"), plan_repair_reviews(), PR,
        nxt="repair PLAN")
    add("F2R new extraction claim during PLAN repair", P(K1b_3="accepted", K1b_4="in-progress"),
        plan_repair_reviews(K1b_3=["accepted"]), {"tokens": {"PLAN": "reopened"}}, err="plan-repair:")
    add("F2R successor promoted before PLAN re-acceptance", P(K1b_3="accepted", K1b_4="ready"),
        plan_repair_reviews(K1b_3=["accepted"]), {"tokens": {"PLAN": "reopened"}}, err="plan-repair:")
    add("F2R stopped batch repaired before PLAN (bypass)", P(K1b_3="in-progress"), plan_repair_reviews(), PR,
        err="plan-repair:")
    add("F2R PLAN repair and a batch claim at once", P(PLAN="in-progress", K1b_3="in-progress"),
        plan_repair_reviews(), PR, err="state: more than one")
    s7 = upto(7, "in-progress", PLAN="changes-requested")
    add("F2R consolidation started during PLAN repair", s7, rv(s7, PLAN=["accepted", "reopened"]),
        {"tokens": {"PLAN": "reopened"}}, err="plan-repair:")
    s7 = upto(7, "accepted", PLAN="changes-requested")
    add("F2R consolidation accepted during PLAN repair", s7, rv(s7, PLAN=["accepted", "reopened"]),
        {"tokens": {"PLAN": "reopened"}}, err="plan-repair: K1b.8")
    add("F2R K1c ready during PLAN repair", dict(s7, K1c="ready"), rv(s7, PLAN=["accepted", "reopened"]),
        {"tokens": {"PLAN": "reopened"}}, err="k1c:")
    s = P(K1b_1="queued")
    add("F2R invalid prerequisite chain hidden by PLAN reopening (K1b.1 queued, K1b.2 accepted)", s,
        plan_repair_reviews() | {"K1b.1": []}, PR, err="serial:")
    s = upto(6, "changes-requested", PLAN="changes-requested")
    add("F2R README §8 amendment during K1b.7 after six acceptances", s,
        rv(s, PLAN=["accepted", "reopened"], K1b_7=["blocker confirmed"]), {"tokens": {"PLAN": "reopened"}},
        nxt="repair PLAN")
    # other state invariants
    s = upto(5, K1b_2="in-progress", K1b_6="in-progress")
    add("two rows in progress", s, rv(s, K1b_2=["accepted", "reopened"]), R("K1b.2"), err="state: more than one")
    add("batch active before planning acceptance", dict(base_state(), **{"K1b.1": "awaiting-decision"}),
        err="state:")
    add("records file before a claim", upto(1), None, {"extra_records": ["K1b.4"]}, err="files:")
    add("K1b.8 output before consolidation is claimed", upto(7, "ready"), None, {"extra_outputs8": True},
        err="consolidation:")
    add("K1b.8 in review without missing-information.md", upto(7, "in-review"), None, {"drop_output8": 1},
        err="consolidation:")
    add("K1b.8 in review without artifacts/K1b.md", upto(7, "in-review"), None, {"drop_output8": 0},
        err="consolidation:")
    add("skipped batch", upto(5, "skipped"), err="state:")
    return C


def sequences():
    """Complete transition sequences through a PLAN reopening, repair and re-acceptance (README §6 rule 11).
    Each step changes the previous state the way the named actor would; every step must check clean and give
    the expected --next action."""
    def step(label, want, st=None, verdict=None, token=None, partial=None, post=None):
        return (label, want, st or {}, verdict or {}, token or {}, partial, post)
    unaffected = lambda v: acc_now(v, "K1b.1") and acc_now(v, "K1b.2") and v["H"]["K1b.1"]["words"] == ["accepted"]
    B = [
        step("K1b.3 ready", "claim K1b.3"),
        step("executor claims K1b.3", "continue K1b.3 (active claim)", {"K1b.3": "in-progress"}),
        step("executor submits a planning blocker after partial work", "review K1b.3 (blocker confirmation)",
             {"K1b.3": "in-review"}, token={"K1b.3": BLOCKER_TOKEN}, partial="K1b.3"),
        step("reviewer confirms; reopens the accepted PLAN with a Reason", "repair PLAN",
             {"K1b.3": "changes-requested", "PLAN": "changes-requested"},
             {"K1b.3": "blocker confirmed", "PLAN": "reopened"}, {"K1b.3": None, "PLAN": "reopened"}, post=unaffected),
        step("executor claims the PLAN repair", "continue PLAN (active claim)", {"PLAN": "in-progress"}),
        step("executor submits the PLAN repair", "review PLAN", {"PLAN": "in-review"}),
        step("reviewer returns the PLAN repair once", "repair PLAN", {"PLAN": "changes-requested"},
             {"PLAN": "changes-requested"}),
        step("executor resubmits", "review PLAN", {"PLAN": "in-review"}),
        step("reviewer re-accepts PLAN (no batch affected)", "repair K1b.3", {"PLAN": "accepted"},
             {"PLAN": "accepted"}, post=unaffected),
        step("executor claims the K1b.3 repair", "continue K1b.3 (active claim)", {"K1b.3": "in-progress"}),
        step("executor completes K1b.3", "review K1b.3", {"K1b.3": "in-review"}),
        step("reviewer accepts K1b.3 and promotes K1b.4", "claim K1b.4", {"K1b.3": "accepted", "K1b.4": "ready"},
             {"K1b.3": "accepted"}, post=unaffected),
    ]
    A = [
        step("K1b.1 ready", "claim K1b.1"),
        step("executor claims K1b.1", "continue K1b.1 (active claim)", {"K1b.1": "in-progress"}),
        step("executor submits a planning blocker before any records", "review K1b.1 (blocker confirmation)",
             {"K1b.1": "in-review"}, token={"K1b.1": BLOCKER_TOKEN}),
        step("reviewer confirms; reopens PLAN", "repair PLAN", {"K1b.1": "changes-requested", "PLAN": "changes-requested"},
             {"K1b.1": "blocker confirmed", "PLAN": "reopened"}, {"K1b.1": None, "PLAN": "reopened"}),
        step("PLAN repair claimed", "continue PLAN (active claim)", {"PLAN": "in-progress"}),
        step("PLAN repair submitted", "review PLAN", {"PLAN": "in-review"}),
        step("PLAN re-accepted", "repair K1b.1", {"PLAN": "accepted"}, {"PLAN": "accepted"}),
        step("K1b.1 repair claimed", "continue K1b.1 (active claim)", {"K1b.1": "in-progress"}),
        step("K1b.1 completed", "review K1b.1", {"K1b.1": "in-review"}),
        step("K1b.1 accepted, K1b.2 promoted", "claim K1b.2", {"K1b.1": "accepted", "K1b.2": "ready"},
             {"K1b.1": "accepted"}),
    ]
    # C (rewritten for D-K1b-2): the single-batch K1b.7 claim/assessment/decision steps are history; the sequence
    # starts from the reopened PLAN and ends with the aggregate subdivided and K1b.7a the only eligible row.
    six = lambda v: all(acc_now(v, b) for b in WHOLE)
    C = [
        step("owner approved D-K1b-2; reviewer has reopened PLAN, K1b.7 blocker confirmed", "repair PLAN"),
        step("amendment claimed as a PLAN repair", "continue PLAN (active claim)", {"PLAN": "in-progress"}),
        step("amendment submitted", "review PLAN", {"PLAN": "in-review"}, post=six),
        step("amendment accepted: K1b.7 subdivided, K1b.7a promoted", "claim K1b.7a",
             {"PLAN": "accepted", "K1b.7": "subdivided", "K1b.7a": "ready"}, {"PLAN": "accepted"}, post=six),
    ]
    sub = lambda k: (lambda v: all(acc_now(v, b) for b in WHOLE + PARTS[:k]) and v["st"][AGG] == "subdivided")
    E = [
        step("K1b.7a ready", "claim K1b.7a"),
        step("K1b.7a claimed", "continue K1b.7a (active claim)", {"K1b.7a": "in-progress"}),
        step("K1b.7a submitted", "review K1b.7a", {"K1b.7a": "in-review"}),
        step("K1b.7a returned", "repair K1b.7a", {"K1b.7a": "changes-requested"}, {"K1b.7a": "changes-requested"}),
        step("K1b.7a repaired and resubmitted", "review K1b.7a", {"K1b.7a": "in-review"}),
        step("K1b.7a provisionally accepted, K1b.7b promoted", "claim K1b.7b",
             {"K1b.7a": "accepted", "K1b.7b": "ready"}, {"K1b.7a": "accepted"}, post=sub(1)),
        step("K1b.7b claimed", "continue K1b.7b (active claim)", {"K1b.7b": "in-progress"}),
        step("K1b.7b submitted", "review K1b.7b", {"K1b.7b": "in-review"}),
        step("K1b.7b provisionally accepted, K1b.7c promoted", "claim K1b.7c",
             {"K1b.7b": "accepted", "K1b.7c": "ready"}, {"K1b.7b": "accepted"}, post=sub(2)),
        step("K1b.7c claimed", "continue K1b.7c (active claim)", {"K1b.7c": "in-progress"}),
        step("K1b.7c submitted (declares an earlier-part addition)", "review K1b.7c", {"K1b.7c": "in-review"}),
        step("K1b.7c provisionally accepted, K1b.7d promoted", "claim K1b.7d",
             {"K1b.7c": "accepted", "K1b.7d": "ready"}, {"K1b.7c": "accepted"}, post=sub(3)),
        step("K1b.7d claimed", "continue K1b.7d (active claim)", {"K1b.7d": "in-progress"}),
        step("K1b.7d needs an owner decision", "wait: decision for K1b.7d", {"K1b.7d": "awaiting-decision"}),
        step("owner decides; K1b.7d resumes", "continue K1b.7d (active claim)", {"K1b.7d": "in-progress"}),
        step("K1b.7d submitted with a defect row against K1b.7b", "review K1b.7d", {"K1b.7d": "in-review"}),
        step("reviewer reopens K1b.7b on the K1b.7d evidence", "repair K1b.7b", {"K1b.7b": "changes-requested"},
             {"K1b.7b": "reopened"}, {"K1b.7b": "reopened"}),
        step("K1b.7b repair claimed", "continue K1b.7b (active claim)", {"K1b.7b": "in-progress"}),
        step("K1b.7b repair submitted", "review K1b.7b", {"K1b.7b": "in-review"}),
        step("K1b.7b re-accepted (revalidated); K1b.7d review resumes", "review K1b.7d", {"K1b.7b": "accepted"},
             {"K1b.7b": "accepted"}, {"K1b.7b": None}),
        step("K1b.7d provisionally accepted, K1b.7e promoted", "claim K1b.7e",
             {"K1b.7d": "accepted", "K1b.7e": "ready"}, {"K1b.7d": "accepted"}, post=sub(4)),
        step("K1b.7e claimed", "continue K1b.7e (active claim)", {"K1b.7e": "in-progress"}),
        step("K1b.7e submitted with the source-wide reconciliation", "review K1b.7e", {"K1b.7e": "in-review"}),
        step("reconciliation returned", "repair K1b.7e", {"K1b.7e": "changes-requested"},
             {"K1b.7e": "changes-requested"}),
        step("reconciliation repaired and resubmitted", "review K1b.7e", {"K1b.7e": "in-review"}),
        step("final source acceptance: K1b.7e and K1b.7 accepted in one review, K1b.8 promoted", "claim K1b.8",
             {"K1b.7e": "accepted", "K1b.7": "accepted", "K1b.8": "ready"},
             {"K1b.7e": "accepted", "K1b.7": "accepted"},
             post=lambda v: all(acc_now(v, b) for b in EXTRACT + PARTS)),
    ]
    D = [
        step("K1b.3 ready", "claim K1b.3"),
        step("reviewer reopens PLAN on new evidence; ready K1b.3 paused to queued", "repair PLAN",
             {"K1b.3": "queued", "PLAN": "changes-requested"}, {"PLAN": "reopened"}, {"PLAN": "reopened"}),
        step("PLAN repair claimed", "continue PLAN (active claim)", {"PLAN": "in-progress"}),
        step("PLAN repair submitted", "review PLAN", {"PLAN": "in-review"}),
        step("PLAN re-accepted; K1b.3 promoted again", "claim K1b.3", {"PLAN": "accepted", "K1b.3": "ready"},
             {"PLAN": "accepted"}),
    ]
    return [("A first extraction blocked", upto(0, "ready"), A), ("B after two acceptances", upto(2, "ready"), B),
            ("C D-K1b-2 amendment of the accepted PLAN", amend_state("changes-requested"), C,
             amend_reviews(), AGG_EX),
            ("D ready successor paused", upto(2, "ready"), D),
            ("E subdivided K1b.7 through its parts to final acceptance", parts(0, "ready"), E, prv(parts(0)), AGG_EX)]


def run_sequence(name, start, steps, reviews=None, ex=None):
    st, reviews, tokens, partial, ok = dict(start), reviews or rv(start), dict((ex or {}).get("tokens", {})), set(), True
    for n, (label, want, chg, verdict, token, part, post) in enumerate(steps):
        st.update(chg)
        st["K1b"] = derive_parent(st["K1b.8"])
        for i, w in verdict.items():
            reviews.setdefault(i, []).append(w)
        for i, t in token.items():
            tokens.pop(i, None) if t is None else tokens.__setitem__(i, t)
        if part:
            partial.add(part)

        def f(want=want, post=post):
            errs, v = in_fixture(st, {i: list(w) for i, w in reviews.items()},
                                 {"tokens": dict(tokens), "partial": sorted(partial)})
            good, detail = valid(errs, v, want)
            if good and post and not post(v):
                good, detail = False, "post-condition failed (unaffected acceptance evidence not preserved)"
            return good, detail
        ok &= run_control(f"sequence {name} step {n} {label}", f)
    return ok


def inv_row(name, **chg):
    def f(inv):
        hit = [r for r in inv if r["file"] == name]
        if not (len(hit) == 1):
            raise FixtureError(f"fixture: inventory row {name} not found")
        hit[0].update(chg)
        return inv
    return f


def text_edit(rel, old, new):
    def f(dst):
        p = os.path.join(dst, rel)
        t = read(p)
        if not (t.count(old) == 1):
            raise FixtureError(f"fixture: {old[:40]!r} occurs {t.count(old)} times in {rel}, expected once")
        open(p, "w", encoding="utf-8").write(t.replace(old, new))
    return f


def case_owner(cid, owner):
    def f(dst):
        p = os.path.join(dst, "CASES.md")
        out, hit = [], 0
        for l in read(p).split("\n"):
            if l.startswith(f"| {cid} |"):
                c = l.split("|")
                c[4] = f" {owner} "
                l, hit = "|".join(c), hit + 1
            out.append(l)
        if not (hit == 1):
            raise FixtureError(f"fixture: case row {cid} found {hit} times")
        open(p, "w", encoding="utf-8").write("\n".join(out))
    return f


def planning_controls():
    """Mutations of the planning content, each applied to a fresh valid fixture (lifecycle state 6)."""
    THY = "ea4a6cea16d84e8080f08a07af1665d18428c504431690f15ba5b4110f5d5737"
    gerd = lambda inv: inv + [dict(next(r for r in inv if r["file"].startswith("GERD")))]
    return [
        ("inventory hash differs from the manifest (prompt agrees)",
         {"inv_edits": [inv_row("hyperthyroidism-pregnancy-structured.txt", sha="0" * 64)],
          "after": [text_edit("K1b/prompts/K1b.1.md", THY, "0" * 64)]}, "hash differs from the manifest"),
        ("pilot reassigned for re-extraction",
         {"inv_edits": [inv_row("GBS-Pregnancy-Care-Plan.docx.txt", cap="extraction")]}, "accepted pilot"),
        ("design discussion assigned",
         {"inv_edits": [inv_row("time-acuity-reading-of-data.txt", cap="extraction", batch="K1b.7")]},
         "design discussion"),
        ("source missing from the inventory",
         {"inv_edits": [lambda inv: [r for r in inv if not r["file"].startswith("UTI")]]}, "manifest file UTI"),
        ("source listed twice", {"inv_edits": [gerd]}, "listed more than once"),
        ("duplicate prefix (prompt and README agree)",
         {"inv_edits": [inv_row("gestational-diabetes-care-plan.txt", prefix="THY")],
          "after": [text_edit("K1b/prompts/K1b.2.md", "- **Prefix:** `GDM`", "- **Prefix:** `THY`"),
                    text_edit("K1b/README.md", "| `GDM` |", "| `THY` |")]}, "prefix THY is not unique"),
        ("prefix equal to the pilot (prompt and README agree)",
         {"inv_edits": [inv_row("hyperthyroidism-pregnancy-structured.txt", prefix="GBS")],
          "after": [text_edit("K1b/prompts/K1b.1.md", "- **Prefix:** `THY`", "- **Prefix:** `GBS`"),
                    text_edit("K1b/README.md", "| `THY` |", "| `GBS` |")]}, "prefix GBS is not unique"),
        ("wrong line count", {"inv_edits": [inv_row("hyperthyroidism-pregnancy-structured.txt", lines="320")]},
         "line count"),
        ("records path not the K1 path",
         {"inv_edits": [inv_row("UTI_Pregnancy_Care_Pathway.txt", records="artifacts/K1b/x.json")]},
         "records path must be"),
        ("prompt hash disagrees", {"after": [text_edit("K1b/prompts/K1b.3.md", "f8b6ed55c0b5", "f8b6ed55c0b6")]},
         "SHA-256"),
        ("prompt prefix disagrees",
         {"after": [text_edit("K1b/prompts/K1b.4.md", "- **Prefix:** `GERD`", "- **Prefix:** `GRD`")]}, "Prefix"),
        ("bypass: K1b.3 requires K1b.1", {"requires": {"K1b.3": ["K1b.1"]}}, "(no bypass)"),
        ("cycle: K1b.1 requires K1b.2", {"requires": {"K1b.1": ["K1b.2"]}}, "(no bypass)"),
        ("consolidation without K1b.7", {"requires": {"K1b.8": EXTRACT[:6]}}, "(no bypass)"),
        ("missing prompt", {"after": [lambda d: os.remove(os.path.join(d, "K1b/prompts/K1b.5.md"))]}, "prompts:"),
        ("prompt drops a case contribution",
         {"after": [text_edit("K1b/prompts/K1b.6.md", "- **Contributes to:** K-012, K-013, K-014",
                              "- **Contributes to:** K-012, K-013")]}, "Contributes to"),
        ("consolidation prompt drops missing-information.md",
         {"after": [text_edit("K1b/prompts/K1b.8.md", ", `artifacts/K1/missing-information.md`\n", "\n")]},
         "prompts/K1b.8: Artifact"),
        ("method file changed while K1a accepted (unauthorized K1a method change)",
         {"after": [append("artifacts/K1/records.schema.md", "x\n")]}, "lock:"),
        ("case owner changed", {"after": [case_owner("K-013", "K1c")]}, "CASES: K-013"),
        ("original K1b criterion removed",
         {"after": [text_edit("prompts/K1b.md", "Missing-information catalogue present (K-014).",
                              "Missing-information catalogue optional (K-014).")]}, "original acceptance criterion"),
        ("owner authorization missing", {"after": [text_edit("DECISIONS.md", "| D-K1b-1 |", "| D-K1b-0 |")]},
         "D-K1b-1"),
        ("README table disagrees", {"after": [text_edit("K1b/README.md", "| `UTI` |", "| `UT` |")]}, "README:"),
        ("unexpected records file", {"after": [append("artifacts/K1/records/notes.json", "{}\n")]},
         "unexpected file"),
        ("batch row missing", {"drop_rows": ["K1b.5"]}, "tracker: batch rows"),
        # K1b.7 parts (D-K1b-2, README §8.1)
        ("part row missing", {"drop_rows": ["K1b.7c"]}, "tracker: batch rows"),
        ("part bypasses its predecessor (K1b.7c requires K1b.7a)", {"requires": {"K1b.7c": ["K1b.7a"]}}, "(no bypass)"),
        ("first part bypasses K1b.6", {"requires": {"K1b.7a": ["K1b.5"]}}, "(no bypass)"),
        ("aggregate does not require every part", {"requires": {"K1b.7": PARTS[:4]}}, "(no bypass)"),
        ("consolidation does not require the aggregate", {"requires": {"K1b.8": WHOLE}}, "(no bypass)"),
        ("part prompt range disagrees with the ledger",
         {"after": [text_edit("K1b/prompts/K1b.7b.md", "- **Lines:** 383–550", "- **Lines:** 383–551")]}, "Lines"),
        ("part prompt record block disagrees with the ledger",
         {"after": [text_edit("K1b/prompts/K1b.7d.md", "- **Record IDs:** `HDP-R1400–HDP-R2299`",
                              "- **Record IDs:** `HDP-R1401–HDP-R2299`")]},
         "Record IDs"),
        ("part prompt names the superseded method",
         {"after": [text_edit("K1b/prompts/K1b.7a.md", "- **Method:** PROTOCOL.md r3, `k1-records/3`",
                              "- **Method:** PROTOCOL.md r2, `k1-records/2`")]}, "Method must name PROTOCOL.md r3"),
        ("part prompt drops a case contribution",
         {"after": [text_edit("K1b/prompts/K1b.7e.md", "- **Contributes to:** K-012, K-013, K-014",
                              "- **Contributes to:** K-012, K-014")]}, "Contributes to"),
        ("part prompt missing", {"after": [lambda d: os.remove(os.path.join(d, "K1b/prompts/K1b.7d.md"))]},
         "prompts:"),
        ("README table lacks a part row",
         {"after": [text_edit("K1b/README.md", "| [K1b.7c](prompts/K1b.7c.md) | `hypertensive-disorders-pregnancy-care-"
                              "pathway.txt` | `HDP` |\n", "")]}, "README: batch table"),
        ("owner approval of the subdivision missing",
         {"after": [text_edit("DECISIONS.md", "| D-K1b-2 |", "| D-K1b-X |")]}, "D-K1b-2"),
        ("parts ledger row missing",
         {"after": [lambda d: _drop_ledger_row(d, "K1b.7e")]}, "parts: ledger rows"),
    ]


def _drop_ledger_row(dst, part):
    p = os.path.join(dst, "K1b", "TRACKER.md")
    keep = [l for l in read(p).split("\n") if not (l.startswith(f"| {part} |") and l.count("|") == 5)]
    open(p, "w", encoding="utf-8").write("\n".join(keep))


def scope_controls():
    hdp = "artifacts/K1/records/hypertensive-disorders-pregnancy-care-pathway.json"
    rec = {"K1b.3": "artifacts/K1/records/UTI_Pregnancy_Care_Pathway.json",
           "K1b.4": "artifacts/K1/records/GERD-Pregnancy-Care-Pathway.json", AGG: hdp, **{q: hdp for q in PARTS}}

    def D(item, changed, present=None, rows=None, top=(), lock=False, inventory=False, state="in-review",
          blocked=False, ledger=None, struct=()):
        return {"item": item, "changed": changed, "present": set(changed if present is None else present),
                "rows": [item] if rows is None else rows, "top": list(top), "lock": lock, "inventory": inventory,
                "recpath": rec, "state": state, "blocked": blocked,
                "ledger": ([item] if item in PARTS else []) if ledger is None else ledger, "struct": list(struct)}
    part = [hdp, "artifacts/K1b/K1b.7b.md", "K1b/TRACKER.md"]
    ext = [rec["K1b.3"], "artifacts/K1b/K1b.3.md", "K1b/TRACKER.md"]
    con = OUTPUTS8 + ["K1b/TRACKER.md", "TRACKER.md"]
    return [
        ("valid planning repair (many files)",
         D("PLAN", ["K1b/README.md", "K1b/EXECUTE.md", "K1b/REVIEW.md", "K1b/check-batches.py", "K1b/prompts/K1b.8.md",
                    "K1b/ARTIFACT-TEMPLATE.md", "K1b/TRACKER.md", "artifacts/K1b/PLAN.md", "TRACKER.md", "EXECUTE.md",
                    "REVIEW.md"], top=["K1b"], inventory=True), None),
        ("valid extraction", D("K1b.3", ext), None),
        ("valid extraction repair round (records unchanged but present)",
         D("K1b.3", ["artifacts/K1b/K1b.3.md", "K1b/TRACKER.md"], present=ext), None),
        ("valid blocked extraction (no records)", D("K1b.3", ext[1:], blocked=True), None),
        ("valid consolidation with both outputs", D("K1b.8", con, top=["K1b"]), None),
        ("valid blocked consolidation (artifact only)", D("K1b.8", [OUTPUTS8[0], "K1b/TRACKER.md", "TRACKER.md"],
                                                          top=["K1b"], blocked=True), None),
        ("consolidation modifies an accepted records file", D("K1b.8", con + [rec["K1b.4"]], top=["K1b"]),
         "which it does not own"),
        ("consolidation modifies the pilot records", D("K1b.8", con + [PILOT[1]], top=["K1b"]), "K1a method file"),
        ("consolidation missing missing-information.md", D("K1b.8", [OUTPUTS8[0], "K1b/TRACKER.md", "TRACKER.md"],
                                                            top=["K1b"]), "lacks required output " + OUTPUTS8[1]),
        ("consolidation changes an extraction row", D("K1b.8", con, rows=["K1b.8", "K1b.3"], top=["K1b"]),
         "row K1b.3"),
        ("extraction modifies another batch's records", D("K1b.3", ext + [rec["K1b.4"]]), "which it does not own"),
        ("extraction changes the accepted K1a method", D("K1b.3", ext + ["artifacts/K1/PROTOCOL.md"]),
         "K1a method file"),
        ("planning changes the accepted K1a method", D("PLAN", ["K1b/README.md", "artifacts/K1/check-records.py"]),
         "K1a method file"),
        ("planning edits case ownership", D("PLAN", ["K1b/README.md", "CASES.md"]), "may not change CASES.md"),
        ("extraction changes another batch row", D("K1b.3", ext, rows=["K1b.3", "K1b.4"]), "row K1b.4"),
        ("extraction changes the parent row", D("K1b.3", ext + ["TRACKER.md"], top=["K1b"]), "may not change TRACKER.md"),
        ("extraction changes the method-lock table", D("K1b.3", ext, lock=True), "method-lock"),
        ("extraction changes the inventory", D("K1b.3", ext, inventory=True), "source inventory"),
        ("completed extraction without its records", D("K1b.3", ext[1:]), "lacks required output " + rec["K1b.3"]),
        ("executor edits a review record", D("K1b.3", ext + ["reviews/K1b/K1b.2.md"]), "reviewer only"),
        ("change outside the composition pack", D("PLAN", ["K1b/README.md", "../libs/pathway-language/src/x.ts"]),
         "may not change ../libs"),
        # K1b.7 parts (README §6.1, §8.1)
        ("valid part extraction (cumulative file, own artifact, own row and ledger row)", D("K1b.7b", part), None),
        ("valid blocked part submission (no records change)", D("K1b.7b", part[1:], blocked=True, ledger=[]), None),
        ("valid planning amendment changing Requires and ledger rows", D("PLAN", ["K1b/TRACKER.md"],
                                                                        ledger=list(PARTS), struct=[AGG]), None),
        ("part changes another part's ledger row", D("K1b.7b", part, ledger=["K1b.7b", "K1b.7a"]),
         "parts ledger row of K1b.7a"),
        ("part changes the aggregate row", D("K1b.7b", part, rows=["K1b.7b", AGG]), "row K1b.7"),
        ("part changes the aggregate artifact", D("K1b.7b", part + ["artifacts/K1b/K1b.7.md"]),
         "may not change artifacts/K1b/K1b.7.md"),
        ("part changes an earlier part's artifact", D("K1b.7b", part + ["artifacts/K1b/K1b.7a.md"]),
         "may not change artifacts/K1b/K1b.7a.md"),
        ("part changes a Requires cell", D("K1b.7b", part, struct=["K1b.7c"]), "Requires of batch tracker row K1b.7c"),
        ("part submission without its records", D("K1b.7b", part[1:]), "lacks required output " + hdp),
        ("part modifies another source's records", D("K1b.7b", part + [rec["K1b.4"]]), "which it does not own"),
        ("planning amendment sets a part ready (reviewer only)", D("PLAN", ["K1b/TRACKER.md"], rows=["PLAN", "K1b.7a"]),
         "row K1b.7a"),
    ]


def truncate(d, end, keep_forward_relations=False):
    """A synthetic partial file: an accepted records file cut after the coverage segment that ends at line end.
    Relations to records that start after end are dropped, as README §8.1.4 case 2 requires of a partial file
    (the later part adds them as declared earlier-part changes)."""
    if not (end in [c["lines"][1] for c in d["coverage"]]):
        raise FixtureError(f"fixture: no coverage segment ends at {end}")
    out = json.loads(json.dumps(d))
    out["coverage"] = [c for c in out["coverage"] if c["lines"][1] <= end]
    out["requirements"] = [r for r in out["requirements"] if r["source"]["lines"][0] <= end]
    keep = {r.get("group") for r in out["requirements"]}
    out["groups"] = [g for g in out.get("groups", []) if g["id"] in keep]
    ids = {r["id"] for r in out["requirements"]}
    if not keep_forward_relations:
        for r in out["requirements"]:
            r["relations"] = [x for x in r.get("relations", []) if x.get("target") in ids]
    return out


def forward_citations(d, end):
    return {(r["id"], c["id"], tuple(c["source"]["lines"])) for r in d["requirements"] for c in r.get("conditions", [])
            if c.get("source", {}).get("lines", [0])[1] > end}


def partial_controls():
    """--partial classification on truncated accepted records of other sources (never HDP extraction)."""
    R = os.path.join(PACK, "artifacts", "K1", "records")
    sources = {"pregnancy-prior-uterine-surgery-care-pathway.json": 300, "GERD-Pregnancy-Care-Pathway.json": 282,
               "UTI_Pregnancy_Care_Pathway.json": 281}
    nl = lambda name: int(next(r["lines"] for r in load(PACK)["inv"] if r["records"].endswith(name)))
    C = []
    if any(not os.path.exists(os.path.join(R, name)) or read(R, name).strip() == "{}" for name in sources):
        # a generated fixture pack (--lifecycle) holds stub or no records; the controls run in the real pack only
        return [("skipped in a generated fixture pack (stub or absent records); run in the real pack",
                 lambda: (True, "fixture"))]

    def run(name, mutate, end_of, forward_of, final=False, want=None):
        def f():
            tmp = tempfile.mkdtemp()
            try:
                d = json.load(open(os.path.join(R, name), encoding="utf-8"))
                cut = mutate(d)
                path = os.path.join(tmp, name)
                json.dump(cut, open(path, "w", encoding="utf-8"), ensure_ascii=False)
                E = classify_file(path, end_of, nl(name), forward_of(cut), final)
                return (not E, E[:2] or "") if want is None else expect(E, want)
            finally:
                shutil.rmtree(tmp)
        return f
    for name, end in sources.items():
        cut = lambda d, end=end: truncate(d, end)
        fw = lambda d, end=end: forward_citations(d, end)
        if name.startswith("UTI"):
            # UTI records before 281 carry relations to later records; dropping a deferred relation without the
            # pattern it implies leaves an unsupported pattern, which the accepted checker rejects (§8.1.3: the
            # relation and its pattern are added together by the later part)
            C.append((f"{name} cut at {end}: deferred relation without its pattern is rejected",
                      run(name, cut, end, fw, want="records: accepted checker: E-PATTERN")))
        else:
            C.append((f"{name} cut at {end}: only the permitted diagnostics", run(name, cut, end, fw)))
        C.append((f"{name} cut at {end}: full accepted checker fails (partial success never hides it)",
                  run(name, cut, end, fw, final=True, want="records: accepted checker: E-COVER")))
        C.append((f"{name} uncut: full accepted checker passes", run(name, lambda d: d, end, lambda d: set(), True)))
        C.append((f"{name} cut at {end}, ledger claims a later boundary: coverage-end mismatch",
                  run(name, cut, end + 1, fw, want="records: coverage does not end exactly")))
        C.append((f"{name} cut at {end} with a broken excerpt: the defect is not masked",
                  run(name, lambda d, end=end: dict(truncate(d, end), requirements=[
                      dict(r, source=dict(r["source"], excerpt="not in the source")) if k == 0 else r
                      for k, r in enumerate(truncate(d, end)["requirements"])]), end, fw,
                      want="records: accepted checker: E-")))
    name, end = "pregnancy-prior-uterine-surgery-care-pathway.json", 300
    C.append(("relation to a not-yet-extracted record is not permitted in a partial file (case 2 defers it)",
              run("UTI_Pregnancy_Care_Pathway.json", lambda d: truncate(d, 281, True), 281,
                  lambda d: forward_citations(d, 281), want="records: accepted checker: E-REF")))
    C.append(("forward citation beyond the boundary without a ledger row is not permitted",
              run(name, lambda d: truncate(d, end), end, lambda d: set(), want="records: accepted checker: E-EXCLUDED")))
    return C


# ---------- PLAN repair 4 (review F1-F5): regression controls ----------

def edit_table(rel, heading, fn):
    """A fixture hook that rewrites the rows (lists of cell strings) of the table under '## heading' in rel."""
    def f(dst):
        p = os.path.join(dst, rel)
        if not os.path.exists(p):
            raise FixtureError(f"fixture: {rel} does not exist")
        L = read(p).split("\n")
        h = [k for k, l in enumerate(L) if l.strip() == f"## {heading}"]
        if len(h) != 1:
            raise FixtureError(f"fixture: heading '{heading}' found {len(h)} times in {rel}")
        k = h[0] + 1
        while not L[k].startswith("|"):
            k += 1
        a = k + 2
        b = a
        while b < len(L) and L[b].startswith("|"):
            b += 1
        rows = [[c.strip() for c in l.strip().strip("|").split("|")] for l in L[a:b]]
        rows = fn(rows)
        L[a:b] = ["| " + " | ".join(r) + " |" for r in rows]
        open(p, "w", encoding="utf-8").write("\n".join(L))
    return f


def xd_hook(parts_, xid, new_id=None, add=None, drop=False, **cells):
    """Edit (or duplicate as new_id, or drop) row xid of the cross-part ledger in each listed part's artifact;
    add: append a new row given as a dict of cells. Keyword cells use '_' for ' ' (Origin_record=...)."""
    cells = {k.replace("_", " "): v for k, v in cells.items()}
    hooks = []
    for p in parts_:
        def fn(rows, p=p):
            if add is not None:
                return rows + [[dict({c: "—" for c in XD_COLS}, **add)[c] for c in XD_COLS]]
            hit = [k for k, r in enumerate(rows) if r[0] == xid]
            if len(hit) != 1:
                raise FixtureError(f"fixture: row {xid} found {len(hit)} times in {p}")
            if drop:
                return rows[:hit[0]] + rows[hit[0] + 1:]
            r = list(rows[hit[0]])
            for c, val in cells.items():
                r[XD_COLS.index(c)] = val
            if new_id:
                r[0] = new_id
                return rows[:hit[0] + 1] + [r] + rows[hit[0] + 1:]
            rows[hit[0]] = r
            return rows
        hooks.append(edit_table(artifact_path(p), "Cross-part dependencies", fn))
    return hooks


def table_rows(part, heading, rows):
    return edit_table(artifact_path(part), heading, lambda _: [list(r) for r in rows])


def ledger_digest(dst, part):
    return load(dst)["parts"][part]["digest"]


def set_digest(part, value):
    """Write a historical ledger digest (the value recorded when the part was submitted)."""
    def f(dst):
        path = os.path.join(dst, "K1b", "TRACKER.md")
        out = []
        for l in read(path).split("\n"):
            c = l.split("|")
            if len(c) == 6 and c[1].strip() == part:
                c[4] = f" {value} "
                l = "|".join(c)
            out.append(l)
        open(path, "w", encoding="utf-8").write("\n".join(out))
    return f


def in_fixture_with(st, rvs, ex, fn):
    """Build a fixture, then call fn(dst) -> (ok, detail) inside it."""
    tmp = tempfile.mkdtemp()
    try:
        dst = build(os.path.join(tmp, "composition"), st, rvs, ex)
        return fn(dst)
    finally:
        shutil.rmtree(tmp)


def partial_ok(part, extent=None):
    def fn(dst):
        E, ctx, _ = partial_check(dst, part)
        good = not E and (extent is None or ctx["extent"] == extent)
        return good, (f"partial {part}: extent {ctx['extent']}, 0 errors" if good else
                      f"partial {part}: extent {ctx['extent']} (expected {extent}), errors {E[:3]}")
    return fn


def synth_at(rid, ln):
    src = next(r for r in load(PACK)["inv"] if r["batch"] == AGG)
    return synth_record(src, read(os.path.dirname(PACK), "corpus", src["file"]).split("\n"), rid, ln)


def D(rid, typ="depends-on"):
    return {"type": typ, "target": rid}


def add_rel(rid, target, typ="depends-on", pattern="dependent-decisions", note=None):
    def fn(d):
        r = rec(d, rid)
        r["relations"].append(dict(D(target, typ), **({"note": note} if note else {})))
        if pattern and pattern not in r["patterns"]:
            r["patterns"].append(pattern)
    return hdp_edit(fn)


def rename(old, new, refs=()):
    """Retire record old as new (same part, new ID from its block) and point refs [(record, type)] at new."""
    def fn(d):
        rec(d, old)["id"] = new
        for rid, typ in refs:
            for x in rec(d, rid)["relations"]:
                if x["type"] == typ and x["target"] == old:
                    x["target"] = new
    return hdp_edit(fn)


R4_TOK24 = {"tokens": {"PLAN": "reopened", "K1b.7b": "reopened"}}
CH_HEAD = "Earlier-part changes"
UP_HEAD = "Later-reference updates"
C701 = ["C-7c-01", "XD-7a-01", "HDP-R001", "relations", '`{"type": "depends-on", "target": "HDP-R600"}`']
C702 = ["C-7c-02", "XD-7a-01", "HDP-R001", "patterns", '`"dependent-decisions"`']


def repair4_controls():
    """(name, states, reviews, extras, part-or-None, expected error or None, expected next or None).
    part: run partial validation of that part inside the fixture instead of (as well as) the ordinary check."""
    C = []

    def add(name, st, ex=None, err=None, nxt=None, rvs=None, part=None, perr=None, extent=None):
        C.append((name, st, rvs if rvs is not None else prv(st), dict(AGG_EX, **(ex or {})), err, nxt, part, perr,
                  extent))
    a7 = artifact_path
    s0 = parts(0, "in-review")                                   # K1b.7a submitted
    s21 = parts(1, "in-review")                                  # 7a accepted, 7b submitted
    s3c = parts(2, "in-review")                                  # 7a, 7b accepted, 7c submitted (declared change)
    s25 = parts(4, "in-review")                                  # final reconciliation in review
    s24 = parts(3, "in-review", K1b_7b="changes-requested")      # 7b reopened, 7c accepted, 7d in review
    rv24 = prv(s24, K1b_7b=["accepted", "reopened"])
    later = PARTS[1:]
    # ---- F1: regions, extent, reopening (README §8.1.3, §8.1.5, §8.1.7)
    add("F1 initial K1b.7a submission (open forward citation)", s0, nxt="review K1b.7a", part="K1b.7a", extent=382)
    add("F1 initial K1b.7b submission", s21, nxt="review K1b.7b", part="K1b.7b", extent=550)
    add("F1 initial extraction with an unauthorized future record", s0,
        {"after": [hdp_edit(lambda d: d["requirements"].append(synth_at("HDP-R230", 384)))]},
        err="hdp: HDP-R230 cites lines of K1b.7b, which is queued")
    add("F1 initial extraction with unauthorized future coverage", s0,
        {"after": [hdp_edit(lambda d: d["coverage"].append({"lines": [383, 550], "disposition": "analyzed"}))]},
        err="hdp: coverage segment [383, 550] lies in K1b.7b, which is queued")
    s_one = parts(2, "in-review", K1b_7b="changes-requested")
    add("F1 earlier repair with one later part (7b reopened, 7c in review)", s_one,
        rvs=prv(s_one, K1b_7b=["accepted", "reopened"]), ex=R4_TOK24, nxt="repair K1b.7b", part="K1b.7b",
        extent=983)
    add("F1 earlier repair with multiple later parts (lifecycle 24: 7c accepted, 7d in review)", s24, rvs=rv24,
        ex=R4_TOK24, nxt="repair K1b.7b", part="K1b.7b", extent=1428)
    s_a = parts(1, "in-review", K1b_7a="changes-requested")
    add("F1 earlier repair with a later part in review (7a reopened, 7b in review)", s_a,
        rvs=prv(s_a, K1b_7a=["accepted", "reopened"]), ex={"tokens": {"PLAN": "reopened", "K1b.7a": "reopened"}},
        nxt="repair K1b.7a", part="K1b.7a", extent=550)
    s_ad = parts(3, None, K1b_7a="changes-requested")
    add("F1 earlier repair of a part carrying a declared addition (7a reopened, 7c accepted)", s_ad,
        rvs=prv(s_ad, K1b_7a=["accepted", "reopened"]), ex={"tokens": {"PLAN": "reopened", "K1b.7a": "reopened"}},
        nxt="repair K1b.7a", part="K1b.7a", extent=983)
    add("F1 earlier repair edits its own region with later parts unchanged", s24, rvs=rv24,
        ex=dict(R4_TOK24, after=[hdp_edit(lambda d: rec(d, "HDP-R231").update(statement="repaired statement"))]),
        nxt="repair K1b.7b", part="K1b.7b", extent=1428)
    upd = [["U-7b-01", "HDP-R1400", "depends-on", "HDP-R231", "HDP-R232"]]
    add("F1 later reference needing revalidation, pending while the repair is open", s24, rvs=rv24,
        ex=dict(R4_TOK24, after=[rename("HDP-R231", "HDP-R232", [("HDP-R1400", "depends-on")]),
                                 table_rows("K1b.7b", UP_HEAD, upd)]),
        nxt="repair K1b.7b", part="K1b.7b", extent=1428)
    add("F1 later reference changed without a declared update", s24, rvs=rv24,
        ex=dict(R4_TOK24, after=[rename("HDP-R231", "HDP-R232", [("HDP-R1400", "depends-on")])]),
        err="preserve: K1b.7d (in-review) region SHA-256")
    s_re = parts(3, "in-review")
    rvre = prv(s_re, K1b_7b=["accepted", "reopened", "accepted"])
    reup = [rename("HDP-R231", "HDP-R232", [("HDP-R1400", "depends-on")]), table_rows("K1b.7b", UP_HEAD, upd)]
    add("F1 later reference update after the repair is re-accepted: affected part not yet revalidated", s_re,
        rvs=rvre, ex={"before_digest": reup, "after": [pre_update_digest("K1b.7d")]},
        err="preserve: K1b.7d is in-review with a reference updated by the accepted repair of ['K1b.7b']")
    s_rv = parts(3, "changes-requested")
    add("F1 affected later part reopened for revalidation", s_rv,
        rvs=prv(s_rv, K1b_7b=["accepted", "reopened", "accepted"], K1b_7d=["changes-requested"]),
        ex={"before_digest": reup, "after": [pre_update_digest("K1b.7d")]}, nxt="repair K1b.7d")
    add("F1 affected later part revalidated and resubmitted (digest of the updated region)", s_re, rvs=dict(
        rvre, **{"K1b.7d": ["changes-requested"]}), ex={"before_digest": reup}, nxt="review K1b.7d",
        part="K1b.7d", extent=1428)
    add("F1 unauthorized edit of a later condition during an earlier repair", s24, rvs=rv24,
        ex=dict(R4_TOK24, after=[hdp_edit(lambda d: rec(d, "HDP-R600")["conditions"].append(
            {"id": "c9", "text": "x", "role": "indication", "scope": "unspecified", "temporal": False,
             "provenance": "explicit", "source": {"lines": [552, 552], "excerpt": "SECTION 4"}}))]),
        err="preserve: K1b.7c (accepted) region SHA-256")
    add("F1 deletion of a later record during an earlier repair", s24, rvs=rv24,
        ex=dict(R4_TOK24, after=[hdp_edit(lambda d: d["requirements"].remove(rec(d, "HDP-R1401")))]),
        err="preserve: K1b.7d (in-review) region SHA-256")
    add("F1 later ID changed during an earlier repair", s24, rvs=rv24,
        ex=dict(R4_TOK24, after=[rename("HDP-R1401", "HDP-R1402")]), err="preserve: K1b.7d (in-review) region SHA-256")
    add("F1 later part without a protected baseline during an earlier repair", s24, rvs=rv24,
        ex=dict(R4_TOK24, after=[set_digest("K1b.7c", "—")]), err="parts: K1b.7c is accepted but its ledger row has no region SHA-256")
    add("F1 later part's partial validation does not stand for its acceptance", parts(1, "in-progress"),
        ex={"partial": ["K1b.7b"]}, nxt="continue K1b.7b (active claim)")
    fin = upto(7, "ready")
    s_fr = dict(fin, **{"K1b.7b": "changes-requested", "K1b.7e": "changes-requested", "K1b.7": "subdivided",
                        "K1b.8": "queued"})
    s_fr["K1b"] = derive_parent(s_fr["K1b.8"])
    add("F1 reopening after complete acceptance: aggregate subdivided, 7e reopened, 7b repair keeps all parts", s_fr,
        rvs=prv(s_fr, K1b_7=["blocker confirmed", "accepted", "reopened"], K1b_7b=["accepted", "reopened"],
                K1b_7e=["accepted", "reopened"]),
        ex={"tokens": {"PLAN": "reopened", "K1b.7b": "reopened", "K1b.7e": "reopened", "K1b.7": "reopened"}},
        nxt="repair K1b.7b", part="K1b.7b", extent=1678)
    add("F1 successful reacceptance: the repaired part re-accepted, the later part's review resumes", s_re,
        rvs=prv(s_re, K1b_7b=["accepted", "reopened", "accepted"]), nxt="review K1b.7d", part="K1b.7d",
        extent=1428)
    # ---- F2: exact cross-part relationship matching (README §8.1.4)
    add("F2 relation without a note", s21, nxt="review K1b.7b")
    add("F2 relation with an optional note", s21,
        {"before_digest": [hdp_edit(lambda d: rec(d, "HDP-R230")["relations"][0].update(note="analyst note"))]},
        nxt="review K1b.7b")
    add("F2 unauthorized alteration of an accepted note", s3c,
        {"before_digest": [hdp_edit(lambda d: rec(d, "HDP-R230")["relations"][0].update(note="analyst note"))],
         "after": [hdp_edit(lambda d: rec(d, "HDP-R230")["relations"][0].update(note="changed note"))]},
        err="preserve: K1b.7b (accepted) region SHA-256")
    add("F2 duplicate dependency ID", s21, {"after": xd_hook(["K1b.7b"], "XD-7b-01", new_id="XD-7b-01")},
        err="xd: artifacts/K1b/K1b.7b.md: dependency ID XD-7b-01 appears 2 times")
    add("F2 two rows record the same relation", s21, {"after": xd_hook(["K1b.7b"], "XD-7b-01", new_id="XD-7b-02")},
        err="xd: ['XD-7b-01', 'XD-7b-02'] record the same relation HDP-R230 depends-on HDP-R001")
    add("F2 reversed relation", s21,
        {"after": xd_hook(["K1b.7b"], "XD-7b-01", Origin_record="HDP-R001", Target_record="HDP-R230")},
        err="xd: XD-7b-01 is recorded but HDP-R001 has no depends-on relation to HDP-R230")
    add("F2 wrong origin", s21, {"after": xd_hook(["K1b.7b"], "XD-7b-01", Origin_record="HDP-R231")},
        err="xd: XD-7b-01 is recorded but HDP-R231 has no depends-on relation to HDP-R001")
    add("F2 wrong target", s21, {"after": xd_hook(["K1b.7b"], "XD-7b-01", Target_record="HDP-R002")},
        err="xd: XD-7b-01 is recorded but HDP-R230 has no depends-on relation to HDP-R002")
    add("F2 wrong type", s21, {"after": xd_hook(["K1b.7b"], "XD-7b-01", Relation="follows")},
        err="xd: XD-7b-01 is recorded but HDP-R230 has no follows relation to HDP-R001")
    add("F2 recorded row without a relation", s21,
        {"before_digest": [hdp_edit(lambda d: rec(d, "HDP-R230").update(relations=[], patterns=[]))]},
        err="xd: XD-7b-01 is recorded but HDP-R230 has no depends-on relation to HDP-R001")
    add("F2 cross-part relation without a row", s21, {"before_digest": [add_rel("HDP-R231", "HDP-R002")]},
        err="xd: cross-part relation HDP-R231 depends-on HDP-R002 (K1b.7b -> K1b.7a) has no recorded row")
    add("F2 same-part relation recorded as cross-part", s21,
        {"before_digest": [add_rel("HDP-R231", "HDP-R230")],
         "after": xd_hook(["K1b.7b"], None, add={"ID": "XD-7b-02", "From part": "K1b.7b", "Kind": "relation",
                                                 "Source lines": "384", "Anchor record": "HDP-R231",
                                                 "Relation": "depends-on", "Evidence": "e", "Status": "recorded",
                                                 "Origin record": "HDP-R231", "Target record": "HDP-R230",
                                                 "Rationale": "r", "Gate": "K1b.7b"})},
        err="xd: XD-7b-02 is recorded as cross-part but HDP-R231 and HDP-R230 are both in K1b.7b")
    add("F2 carried-forward row missing", s25, {"after": xd_hook(["K1b.7d"], "XD-7b-01", drop=True)},
        err="xd: ['XD-7b-01'] in artifacts/K1b/K1b.7c.md are missing from artifacts/K1b/K1b.7d.md")
    add("F2 reused ID with unrelated evidence (identity replaced)", s25,
        {"after": xd_hook(PARTS[2:], "XD-7a-01", Evidence="unrelated evidence", Source_lines="1200",
                          Expected_target="an unrelated section")},
        err="xd: XD-7a-01 changes its identity field 'Source lines'")
    add("F2 legitimate resolution of an unknown target (XD-7a-01 recorded by K1b.7c)", s25, nxt="review K1b.7e")
    add("F2 resolution in the opposite direction from the candidate", s25,
        {"no_declared_change": True, "before_digest": [add_rel("HDP-R600", "HDP-R001")],
         "after": xd_hook(PARTS[2:], "XD-7a-01", Status="recorded", Origin_record="HDP-R600",
                          Target_record="HDP-R001", Rationale="resolved: K1b.7c depends on R001",
                          **{"Why not final": "—"})},
        nxt="review K1b.7e")
    add("F2 unsupported disposition", s25, {"no_declared_change": True}, nxt="review K1b.7e")
    add("F2 reading-dependent disposition", s25,
        {"no_declared_change": True, "after": xd_hook(["K1b.7e"], "XD-7a-01", Status="reading-dependent")},
        nxt="review K1b.7e")
    add("F2 final reconciliation with a duplicate row", s25,
        {"after": xd_hook(later, "XD-7b-01", new_id="XD-7b-02")},
        err="xd: ['XD-7b-01', 'XD-7b-02'] record the same relation")
    # ---- F3: exact earlier-part change authorization (README §8.1.3)
    add("F3 valid relation addition with its derived pattern", s3c, nxt="review K1b.7c")
    add("F3 relation where the derived pattern already exists", s3c,
        {"before_digest": [add_rel("HDP-R001", "HDP-R002"), table_rows("K1b.7c", CH_HEAD, [C701])]},
        nxt="review K1b.7c")
    add("F3 pattern already present declared as new", s3c,
        {"before_digest": [add_rel("HDP-R001", "HDP-R002")]},
        err="changes: artifacts/K1b/K1b.7c.md C-7c-02: 'dependent-decisions' is already derived on HDP-R001")
    xd7c = {"ID": "XD-7c-01", "From part": "K1b.7c", "Kind": "relation", "Source lines": "552",
            "Anchor record": "HDP-R601", "Relation": "depends-on", "Evidence": "e", "Status": "recorded",
            "Origin record": "HDP-R001", "Target record": "HDP-R601", "Rationale": "r", "Gate": "K1b.7c"}
    c703 = ["C-7c-03", "XD-7c-01", "HDP-R001", "relations", '`{"type": "depends-on", "target": "HDP-R601"}`']
    add("F3 two new relations producing one derived pattern", s3c,
        {"before_digest": [add_rel("HDP-R001", "HDP-R601")] + xd_hook(["K1b.7c"], None, add=xd7c)
         + [table_rows("K1b.7c", CH_HEAD, [C701, C702, c703])]},
        nxt="review K1b.7c")
    add("F3 the derived pattern declared twice", s3c,
        {"before_digest": [add_rel("HDP-R001", "HDP-R601")],
         "after": xd_hook(["K1b.7c"], None, add=xd7c) + [table_rows("K1b.7c", CH_HEAD, [
             C701, C702, c703, ["C-7c-04", "XD-7c-01", "HDP-R001", "patterns", '`"dependent-decisions"`']])]},
        err="changes: artifacts/K1b/K1b.7c.md C-7c-04: the same addition is declared twice")
    cn = ["C-7c-01", "XD-7a-01", "HDP-R001", "relations",
          '`{"type": "depends-on", "target": "HDP-R600", "note": "n"}`']
    add("F3 note on the new relation", s3c,
        {"before_digest": [hdp_edit(lambda d: rec(d, "HDP-R001")["relations"][0].update(note="n")),
                           table_rows("K1b.7c", CH_HEAD, [cn, C702])]}, nxt="review K1b.7c")
    add("F3 wrong record", s3c, {"after": [table_rows("K1b.7c", CH_HEAD, [
        ["C-7c-01", "XD-7a-01", "HDP-R002", "relations", C701[4]], C702])]},
        err="changes: artifacts/K1b/K1b.7c.md C-7c-01: HDP-R002 is not an endpoint of XD-7a-01's HDP-R001 depends-on "
            "HDP-R600")   # repair 5: was "its relation does not belong on HDP-R002" (same rejection, exact reason)
    add("F3 wrong target", s3c, {"after": [table_rows("K1b.7c", CH_HEAD, [
        C701[:4] + ['`{"type": "depends-on", "target": "HDP-R601"}`'], C702])]},
        err="changes: artifacts/K1b/K1b.7c.md C-7c-01: the added relation")
    add("F3 wrong direction (change on the later record)", s3c, {"after": [table_rows("K1b.7c", CH_HEAD, [
        ["C-7c-01", "XD-7a-01", "HDP-R600", "relations", '`{"type": "depends-on", "target": "HDP-R001"}`'], C702])]},
        err="changes: artifacts/K1b/K1b.7c.md C-7c-01: HDP-R600 is not a record of an earlier part")
    for nm, pat, want in (("unrelated derived pattern", "conditional-follow-up",
                           "C-7c-03: the accepted checker does not derive 'conditional-follow-up'"),
                          ("analyst pattern", "repeated-assessment",
                           'C-7c-03: "repeated-assessment" is not a derived pattern'),
                          ("wrong derived pattern (from another relation type)", "conflicting-recommendations",
                           "C-7c-03: the accepted checker does not derive 'conflicting-recommendations'")):
        add(f"F3 {nm}", s3c,
            {"before_digest": [hdp_edit(lambda d, pat=pat: rec(d, "HDP-R001")["patterns"].append(pat))],
             "after": [table_rows("K1b.7c", CH_HEAD, [C701, C702, ["C-7c-03", "XD-7a-01", "HDP-R001", "patterns",
                                                                   f'`"{pat}"`']])]},
            err=want)
    add("F3 borrowed dependency ID (review reproduction: repeated-assessment against XD-7b-01)", s21,
        {"before_digest": [hdp_edit(lambda d: rec(d, "HDP-R001")["patterns"].append("repeated-assessment"))],
         "after": [table_rows("K1b.7b", CH_HEAD, [["C-7b-01", "XD-7b-01", "HDP-R001", "patterns",
                                                   '`"repeated-assessment"`']])]},
        err="changes: artifacts/K1b/K1b.7b.md C-7b-01: HDP-R001 is the target of XD-7b-01's depends-on, which derives "
            "no pattern on its target")   # repair 5: was "XD-7b-01 records HDP-R230 depends-on HDP-R001" (target path)
    add("F3 borrowed dependency ID in the final state", s25,
        {"before_digest": [hdp_edit(lambda d: rec(d, "HDP-R001")["patterns"].append("repeated-assessment"))],
         "after": [table_rows("K1b.7b", CH_HEAD, [["C-7b-01", "XD-7b-01", "HDP-R001", "patterns",
                                                   '`"repeated-assessment"`']])]},
        err="changes: artifacts/K1b/K1b.7b.md C-7b-01: HDP-R001 is the target of XD-7b-01's depends-on, which derives "
            "no pattern on its target")   # repair 5: was "XD-7b-01 records HDP-R230 depends-on HDP-R001" (target path)
    add("F3 wrong declaring part", parts(3, "in-review"), {"after": [
        table_rows("K1b.7c", CH_HEAD, []),
        table_rows("K1b.7d", CH_HEAD, [["C-7d-01"] + C701[1:], ["C-7d-02"] + C702[1:]])]},
        err="changes: artifacts/K1b/K1b.7d.md C-7d-01: K1b.7d is not the part of XD-7a-01's other endpoint HDP-R600 "
            "and may not complete it")   # repair 5: was "...XD-7a-01's target" (either endpoint may be the earlier one)
    add("F3 duplicate change ID", s3c, {"after": [table_rows("K1b.7c", CH_HEAD, [C701, C702, C701])]},
        err="changes: artifacts/K1b/K1b.7c.md C-7c-01: duplicate change id")
    add("F3 nonexistent addition", s3c,
        {"before_digest": [hdp_edit(lambda d: rec(d, "HDP-R001").update(relations=[], patterns=[]))]},
        err="changes: artifacts/K1b/K1b.7c.md C-7c-01: the declared relation is not present exactly once")
    add("F3 existing relation declared as new (present at the earlier acceptance)", s3c,
        {"after": [lambda dst: set_digest("K1b.7a", acceptance_digest(load(dst)["hdp"], (1, 382))[0])(dst)]},
        err="preserve: K1b.7a (accepted) region SHA-256")
    add("F3 unauthorized condition edit on the earlier record", s3c,
        {"after": [hdp_edit(lambda d: rec(d, "HDP-R001")["conditions"][0].update(text="edited"))]},
        err="preserve: K1b.7a (accepted) region SHA-256")
    add("F3 statement edit on the earlier record", s3c,
        {"after": [hdp_edit(lambda d: rec(d, "HDP-R001").update(statement="edited"))]},
        err="preserve: K1b.7a (accepted) region SHA-256")
    add("F3 modality edit on the earlier record", s3c,
        {"after": [hdp_edit(lambda d: rec(d, "HDP-R001").update(modality="unspecified"))]},
        err="preserve: K1b.7a (accepted) region SHA-256")
    add("F3 removal of an earlier relation", s3c,
        {"before_digest": [add_rel("HDP-R002", "HDP-R001")],
         "after": [hdp_edit(lambda d: rec(d, "HDP-R002").update(relations=[], patterns=[]))]},
        err="preserve: K1b.7a (accepted) region SHA-256")
    add("F3 field other than relations or patterns", s3c,
        {"after": [table_rows("K1b.7c", CH_HEAD, [C701, C702, ["C-7c-03", "XD-7a-01", "HDP-R001", "statement",
                                                               '`"x"`']])]},
        err="changes: artifacts/K1b/K1b.7c.md C-7c-03: field 'statement'")
    # ---- F4: document identity (README §8.1.3)
    add("F4 correct identity", s21, nxt="review K1b.7b")
    for nm, fn, want in (
            ("missing member (protocol)", lambda d: d.pop("protocol"), "identity: protocol is None"),
            ("wrong schema and protocol (r2)", lambda d: d.update(schema="k1-records/2", protocol="PROTOCOL.md r2"),
             "identity: schema is 'k1-records/2'"),
            ("wrong protocol", lambda d: d.update(protocol="PROTOCOL.md r2"), "identity: protocol is 'PROTOCOL.md r2'"),
            ("correct schema, wrong protocol", lambda d: d.update(protocol="PROTOCOL.md r4"),
             "identity: protocol is 'PROTOCOL.md r4'"),
            ("wrong schema, correct protocol", lambda d: d.update(schema="k1-records/2"),
             "identity: schema is 'k1-records/2'"),
            ("wrong prefix", lambda d: d.update(idPrefix="XXX"), "identity: idPrefix is 'XXX'"),
            ("wrong source file", lambda d: d["source"].update(file="other.txt"), "identity: source is"),
            ("wrong source hash", lambda d: d["source"].update(sha256="0" * 64), "identity: source is")):
        add(f"F4 {nm}", s0, {"after": [hdp_edit(fn)]}, err=want)

    def xxx(dst):
        for rel in [os.path.join("artifacts", "K1", "records", "hypertensive-disorders-pregnancy-care-pathway.json")] \
                + [a7(p) for p in PARTS if os.path.exists(os.path.join(dst, a7(p)))]:
            p = os.path.join(dst, rel)
            s = read(p)
            open(p, "w", encoding="utf-8").write(s.replace("HDP-", "XXX-").replace('"idPrefix": "HDP"',
                                                                                    '"idPrefix": "XXX"'))
    add("F4 consistently replaced prefix", s0, {"after": [xxx]}, err="identity: idPrefix is 'XXX'")
    add("F4 consistently replaced prefix: record IDs", s0, {"after": [xxx]},
        err="identity: record id 'XXX-R001' does not use the pinned prefix HDP")

    def other_source(d):
        g = next(r for r in load(PACK)["inv"] if r["batch"] == "K1b.4")
        d["source"] = {"file": g["file"], "sha256": g["sha"]}
    add("F4 another valid corpus source substituted", s0, {"after": [hdp_edit(other_source)]},
        err="identity: source is")
    add("F4 header changed after provisional acceptance", s21,
        {"after": [hdp_edit(lambda d: d.update(protocol="PROTOCOL.md r2"))]},
        err="preserve: K1b.7a (accepted) region SHA-256")
    add("F4 header changed after final acceptance", fin,
        {"after": [hdp_edit(lambda d: d.update(schema="k1-records/2"))]},
        rvs=prv(fin, K1b_7=["blocker confirmed", "accepted"]), err="preserve: K1b.7a (accepted) region SHA-256")
    # ---- F5: forward citations (README §8.1.4)
    add("F5 open forward citation excuses exactly its E-EXCLUDED", s0, nxt="review K1b.7a", part="K1b.7a",
        extent=382)
    add("F5 another condition with an invalid citation is not excused", s0,
        {"before_digest": [hdp_edit(lambda d: rec(d, "HDP-R002")["conditions"].append(
            synth_condition(read(os.path.dirname(PACK), "corpus", "hypertensive-disorders-pregnancy-care-pathway.txt")
                            .split("\n"), 552)))]},
        err="records: accepted checker: E-EXCLUDED")
    for nm, kw in (("wrong record", {"Anchor_record": "HDP-R002"}), ("wrong condition", {"Anchor_condition": "c9"}),
                   ("wrong lines", {"Cited_lines": "385"})):
        add(f"F5 open forward citation naming the {nm}", s0, {"after": xd_hook(["K1b.7a"], "XD-7a-02", **kw)},
            err="xd: XD-7a-02 open forward citation names")
    add("F5 missing forward-citation row", s0, {"after": xd_hook(["K1b.7a"], "XD-7a-02", drop=True)},
        err="records: accepted checker: E-EXCLUDED")
    add("F5 premature verification", s0, {"after": xd_hook(["K1b.7a"], "XD-7a-02", Status="citation-verified",
                                                           Rationale="early")},
        err="xd: XD-7a-02 is citation-verified but lines 384 are not all analyzed")
    add("F5 open citation reaching a submitted part", s21, {"after": xd_hook(["K1b.7b"], "XD-7a-02", Status="open",
                                                                            Rationale="—")},
        err="xd: XD-7a-02 cites lines 384 of K1b.7b, which is submitted")
    add("F5 successful verification", s21, nxt="review K1b.7b", part="K1b.7b", extent=550)
    add("F5 citation into excluded material", s21,
        {"before_digest": [hdp_edit(lambda d: d.update(coverage=[
            d["coverage"][0], {"lines": [383, 385], "disposition": "excluded", "reason": "background", "note": "x"},
            {"lines": [386, 550], "disposition": "analyzed"}]))]},
        err="xd: XD-7a-02 is citation-verified but lines 384 are not all analyzed")
    add("F5 removed condition", s21, {"after": [hdp_edit(lambda d: rec(d, "HDP-R001").update(conditions=[]))]},
        err="xd: XD-7a-02 is citation-verified but HDP-R001 has no condition c1")
    add("F5 citation changed after verification", s21,
        {"after": [hdp_edit(lambda d: rec(d, "HDP-R001")["conditions"][0]["source"].update(lines=[385, 385]))]},
        err="xd: XD-7a-02 is citation-verified for lines 384 but the condition now cites [385, 385]")
    add("F5 citation-verified status on a relation", s21,
        {"after": xd_hook(["K1b.7b"], "XD-7b-01", Status="citation-verified")},
        err="xd: XD-7b-01 status 'citation-verified' is not a disposition of a relation obligation")
    add("F5 recorded status on a forward citation", s21,
        {"after": xd_hook(["K1b.7b"], "XD-7a-02", Status="recorded")},
        err="xd: XD-7a-02 status 'recorded' is not a disposition of a forward-citation obligation")
    add("F5 unresolved citation at final reconciliation", s25,
        {"after": xd_hook(later, "XD-7a-02", Status="open", Rationale="—")},
        err="xd: final reconciliation with rows still ['XD-7a-02'] open")
    add("F5 successful final with verified citations (full checker, nothing suppressed)", s25,
        nxt="review K1b.7e", part="K1b.7e", extent=1678)
    return C


def run_repair4(C, label="repair4"):
    ok = True
    for name, st, rvs, ex, err, nxt, part, perr, extent in C:
        def f(st=st, rvs=rvs, ex=ex, err=err, nxt=nxt, part=part, extent=extent):
            def inside(dst):
                errs, v = check(dst), load(dst)
                good, det = valid(errs, v, nxt) if err is None else expect(errs, err)
                if good and part:
                    g2, d2 = partial_ok(part, extent)(dst)
                    good, det = g2, f"{det}; {d2}"
                return good, det
            return in_fixture_with(st, rvs, ex, inside)
        ok &= run_control(f"{label} {name}", f)
    return ok


def digest_controls():
    """One authoritative digest: --digest prints the ledger value in every complete state; --raw differs exactly
    where a declared addition exists; header changes move every digest (README §8.1.3)."""
    out = []

    def agree(st, rvs, label):
        def fn(dst):
            v = load(dst)
            bad = []
            for p in PARTS:
                dg = v["parts"][p]["digest"]
                if re.fullmatch(r"[0-9a-f]{64}", dg):
                    got = digest_value(dst, p)
                    if got != dg:
                        bad.append(f"{p}: --digest {got[:12]}… ledger {dg[:12]}…")
            return not bad, f"{label}: --digest equals the ledger for every recorded part" if not bad else bad
        return lambda: in_fixture_with(st, rvs, AGG_EX, fn)
    fin = upto(7, "ready")
    for st, rvs, lbl in ((parts(1, "in-review"), None, "state 21"), (parts(4, "in-review"), None, "state 25"),
                         (fin, prv(fin, K1b_7=["blocker confirmed", "accepted"]), "state 26")):
        out.append((f"digest agreement {lbl}", agree(st, rvs or prv(st), lbl)))

    def raw_diff(dst):
        v = load(dst)
        a, r = digest_value(dst, "K1b.7a"), raw_digest(v["hdp"], (1, 382))
        b, rb = digest_value(dst, "K1b.7b"), raw_digest(v["hdp"], (383, 550))
        good = a != r and b == rb
        return good, ("raw differs only for K1b.7a (declared addition), equal for K1b.7b" if good else
                      f"7a {a[:8]}/{r[:8]} 7b {b[:8]}/{rb[:8]}")
    out.append(("digest --raw is diagnostic: differs exactly where an authorized addition is removed",
                lambda: in_fixture_with(parts(2, "in-review"), prv(parts(2, "in-review")), AGG_EX, raw_diff)))

    s21, s3c = parts(1, "in-review"), parts(2, "in-review")
    h = {}

    def grab(dst):
        h["7a"] = ledger_digest(dst, "K1b.7a")
        return True, ""

    def compare(dst):
        set_digest("K1b.7a", h["7a"])(dst)
        errs = check(dst)
        return (not errs, f"K1b.7a digest {h['7a'][:12]}… recorded at its acceptance still validates after "
                          "K1b.7c's declared additions") if not errs else (False, errs[:2])
    out.append(("digest reproducible across a declared addition (historical value from a fixture without 7c)",
                lambda: (in_fixture_with(s21, prv(s21), AGG_EX, grab),
                         in_fixture_with(s3c, prv(s3c), AGG_EX, compare))[1]))

    def header_moves(dst):
        v = load(dst)
        d2 = json.loads(json.dumps(v["hdp"]))
        d2["protocol"] = "PROTOCOL.md r2"
        moved = [p for p in ("K1b.7a", "K1b.7b") if acceptance_digest(d2, v["parts"][p]["lines"])[0]
                 != acceptance_digest(v["hdp"], v["parts"][p]["lines"])[0]]
        return moved == ["K1b.7a", "K1b.7b"], f"header change moves the digests of {moved}"
    out.append(("digest covers the document identity", lambda: in_fixture_with(s21, prv(s21), AGG_EX, header_moves)))
    return out


def pre_update_digest(part):
    """Write PART's acceptance digest as it was before the declared later-reference updates (its historical value)."""
    def f(dst):
        v = load(dst)
        _, ctx = hdp_context(v)
        set_digest(part, acceptance_digest(v["hdp"], v["parts"][part]["lines"], ctx["strip"][part],
                                           ctx["reverse"][part])[0])(dst)
    return f


def digest_value(root, part):
    v = load(root)
    _, ctx = hdp_context(v)
    return acceptance_digest(v["hdp"], v["parts"][part]["lines"], ctx["strip"][part])[0]


# ---------- PLAN repair 4: end-to-end synthetic lifecycle of the subdivided source (README §8.1) ----------

def e2e_content(repaired):
    """Before-digest hooks shared by every step: K1b.7b's relation carries an optional note; K1b.7c's R341 depends on
    K1b.7b's R231 (row XD-7c-01); once the K1b.7b repair has landed (repaired), R231 is retired as R232 and the
    later references follow, declared in K1b.7b's later-reference updates table."""
    def content(dst):
        path = os.path.join(dst, "artifacts", "K1", "records", "hypertensive-disorders-pregnancy-care-pathway.json")
        if not os.path.exists(path):
            return
        d = json.load(open(path, encoding="utf-8"))
        ids = {r["id"]: r for r in d["requirements"]}
        if ids.get("HDP-R230", {}).get("relations"):
            ids["HDP-R230"]["relations"][0]["note"] = "optional analyst note"
        if "HDP-R601" in ids and "HDP-R231" in ids:
            ids["HDP-R601"]["relations"].append({"type": "depends-on", "target": "HDP-R231"})
            ids["HDP-R601"]["patterns"].append("dependent-decisions")
        if repaired and "HDP-R231" in ids:
            ids["HDP-R231"]["id"] = "HDP-R232"
            for r in d["requirements"]:
                for x in r["relations"]:
                    if x["target"] == "HDP-R231":
                        x["target"] = "HDP-R232"
        json.dump(d, open(path, "w", encoding="utf-8"), ensure_ascii=False)
        row = {"ID": "XD-7c-01", "From part": "K1b.7c", "Kind": "relation", "Source lines": "552",
               "Anchor record": "HDP-R601", "Expected target": "K1b.7b", "Relation": "depends-on", "Evidence": "e",
               "Status": "recorded", "Origin record": "HDP-R601", "Target record": "HDP-R231", "Rationale": "r",
               "Gate": "K1b.7c"}
        for p in PARTS[2:]:
            if os.path.exists(os.path.join(dst, artifact_path(p))) and "HDP-R601" in ids:
                for h in xd_hook([p], None, add=row):
                    h(dst)
        if repaired and os.path.exists(os.path.join(dst, artifact_path("K1b.7b"))) and "HDP-R601" in ids:
            table_rows("K1b.7b", UP_HEAD, [["U-7b-01", "HDP-R601", "depends-on", "HDP-R231", "HDP-R232"]])(dst)
    return content


def snapshot(dst):
    out = {}
    for base, _, files in os.walk(dst):
        for f in files:
            p = os.path.join(base, f)
            out[os.path.relpath(p, dst)] = hashlib.sha256(open(p, "rb").read()).hexdigest()
    return out


def latest_rows(v):
    for p in reversed(PARTS):
        if p in v["art"]:
            rows, _ = ledger_rows(v["art"][p], "Cross-part dependencies", XD_COLS)
            return {r["ID"]: r["Status"] for r in rows or []}
    return {}


HDPREC = "artifacts/K1/records/hypertensive-disorders-pregnancy-care-pathway.json"


def e2e_steps():
    """(label, states, reviews, tokens, partial parts, repaired, pinned parts, expected next, partial-check part,
    expected extent, expected row statuses, permitted changed files (prefixes) or None, extra assertion)."""
    r = lambda st, **kw: prv(st, **kw)
    T = {"PLAN": "reopened"}
    A = artifact_path
    R = lambda i: f"reviews/K1b/{i}.md"
    TR = ("K1b/TRACKER.md", "TRACKER.md")
    s = []
    st = parts(0, "ready")
    s.append(("1 amended PLAN accepted", st, r(st), T, [], False, [], "claim K1b.7a", None, None, {}, None))
    st = parts(0, "in-progress")
    s.append(("2 K1b.7a the only eligible part, claimed", st, r(st), T, [], False, [],
              "continue K1b.7a (active claim)", None, None, {}, TR))
    s.append(("3 K1b.7a creates content with an open forward citation", st, r(st), T, ["K1b.7a"], False, [],
              "continue K1b.7a (active claim)", "K1b.7a", 382, {"XD-7a-01": "open", "XD-7a-02": "open"},
              (HDPREC, A("K1b.7a"))))
    st = parts(0, "in-review")
    s.append(("4a K1b.7a submitted with its acceptance digest", st, r(st), T, [], False, [], "review K1b.7a",
              "K1b.7a", 382, {"XD-7a-02": "open"}, TR))
    st = parts(1, "ready")
    s.append(("4b K1b.7a provisionally accepted", st, r(st), T, [], False, ["K1b.7a"], "claim K1b.7b", None, None,
              {"XD-7a-02": "open"}, TR + (R("K1b.7a"),)))
    st = parts(1, "in-review")
    s.append(("5 K1b.7b appends records and a cross-part relation; the forward citation is verified", st, r(st), T,
              [], False, ["K1b.7a"], "review K1b.7b", "K1b.7b", 550,
              {"XD-7a-02": "citation-verified", "XD-7b-01": "recorded"}, TR + (HDPREC, A("K1b.7b"))))
    st = parts(2, "ready")
    s.append(("6 K1b.7b accepted with its optional note preserved", st, r(st), T, [], False, ["K1b.7a", "K1b.7b"],
              "claim K1b.7c", None, None, {"XD-7b-01": "recorded"},
              TR + (R("K1b.7b"),)))
    st = parts(2, "in-review")
    s.append(("7 K1b.7c resolves XD-7a-01 through declared additions to R001", st, r(st), T, [], False,
              ["K1b.7a", "K1b.7b"], "review K1b.7c", "K1b.7c", 983,
              {"XD-7a-01": "recorded", "XD-7c-01": "recorded"}, TR + (HDPREC, A("K1b.7c"))))
    st = parts(3, None, K1b_7b="changes-requested")
    rv8 = r(st, K1b_7b=["accepted", "reopened"])
    t8 = dict(T, **{"K1b.7b": "reopened"})
    s.append(("8 K1b.7b reopened (K1b.7c accepted, K1b.7d queued)", st, rv8, t8, [], False,
              ["K1b.7a", "K1b.7b", "K1b.7c"], "repair K1b.7b", None, None, {}, TR + (R("K1b.7b"), R("K1b.7c"))))
    st = parts(3, None, K1b_7b="in-progress")
    s.append(("9 repair in progress: R231 retired as R232, later content intact, reference update pending", st, rv8,
              t8, ["K1b.7b"], True, ["K1b.7a", "K1b.7b", "K1b.7c"], "continue K1b.7b (active claim)", "K1b.7b", 983, {},
              TR + (HDPREC, A("K1b.7b"))))
    st = parts(3, None, K1b_7b="in-review")
    s.append(("10 repair submitted and revalidated (new K1b.7b digest; K1b.7c still pending)", st, rv8, t8, [], True,
              ["K1b.7a", "K1b.7c"], "review K1b.7b", "K1b.7b", 983, {}, TR))
    st = parts(3, "ready")
    s.append(("11- skip variant: repair re-accepted but K1b.7c kept accepted on its pre-update digest", st,
              r(st, K1b_7b=["accepted", "reopened", "accepted"]), T, [], True, ["K1b.7a", "K1b.7b", "K1b.7c"],
              "ERR:preserve: K1b.7c is accepted with a reference updated by the accepted repair of ['K1b.7b']",
              None, None, {}, None))
    st = parts(3, None, K1b_7c="changes-requested")
    rv11 = r(st, K1b_7b=["accepted", "reopened", "accepted"], K1b_7c=["accepted", "reopened"])
    t11 = dict(T, **{"K1b.7c": "reopened"})
    s.append(("11a repair re-accepted; K1b.7c (holding the updated reference) reopened for revalidation", st, rv11,
              t11, [], True, ["K1b.7a", "K1b.7b", "K1b.7c"], "repair K1b.7c", None, None, {},
              TR + (R("K1b.7b"), R("K1b.7c"))))
    st = parts(3, None, K1b_7c="in-review")
    s.append(("11b K1b.7c revalidated (digest of its updated region)", st, rv11, t11, [], True,
              ["K1b.7a", "K1b.7b"], "review K1b.7c", "K1b.7c", 983, {}, TR))
    st = parts(3, "ready")
    rv12 = r(st, K1b_7b=["accepted", "reopened", "accepted"], K1b_7c=["accepted", "reopened", "accepted"])
    s.append(("12 K1b.7c re-accepted; every recorded digest reproduces", st, rv12, T, [], True,
              ["K1b.7a", "K1b.7b", "K1b.7c"], "claim K1b.7d", None, None, {}, TR + (R("K1b.7c"),)))
    st = parts(3, "in-review")
    s.append(("13 K1b.7d appends its range", st, r(st, **{k.replace(".", "_"): w for k, w in rv12.items()
                                                       if k in ("K1b.7b", "K1b.7c")}), T, [], True,
              ["K1b.7a", "K1b.7b", "K1b.7c"], "review K1b.7d", "K1b.7d", 1428, {"XD-7d-01": "recorded"},
              TR + (HDPREC, A("K1b.7d"))))
    st = parts(4, "in-review")
    rv14 = r(st, **{k.replace(".", "_"): w for k, w in rv12.items() if k in ("K1b.7b", "K1b.7c")})
    s.append(("14 K1b.7e resolves every remaining dependency (final reconciliation)", st, rv14, T, [], True,
              ["K1b.7a", "K1b.7b", "K1b.7c", "K1b.7d"], "review K1b.7e", "K1b.7e", 1678,
              {"XD-7a-01": "recorded", "XD-7a-02": "citation-verified", "XD-7b-01": "recorded",
               "XD-7c-01": "recorded", "XD-7d-01": "recorded"}, TR + (HDPREC, R("K1b.7d"), A("K1b.7e"))))
    fin = upto(7, "ready")
    rv16 = r(fin, K1b_7=["blocker confirmed", "accepted"],
             **{k.replace(".", "_"): w for k, w in rv12.items() if k in ("K1b.7b", "K1b.7c")})
    s.append(("15-17 aggregate accepted with the full checker passing; K1b.8 the only eligible item", fin, rv16, T,
              [], True, PARTS[:4], "claim K1b.8", None, None, {}, TR + (R("K1b.7e"), R("K1b.7"), A("K1b.7"))))
    return s


def e2e_run():
    ok, H, prev = True, {}, None
    tmp = tempfile.mkdtemp()
    try:
        for n, (label, st, rvs, tok, partial, repaired, pinned, want, pp, ext, rows, allowed) in enumerate(e2e_steps()):
            def f():
                nonlocal prev
                dst = os.path.join(tmp, f"s{n}", "composition")
                after = [set_digest(p, H[p]) for p in pinned]
                build(dst, st, rvs, {"tokens": tok, "partial": partial, "before_digest": [e2e_content(repaired)],
                                     "after": after})
                errs, v = check(dst), load(dst)
                good, det = expect(errs, want[4:]) if want.startswith("ERR:") else valid(errs, v, want)
                if want.startswith("ERR:"):
                    return good, det
                notes = [det]
                if good and pp:
                    g, d2 = partial_ok(pp, ext)(dst)
                    good &= g
                    notes.append(d2)
                got = latest_rows(v)
                bad_rows = {k: got.get(k) for k, w in rows.items() if got.get(k) != w}
                if bad_rows:
                    good = False
                    notes.append(f"row statuses {bad_rows} (expected {rows})")
                for p in PARTS:                      # every recorded digest equals the authoritative --digest value
                    dg = v["parts"][p]["digest"]
                    if re.fullmatch(r"[0-9a-f]{64}", dg) and p not in pinned:
                        H[p] = dg
                if v["hdp"] is not None and good:
                    _, ctx = hdp_context(v)
                    for p in PARTS:
                        dg = v["parts"][p]["digest"]
                        if re.fullmatch(r"[0-9a-f]{64}", dg) and st.get(p) in ("accepted", "in-review") \
                                and not ctx["reverse"][p] and digest_value(dst, p) != dg:
                            good = False
                            notes.append(f"{p} --digest differs from the ledger")
                snap = snapshot(dst)
                if prev is not None and allowed is not None:
                    changed = sorted(k for k in set(snap) | set(prev) if snap.get(k) != prev.get(k))
                    extra = [k for k in changed if not k.startswith(allowed)]
                    if extra:
                        good = False
                        notes.append(f"files changed outside the actor's scope: {extra}")
                    else:
                        notes.append(f"{len(changed)} file(s) changed, all permitted")
                prev = snap
                if good and label.startswith("6 "):
                    note = rec(v["hdp"], "HDP-R230")["relations"][0].get("note")
                    good &= note == "optional analyst note"
                    notes.append(f"R230 note preserved: {note!r}")
                if good and label.startswith("15-17"):
                    diags = pinned_run_doc(PACK, v["hdp"], os.path.join(os.path.dirname(PACK), "corpus"))
                    good &= not diags and claimable(v) == ["K1b.8"]
                    notes.append(f"accepted checker on the whole file: {len(diags)} diagnostic(s); claimable "
                                 f"{claimable(v)}")
                return good, "; ".join(notes)
            ok &= run_control(f"e2e {label}", f)
    finally:
        shutil.rmtree(tmp)
    return ok


def e2e_negatives():
    """Skip variants of the end-to-end lifecycle: each must fail for its stated reason."""
    C = []
    T = {"PLAN": "reopened"}

    def add(name, st, rvs, ex, want):
        C.append((name, st, rvs, dict({"tokens": T}, **ex), want))
    st = parts(0, "in-review", K1b_7b="in-progress")
    add("K1b.7b claimed while K1b.7a is only in review", st, prv(st), {}, "serial:")
    st = parts(1, "ready")
    add("K1b.7a accepted without its acceptance digest", st, prv(st), {"no_digest": ["K1b.7a"]},
        "parts: K1b.7a is accepted but its ledger row has no region SHA-256")
    st = parts(1, "ready", K1b_7c="in-review")
    add("K1b.7c submitted while K1b.7b was skipped", st, prv(st), {}, "serial:")
    st = parts(4, "in-review", K1b_7="accepted")
    add("aggregate accepted while K1b.7e is in review", st, prv(st, K1b_7=["blocker confirmed", "accepted"]), {},
        "aggregate:")
    st = parts(4, "in-review", K1b_8="in-progress")
    add("K1b.8 claimed before the aggregate is accepted", st, prv(st), {}, "serial:")
    st = parts(3, "ready", K1b_7b="changes-requested")
    add("K1b.7d left ready during the K1b.7b repair", st, prv(st, K1b_7b=["accepted", "reopened"]),
        {"tokens": dict(T, **{"K1b.7b": "reopened"})}, "serial:")
    return C


# ---------- PLAN repair 5 (re-review R1, R2, O1): rows of K1b/repair5/EXPECTATIONS.md ----------

L21, P2 = parts(1, "in-review"), parts(2, "in-review")
R5_PHRASE = {"pinned": "records: accepted checker: E-PATTERN", "not-endpoint": "is not an endpoint of",
             "origin-only": "derives no pattern on its target", "wrong-part": "may not complete it",
             "write-on-target": "its relation does not belong on", "wrong-obligation": "(wrong obligation",
             "existing": "(an existing value declared as new)", "not-derived": "(unrelated or incorrect pattern)",
             "analyst": "is not a derived pattern", "twice": "the same addition is declared twice",
             "reversed": "or reversed", "digest": "preserve: K1b.7a (accepted) region SHA-256"}


def chg(part, *rows, fn=None):
    """Append rows (cid, xid, record, field, value) to part's Earlier-part changes table, or rewrite it with fn."""
    return edit_table(artifact_path(part), CH_HEAD, fn or (lambda rs: rs + [
        [c, x, r, f, f"`{json.dumps(val)}`"] for c, x, r, f, val in rows]))


def swap_xd(part, a, b):
    """Swap the XD cells of change rows a and b."""
    def fn(rs):
        xa, xb = (next(r[1] for r in rs if r[0] == k) for k in (a, b))
        for r in rs:
            r[1] = xb if r[0] == a else xa if r[0] == b else r[1]
        return rs
    return chg(part, fn=fn)


def xd_new(parts_, xid, typ, o, t, anchor, line):
    row = {"ID": xid, "From part": "K1b." + xid[3:5], "Kind": "relation", "Source lines": str(line),
           "Anchor record": anchor, "Expected target": "synthetic", "Relation": typ, "Evidence": "synthetic evidence",
           "Status": "recorded", "Origin record": o, "Target record": t, "Rationale": "synthetic", "Gate": "K1b." + xid[3:5]}
    return xd_hook(parts_, None, add=row)


def rel(o, typ, t, pat=None, note=None):
    """Store o typ t on o (with o's own derived pattern pat, once)."""
    return add_rel(o, t, typ, pat, note)


def pat_on(rid, pat):
    return hdp_edit(lambda d: rec(d, rid)["patterns"].append(pat))


def T(typ, pat, parts_=("K1b.7b",)):
    """R230's only relation becomes typ R001 (with its own pattern pat); XD-7b-01 records it."""
    def fn(d):
        rec(d, "HDP-R230").update(relations=[D("HDP-R001", typ)], patterns=[pat])
    return [hdp_edit(fn)] + xd_hook(parts_, "XD-7b-01", Relation=typ)


def T_full(typ, pat):
    return T(typ, pat) + [pat_on("HDP-R001", pat), chg("K1b.7b", ("C-7b-01", "XD-7b-01", "HDP-R001", "patterns", pat))]


ALT, CONF, SHR = (("alternative-to", "alternative-recommendations"), ("conflicts-with", "conflicting-recommendations"),
                  ("shares-evidence-with", "shared-evidence"))


def r5_case(st, sub, after=(), before=(), want=(), digest_eq=None):
    """Build st; before_digest hooks shape the historical content, after hooks the submission (the submitting part's
    own digest is then rewritten, as its executor does with --digest). Ordinary check and --partial sub must both
    be clean (want empty) or both report every tagged phrase; digest_eq: that part's acceptance digest must equal
    its historical ledger value."""
    def fn(dst):
        errs = check(dst)
        E, _, _ = partial_check(dst, sub)
        phrases = [R5_PHRASE[w] for w in want]
        if phrases:
            miss = [f"check: {w}" for w in phrases if not any(w in e for e in errs)] + \
                   [f"--partial {sub}: {w}" for w in phrases if not any(w in e for e in E)]
            good, det = not miss, (f"rejected as {list(want)}: {[e for e in errs if any(w in e for w in phrases)][:2]}"
                                   if not miss else f"missing {miss}; got {errs[:3]}")
        else:
            good, det = not errs and not E, "check and --partial clean" if not errs and not E else \
                f"check {errs[:2]}; --partial {E[:2]}"
        if good and digest_eq:
            led, got = ledger_digest(dst, digest_eq), digest_value(dst, digest_eq)
            good = led == got
            det += f"; {digest_eq} digest {'= historical ledger' if good else f'{got[:12]}… != ledger {led[:12]}…'}"
        return good, det
    ex = dict(AGG_EX, before_digest=list(before), after=list(after) + [lambda dst: fill_digests(dst, [sub])])
    return lambda: in_fixture_with(st, prv(st), ex, fn)


def cli(dst, *a):
    return subprocess.run([sys.executable, "-I", os.path.join(dst, "K1b", "check-batches.py"), *a],
                          capture_output=True, text=True)


def o1_case(st, args, phrase=None, after=(), rvs=None, ex=None, ledger_eq=False):
    """Run the fixture's own checker with args as a subprocess. phrase None: exit 0, stdout exactly one 64-hex line,
    empty stderr (ledger_eq: equal to the part's ledger digest). Else: exit 1, empty stdout, phrase and the
    withheld notice on stderr."""
    def fn(dst):
        r = cli(dst, *args)
        if phrase is None:
            good = r.returncode == 0 and re.fullmatch(r"[0-9a-f]{64}\n", r.stdout) is not None and r.stderr == ""
            if good and ledger_eq:
                good = r.stdout.strip() == ledger_digest(dst, args[1])
        else:
            good = r.returncode == 1 and r.stdout == "" and phrase in r.stderr and "digest: withheld" in r.stderr
        return good, f"exit {r.returncode}; stdout {r.stdout.strip()[:16]!r}; stderr {r.stderr.strip()[:140]!r}"
    e = dict(ex or AGG_EX)
    e["after"] = e.get("after", []) + list(after)
    return lambda: in_fixture_with(st, rvs or prv(st), e, fn)


def repair5_controls():
    C = []
    add = lambda name, fn: C.append((f"repair5 {name}", fn))
    S7b, S7c = "K1b.7b", "K1b.7c"
    # ---- R1: participation-derived patterns on an earlier target
    for n, (typ, pat) in enumerate((ALT, CONF, SHR), 1):
        add(f"R1-{n} {typ}: pattern on the earlier target R001 declared", r5_case(L21, S7b, T_full(typ, pat),
                                                                               digest_eq="K1b.7a"))
    add("R1-4 earlier-origin relation and pattern (P2)", r5_case(P2, S7c, digest_eq="K1b.7a"))
    add("R1-5 target pattern missing", r5_case(L21, S7b, T(*ALT), want=["pinned"]))
    add("R1-6 wrong target pattern", r5_case(L21, S7b, T(*ALT) + [
        pat_on("HDP-R001", CONF[1]), chg(S7b, ("C-7b-01", "XD-7b-01", "HDP-R001", "patterns", CONF[1]))],
        want=["not-derived"]))
    add("R1-7 wrong earlier record", r5_case(L21, S7b, T(*ALT) + [
        pat_on("HDP-R002", ALT[1]), chg(S7b, ("C-7b-01", "XD-7b-01", "HDP-R002", "patterns", ALT[1]))],
        want=["not-endpoint"]))
    add("R1-8 wrong declaring part", r5_case(P2, S7c, [
        pat_on("HDP-R001", ALT[1]), chg(S7c, ("C-7c-03", "XD-7b-01", "HDP-R001", "patterns", ALT[1]))],
        before=T(*ALT, parts_=(S7b, S7c)), want=["wrong-part"]))
    add("R1-9 reversed obligation", r5_case(L21, S7b, T_full(*ALT) + xd_hook(
        [S7b], "XD-7b-01", Origin_record="HDP-R001", Target_record="HDP-R230"), want=["reversed"]))
    add("R1-10 origin-only pattern on the target", r5_case(L21, S7b, [
        pat_on("HDP-R001", "dependent-decisions"),
        chg(S7b, ("C-7b-01", "XD-7b-01", "HDP-R001", "patterns", "dependent-decisions"))],
        want=["origin-only", "digest"]))
    add("R1-11 analyst pattern on the target", r5_case(L21, S7b, T_full(*ALT) + [
        pat_on("HDP-R001", "repeated-assessment"),
        chg(S7b, ("C-7b-02", "XD-7b-01", "HDP-R001", "patterns", "repeated-assessment"))], want=["analyst"]))
    intra = [rel("HDP-R002", "alternative-to", "HDP-R001", ALT[1]), pat_on("HDP-R001", ALT[1])]
    add("R1-12 existing target pattern declared as new", r5_case(L21, S7b, T(*ALT) + [
        chg(S7b, ("C-7b-01", "XD-7b-01", "HDP-R001", "patterns", ALT[1]))], before=intra, want=["existing"]))
    add("R1-13 existing target pattern, nothing declared", r5_case(L21, S7b, T(*ALT), before=intra,
                                                                    digest_eq="K1b.7a"))
    add("R1-14 unrelated edit of the earlier target", r5_case(L21, S7b, T_full(*ALT) + [
        hdp_edit(lambda d: rec(d, "HDP-R001").update(statement="edited"))], want=["digest"]))
    add("R1-15 --digest K1b.7a equals the historical ledger value", o1_case(
        L21, ["--digest", "K1b.7a"], after=T_full(*ALT) + [lambda dst: fill_digests(dst, [S7b])], ledger_eq=True))
    add("R1-16 relation write declared on the target", r5_case(L21, S7b, T_full(*ALT) + [
        chg(S7b, ("C-7b-02", "XD-7b-01", "HDP-R001", "relations", D("HDP-R230", "alternative-to")))],
        want=["write-on-target"]))
    # ---- R2: exact attribution (P2: C-7c-01 R001 depends-on R340, C-7c-02 dependent-decisions, both XD-7a-01)
    dep341 = [rel("HDP-R001", "depends-on", "HDP-R601")] + xd_new([S7c], "XD-7c-01", "depends-on", "HDP-R001",
                                                                   "HDP-R601", "HDP-R601", 552) + [
        chg(S7c, ("C-7c-03", "XD-7c-01", "HDP-R001", "relations", D("HDP-R601")))]
    ref341 = [rel("HDP-R001", "refines", "HDP-R601")] + xd_new([S7c], "XD-7c-01", "refines", "HDP-R001",
                                                                "HDP-R601", "HDP-R601", 552) + [
        chg(S7c, ("C-7c-03", "XD-7c-01", "HDP-R001", "relations", D("HDP-R601", "refines")))]
    fol341 = [rel("HDP-R001", "follows", "HDP-R601", "conditional-follow-up")] + xd_new(
        [S7c], "XD-7c-01", "follows", "HDP-R001", "HDP-R601", "HDP-R601", 552) + [
        chg(S7c, ("C-7c-03", "XD-7c-01", "HDP-R001", "relations", D("HDP-R601", "follows")))]
    borrow = chg(S7c, fn=lambda rs: [r[:1] + ["XD-7c-01"] + r[2:] if r[0] == "C-7c-02" else r for r in rs])
    reverse_rels = hdp_edit(lambda d: rec(d, "HDP-R001")["relations"].reverse())
    reverse_rows = chg(S7c, fn=lambda rs: rs[::-1])
    add("R2-1 one relation, one pattern (P2)", r5_case(P2, S7c, digest_eq="K1b.7a"))
    add("R2-2 two relations derive one pattern, one declaration", r5_case(P2, S7c, dep341, digest_eq="K1b.7a"))
    add("R2-3 two relations, two patterns, each with its obligation", r5_case(P2, S7c, fol341 + [
        chg(S7c, ("C-7c-04", "XD-7c-01", "HDP-R001", "patterns", "conditional-follow-up"))], digest_eq="K1b.7a"))
    add("R2-4 dependent-decisions attributed to refines (re-review counterexample)",
        r5_case(P2, S7c, ref341 + [borrow], want=["wrong-obligation"]))
    add("R2-5 conditional-follow-up attributed to depends-on", r5_case(P2, S7c, fol341 + [
        chg(S7c, ("C-7c-04", "XD-7a-01", "HDP-R001", "patterns", "conditional-follow-up"))],
        want=["wrong-obligation"]))
    add("R2-6 participation pattern attributed to an unrelated relation", r5_case(L21, S7b, T(*ALT) + [
        pat_on("HDP-R001", ALT[1]), rel("HDP-R001", "refines", "HDP-R231")] + xd_new(
        [S7b], "XD-7b-02", "refines", "HDP-R001", "HDP-R231", "HDP-R231", 384) + [
        chg(S7b, ("C-7b-01", "XD-7b-02", "HDP-R001", "patterns", ALT[1]),
            ("C-7b-02", "XD-7b-02", "HDP-R001", "relations", D("HDP-R231", "refines")))], want=["wrong-obligation"]))
    two = T(*ALT) + [pat_on("HDP-R001", ALT[1]), pat_on("HDP-R001", CONF[1]),
                     rel("HDP-R231", "conflicts-with", "HDP-R001", CONF[1])] + xd_new(
        [S7b], "XD-7b-02", "conflicts-with", "HDP-R231", "HDP-R001", "HDP-R231", 384) + [
        chg(S7b, ("C-7b-01", "XD-7b-01", "HDP-R001", "patterns", ALT[1]),
            ("C-7b-02", "XD-7b-02", "HDP-R001", "patterns", CONF[1]))]
    add("R2-7 borrowed obligation on the same record (two target relations, XD cells swapped)",
        r5_case(L21, S7b, two + [swap_xd(S7b, "C-7b-01", "C-7b-02")], want=["wrong-obligation"]))
    add("R2-8 borrowed obligation of another record", r5_case(P2, S7c, [
        rel("HDP-R002", "depends-on", "HDP-R601", "dependent-decisions")] + xd_new(
        [S7c], "XD-7c-01", "depends-on", "HDP-R002", "HDP-R601", "HDP-R601", 552) + [
        chg(S7c, ("C-7c-03", "XD-7c-01", "HDP-R002", "relations", D("HDP-R601")),
            ("C-7c-04", "XD-7c-01", "HDP-R002", "patterns", "dependent-decisions")), borrow], want=["not-endpoint"]))
    add("R2-9 borrowed obligation of another part", r5_case(P2, S7c, [chg(S7c, fn=lambda rs: [
        r[:1] + ["XD-7b-01"] + r[2:] if r[0] == "C-7c-02" else r for r in rs])], want=["wrong-part"]))
    add("R2-10 existing pattern redeclared as new", r5_case(P2, S7c, before=[rel("HDP-R001", "depends-on",
                                                                              "HDP-R002")], want=["existing"]))
    add("R2-11 duplicate pattern declaration", r5_case(P2, S7c, [
        chg(S7c, ("C-7c-03", "XD-7a-01", "HDP-R001", "patterns", "dependent-decisions"))], want=["twice"]))
    add("R2-12 relation with an optional note", r5_case(P2, S7c, [
        hdp_edit(lambda d: rec(d, "HDP-R001")["relations"][0].update(note="optional analyst note")),
        chg(S7c, fn=lambda rs: [r[:4] + ['`{"type": "depends-on", "target": "HDP-R600", "note": "optional analyst '
                                         'note"}`'] if r[0] == "C-7c-01" else r for r in rs])], digest_eq="K1b.7a"))
    add("R2-13a relation order permuted (valid)", r5_case(P2, S7c, dep341 + [reverse_rels], digest_eq="K1b.7a"))
    add("R2-13b relation order permuted (borrowed)", r5_case(P2, S7c, ref341 + [borrow, reverse_rels],
                                                             want=["wrong-obligation"]))
    add("R2-14a declaration order permuted (valid)", r5_case(P2, S7c, dep341 + [reverse_rows], digest_eq="K1b.7a"))
    add("R2-14b declaration order permuted (borrowed)", r5_case(P2, S7c, ref341 + [borrow, reverse_rows],
                                                                want=["wrong-obligation"]))
    add("R2-15 two participation relations on one earlier target, correct obligations",
        r5_case(L21, S7b, two, digest_eq="K1b.7a"))
    comb = [rel("HDP-R601", "alternative-to", "HDP-R001", ALT[1]), pat_on("HDP-R001", ALT[1])] + xd_new(
        [S7c], "XD-7c-01", "alternative-to", "HDP-R601", "HDP-R001", "HDP-R601", 552) + [
        chg(S7c, ("C-7c-03", "XD-7c-01", "HDP-R001", "patterns", ALT[1]))]
    add("R2-16 combined: R001 target of one relation and origin of another", r5_case(P2, S7c, comb,
                                                                                     digest_eq="K1b.7a"))
    add("R2-17 combined with the obligations swapped", r5_case(P2, S7c, comb + [swap_xd(S7c, "C-7c-02", "C-7c-03")],
                                                               want=["wrong-obligation"]))
    # ---- O1: authoritative --digest (subprocess exit code, stdout, stderr)
    def doc(fn):
        return [hdp_edit(fn)]

    def xxx(d):
        new = json.loads(json.dumps(d).replace('"HDP-', '"XXX-'))
        d.clear()
        d.update(new, idPrefix="XXX")
    add("O1-1 valid --digest equals the ledger", o1_case(L21, ["--digest", S7b], ledger_eq=True))
    for n, (lbl, fn, ph) in enumerate((
            ("schema k1-records/2", lambda d: d.update(schema="k1-records/2"), "ERROR: identity: schema"),
            ("protocol r2", lambda d: d.update(protocol="PROTOCOL.md r2"), "ERROR: identity: protocol"),
            ("prefix XXX, IDs rewritten consistently", xxx, "ERROR: identity: idPrefix"),
            ("source file", lambda d: d["source"].update(file="other.txt"), "ERROR: identity: source"),
            ("source hash", lambda d: d["source"].update(sha256="0" * 64), "ERROR: identity: source")), 2):
        add(f"O1-{n} {lbl}: digest withheld", o1_case(L21, ["--digest", S7b], ph, doc(fn)))
    add("O1-7 invalid authorized change: digest withheld", o1_case(P2, ["--digest", "K1b.7a"], "ERROR: changes:", [
        chg(S7c, fn=lambda rs: [r[:3] + ["statement"] + r[4:] if r[0] == "C-7c-02" else r for r in rs])]))
    add("O1-8 invalid attribution: digest withheld", o1_case(P2, ["--digest", "K1b.7a"], "(wrong obligation",
                                                             ref341 + [borrow]))
    s24 = parts(3, "in-review", K1b_7b="changes-requested")
    rv24 = prv(s24, K1b_7b=["accepted", "reopened"])
    add("O1-9 invalid later-reference update: digest withheld", o1_case(
        s24, ["--digest", S7b], "ERROR: updates:", [table_rows(S7b, UP_HEAD, [
            ["U-7b-01", "HDP-R1400", "depends-on", "HDP-R231", "HDP-R231"]])], rvs=rv24, ex=R4_TOK24))
    add("O1-10 earlier repair with later content retained", o1_case(s24, ["--digest", S7b], rvs=rv24, ex=R4_TOK24))
    s0 = parts(0, "in-progress")
    add("O1-11 initial submission before its first ledger digest", o1_case(
        s0, ["--digest", "K1b.7a"], ex=dict(AGG_EX, partial=["K1b.7a"])))
    add("O1-12 --raw stays diagnostic on an identity error", o1_case(
        L21, ["--digest", S7b, "--raw"], after=doc(lambda d: d.update(schema="k1-records/2"))))
    return C


def e2e5_content(borrow=False, redundant=False):
    """Before-digest hook of the repair 5 lifecycle: K1b.7b turns R230's relation into alternative-to R001 and
    declares alternative-recommendations on R001 (C-7b-01); K1b.7c adds R341 conflicts-with R001 (XD-7c-01) and
    declares conflicting-recommendations on R001 (C-7c-03) beside the builder's C-7c-01/02; K1b.7d adds R610
    alternative-to R001 (XD-7d-02) with no declaration, the pattern being present already."""
    def content(dst):
        path = os.path.join(dst, HDPREC)
        if not os.path.exists(path):
            return
        d = json.load(open(path, encoding="utf-8"))
        ids = {r["id"]: r for r in d["requirements"]}
        present = [p for p in PARTS if os.path.exists(os.path.join(dst, artifact_path(p)))]
        hooks = []
        if "HDP-R230" in ids:
            ids["HDP-R230"].update(relations=[D("HDP-R001", "alternative-to")], patterns=[ALT[1]])
            ids["HDP-R001"]["patterns"].append(ALT[1])
            hooks += xd_hook(present[1:], "XD-7b-01", Relation="alternative-to")
            hooks.append(chg("K1b.7b", ("C-7b-01", "XD-7b-01", "HDP-R001", "patterns", ALT[1])))
        if "HDP-R601" in ids:
            ids["HDP-R601"].update(relations=[D("HDP-R001", "conflicts-with")], patterns=[CONF[1]])
            ids["HDP-R001"]["patterns"].append(CONF[1])
            hooks += xd_new(present[2:], "XD-7c-01", "conflicts-with", "HDP-R601", "HDP-R001", "HDP-R601", 552)
            hooks.append(chg("K1b.7c", ("C-7c-03", "XD-7c-01", "HDP-R001", "patterns", CONF[1])))
            if borrow:
                hooks.append(swap_xd("K1b.7c", "C-7c-02", "C-7c-03"))
        if "HDP-R1400" in ids:
            ids["HDP-R1400"]["relations"].append(D("HDP-R001", "alternative-to"))
            ids["HDP-R1400"]["patterns"].append(ALT[1])
            hooks += xd_new(present[3:], "XD-7d-02", "alternative-to", "HDP-R1400", "HDP-R001", "HDP-R1400", 984)
            if redundant:
                hooks.append(chg("K1b.7d", ("C-7d-01", "XD-7d-02", "HDP-R001", "patterns", ALT[1])))
        json.dump(d, open(path, "w", encoding="utf-8"), ensure_ascii=False)
        for h in hooks:
            h(dst)
    return content


def e2e5_steps():
    """(label, states, reviews, content kwargs, parts whose historical digest is pinned, expected next or ERR:tag,
    partial part, partial extent)."""
    fin = upto(7, "ready")
    return [
        ("1 K1b.7a submitted", parts(0, "in-review"), {}, [], "review K1b.7a", "K1b.7a", 382),
        ("2 K1b.7a accepted; K1b.7b adds R230 alternative-to R001 and declares the pattern on R001",
         parts(1, "in-review"), {}, ["K1b.7a"], "review K1b.7b", "K1b.7b", 550),
        ("3 K1b.7c adds R341 conflicts-with R001 beside R001 depends-on R340", parts(2, "in-review"), {},
         ["K1b.7a", "K1b.7b"], "review K1b.7c", "K1b.7c", 983),
        ("4 borrowed attribution in K1b.7c (XD cells swapped)", parts(2, "in-review"), {"borrow": True},
         ["K1b.7a", "K1b.7b"], "ERR:wrong-obligation", None, None),
        ("5 restored", parts(2, "in-review"), {}, ["K1b.7a", "K1b.7b"], "review K1b.7c", "K1b.7c", 983),
        ("6 K1b.7d adds R610 alternative-to R001, pattern already present, nothing declared", parts(3, "in-review"),
         {}, ["K1b.7a", "K1b.7b", "K1b.7c"], "review K1b.7d", "K1b.7d", 1428),
        ("7 K1b.7d redundantly declares the existing pattern", parts(3, "in-review"), {"redundant": True},
         ["K1b.7a", "K1b.7b", "K1b.7c"], "ERR:twice", None, None),
        ("8 K1b.7e final reconciliation", parts(4, "in-review"), {}, ["K1b.7a", "K1b.7b", "K1b.7c", "K1b.7d"],
         "review K1b.7e", "K1b.7e", 1678),
        ("9 aggregate accepted: K1b.8 eligible", fin, {}, PARTS[:4], "claim K1b.8", None, None),
    ], fin


def e2e5_run():
    ok, H = True, {}
    steps, fin = e2e5_steps()
    for label, st, kw, pinned, want, pp, ext in steps:
        def f(st=st, kw=kw, pinned=pinned, want=want, pp=pp, ext=ext):
            rvs = prv(fin, K1b_7=["blocker confirmed", "accepted"]) if st is fin else prv(st)
            ex = dict(AGG_EX, before_digest=[e2e5_content(**kw)], after=[set_digest(p, H[p]) for p in pinned])

            def inside(dst):
                errs, v = check(dst), load(dst)
                if want.startswith("ERR:"):
                    return expect(errs, R5_PHRASE[want[4:]])
                good, det = valid(errs, v, want)
                notes = [det, f"historical digests of {pinned} still validate"]
                if good and pp:
                    g, d2 = partial_ok(pp, ext)(dst)
                    good &= g
                    notes.append(d2)
                if good and ext == 1678:
                    diags = pinned_run_doc(PACK, v["hdp"], os.path.join(os.path.dirname(PACK), "corpus"))
                    good &= not diags
                    notes.append(f"accepted checker on the whole file: {len(diags)} diagnostic(s)")
                if good and st is fin:
                    good &= claimable(v) == ["K1b.8"]
                    notes.append(f"claimable {claimable(v)}")
                for p in PARTS:
                    if re.fullmatch(r"[0-9a-f]{64}", v["parts"][p]["digest"]) and p not in H:
                        H[p] = v["parts"][p]["digest"]
                return good, "; ".join(notes)
            return in_fixture_with(st, rvs, ex, inside)
        ok &= run_control(f"repair5 E2E-{label}", f)
    return ok


class FixtureError(Exception):
    """A synthetic fixture could not be built as specified (never counted as a detection)."""


# ---------- PLAN repair 7 (D-K1b-3): canonical cross-part ledger IDs (artifacts/K1b/PLAN.md X3-X5) ----------
def xd_unsup(xid, part, n=None, **kw):
    """A synthetic unsupported relation row discovered by part (no stored relation, so no record is needed)."""
    k = PARTS.index(part)
    r = {"ID": xid, "From part": part, "Kind": "relation", "Source lines": str(part_rows(None)[part]["lines"][0]),
         "Anchor record": "—", "Expected target": "synthetic", "Relation": "depends-on",
         "Evidence": f"synthetic evidence {xid if n is None else n}", "Status": "unsupported",
         "Rationale": "synthetic: examined and not supported", "Gate": PARTS[k]}
    r.update({c.replace("_", " "): v for c, v in kw.items()})
    return r


def xd_rows(parts_, specs):
    """Append the given row dicts to the cross-part ledger of each listed part (one rewrite per artifact)."""
    return [edit_table(artifact_path(p), "Cross-part dependencies",
                       lambda rows: rows + [[dict({c: "—" for c in XD_COLS}, **s)[c] for c in XD_COLS] for s in specs])
            for p in parts_]


def repair7_controls():
    """Tuples for run_repair4 (name, states, reviews, extras, err, next, part, partial error, extent)."""
    C = []

    def add(name, st, ex=None, err=None, nxt=None, rvs=None, part=None, extent=None):
        C.append((name, st, rvs if rvs is not None else prv(st), dict(AGG_EX, **(ex or {})), err, nxt, part, None,
                  extent))
    s0, s21, s3c, s25 = parts(0, "in-review"), parts(1, "in-review"), parts(2, "in-review"), parts(4, "in-review")
    ren = lambda ps, old, new: xd_hook(ps, old, ID=new)
    A, B = ["K1b.7a", "K1b.7b"], ["K1b.7b"]
    mal = lambda x, fp="K1b.7b": f"xd: {x} has a malformed id or originating part '{fp}'"
    # ---- G: the identifier grammar (X3)
    for x in ("XD-7a-01", "XD-7a-09", "XD-7a-10", "XD-7a-99"):
        add(f"G accepts {x}", s21, {"after": ren(A, "XD-7a-01", x) if x != "XD-7a-01" else []}, nxt="review K1b.7b")
    for x in ("XD-7b-100", "XD-7b-197"):
        add(f"G accepts {x}", s21, {"after": ren(B, "XD-7b-01", x)}, nxt="review K1b.7b")
    add("G accepts XD-7c-999 (K1b.7c row carried to 7e)", s25,
        {"after": xd_rows(PARTS[2:], [xd_unsup("XD-7c-999", "K1b.7c")])}, nxt="review K1b.7e")
    add("G accepts XD-7d-1000", s25, {"after": ren(PARTS[3:], "XD-7d-01", "XD-7d-1000")}, nxt="review K1b.7e")
    add("G accepts XD-7e-10001", s25, {"after": xd_rows(["K1b.7e"], [xd_unsup("XD-7e-10001", "K1b.7e")])},
        nxt="review K1b.7e")
    for x in ("XD-7a-00", "XD-7a-0", "XD-7a-1", "XD-7a-001", "XD-7a-010", "XD-7a-099"):
        add(f"G rejects {x}", s21, {"after": ren(A, "XD-7a-01", x)}, err=mal(x, "K1b.7a"))
    bad_b = ["XD-7b-0100", "XD-7b-000197", "XD-7b--100", "XD-7b-+100", "XD-7b-100.0", "XD-7b-1e2", "XD-7f-100",
             "XD-7B-100", "XD-7b-\u0661\u0660\u0660", "XD-7b-\uff11\uff10\uff10", "XD-7b-\u0967\u0966\u0966",
             "XD-7b-1\u06600", "XD-7b-10\uff10", "XD-7b-", "XD-7b-1-00", "XD-7b-100-1", "XD-7b-100a", "XD-7b-1_00",
             "XD7b-100"]
    for x in bad_b:
        add(f"G rejects {x}", s21, {"after": ren(B, "XD-7b-01", x)}, err=mal(x))
    for cell, x in (("` XD-7b-100`", " XD-7b-100"), ("`XD-7b-100 `", "XD-7b-100 ")):
        add(f"G rejects whitespace inside the code span {cell}", s21, {"after": ren(B, "XD-7b-01", cell)},
            err=mal(x))
    add("G rejects XD-7c-100 in a K1b.7b row", s21, {"after": ren(B, "XD-7b-01", "XD-7c-100")}, err=mal("XD-7c-100"))
    add("G rejects XD-7a-100 in a K1b.7b row", s21, {"after": ren(B, "XD-7b-01", "XD-7a-100")}, err=mal("XD-7a-100"))
    # ---- P: compatibility (X4)
    p01 = ren(B, "XD-7b-01", "XD-7b-100")
    add("P01 XD-7b-100 recorded in K1b.7b", s21, {"after": p01}, nxt="review K1b.7b", part="K1b.7b", extent=550)
    add("P02 XD-7b-10001 recorded in K1b.7b", s21, {"after": ren(B, "XD-7b-01", "XD-7b-10001")}, nxt="review K1b.7b")
    p03 = ren(PARTS[1:], "XD-7b-01", "XD-7b-100") + ren(PARTS[3:], "XD-7d-01", "XD-7d-1000")
    add("P03 mixed widths carried forward K1b.7b-K1b.7e", s25, {"after": p03}, nxt="review K1b.7e")
    a100 = [r[:1] + ["XD-7a-100"] + r[2:] for r in (C701, C702)]
    p04 = ren(PARTS[:3], "XD-7a-01", "XD-7a-100") + [table_rows("K1b.7c", CH_HEAD, a100)]
    add("P04 earlier-part change citing XD-7a-100", s3c, {"after": p04}, nxt="review K1b.7c")
    add("P05 open forward citation XD-7a-102", s0, {"after": ren(["K1b.7a"], "XD-7a-02", "XD-7a-102")},
        nxt="review K1b.7a", part="K1b.7a", extent=382)
    add("P06 verified forward citation XD-7a-102", s21, {"after": ren(A, "XD-7a-02", "XD-7a-102")},
        nxt="review K1b.7b")
    add("P07 reading-dependent XD-7b-150", s21, {"after": xd_rows(B, [xd_unsup(
        "XD-7b-150", "K1b.7b", Status="reading-dependent", Rationale="synthetic: holds under reading A only")])},
        nxt="review K1b.7b")
    add("P08 widths 01-10001 in one table", s21, {"after": xd_rows(B, [xd_unsup(f"XD-7b-{n}", "K1b.7b") for n in (
        "09", "10", "99", "100", "101", "999", "1000", "10001")])}, nxt="review K1b.7b")
    inh = [xd_unsup(f"XD-7a-{n:02d}", "K1b.7a", Status="open", Rationale="—", Gate="K1b.7e") for n in range(3, 32)]
    new = [xd_unsup(f"XD-7b-{n:02d}", "K1b.7b") for n in range(2, 198)]
    p09 = xd_rows(["K1b.7a"], inh) + xd_rows(B, inh + new)
    add("P09 228-row ledger (31 inherited + 197 new)", s21, {"after": p09}, nxt="review K1b.7b")
    # ---- N: semantics preserved with longer IDs (X4)
    add("N01 duplicate XD-7b-100", s21, {"after": p01 + xd_hook(B, "XD-7b-100", new_id="XD-7b-100")},
        err="xd: artifacts/K1b/K1b.7b.md: dependency ID XD-7b-100 appears 2 times")
    add("N02 duplicate recorded triple XD-7b-100/XD-7b-101", s21,
        {"after": p01 + xd_hook(B, "XD-7b-100", new_id="XD-7b-101")},
        err="xd: ['XD-7b-100', 'XD-7b-101'] record the same relation HDP-R230 depends-on HDP-R001")
    add("N03 alias XD-7b-0100 beside XD-7b-100", s21, {"after": p01 + xd_hook(B, "XD-7b-100", new_id="XD-7b-0100")},
        err="xd: XD-7b-0100 has a malformed id")
    add("N04 inherited XD-7b-100 dropped from K1b.7d", s25,
        {"after": p03 + xd_hook(["K1b.7d"], "XD-7b-100", drop=True)},
        err="xd: ['XD-7b-100'] in artifacts/K1b/K1b.7c.md are missing from artifacts/K1b/K1b.7d.md")
    add("N05 identity of carried XD-7b-100 changed", s25,
        {"after": p03 + xd_hook(PARTS[2:], "XD-7b-100", Evidence="rewritten evidence")},
        err="xd: XD-7b-100 changes its identity field 'Evidence'")
    add("N06 relation of recorded XD-7b-100 lost from the file", s21,
        {"after": p01 + [hdp_edit(lambda d: rec(d, "HDP-R230")["relations"].clear())]},
        err="xd: XD-7b-100 is recorded but HDP-R230 has no depends-on relation to HDP-R001")
    add("N07 cross-part relation without its XD-7b-100 row", s21,
        {"after": p01 + xd_hook(B, "XD-7b-100", drop=True)},
        err="xd: cross-part relation HDP-R230 depends-on HDP-R001 (K1b.7b -> K1b.7a) has no recorded row")
    add("N08 earlier-part change citing an absent XD-7a-101", s3c, {"after": p04[:-1] + [table_rows(
        "K1b.7c", CH_HEAD, [r[:1] + ["XD-7a-101"] + r[2:] for r in (C701, C702)])]},
        err="changes: artifacts/K1b/K1b.7c.md C-7c-01: XD-7a-101 is not a recorded relation obligation")
    add("N09 one malformed ID among 228 rows", s21, {"after": p09 + xd_hook(B, "XD-7b-150", ID="XD-7b-0150")},
        err="xd: XD-7b-0150 has a malformed id")
    add("N10 duplicate ID among 228 rows", s21, {"after": p09 + xd_hook(B, "XD-7b-150", new_id="XD-7b-150")},
        err="xd: artifacts/K1b/K1b.7b.md: dependency ID XD-7b-150 appears 2 times")
    add("N11 forward citation renamed into another part's namespace", s0,
        {"after": ren(["K1b.7a"], "XD-7a-02", "XD-7b-102")}, err=mal("XD-7b-102", "K1b.7a"))
    return C


# ---------- PLAN repair 8 (D-K1b-4 items 6-7): widened record, group and change IDs (K1b/repair8/EXPECTATIONS.md) ----------

R8_BIG = "1" + "0" * 5000                       # a 5,001-digit canonical suffix
R8_REC_OK = ["001", "009", "010", "099", "100", "229", "230", "599", "600", "999", "1000", "1100", "1399", "1400",
             "2299", "2300", "2599", "2600", "10000", R8_BIG]
R8_REC_BAD = ["HDP-R000", "HDP-R00", "HDP-R0", "HDP-R1", "HDP-R01", "HDP-R99", "HDP-R0001", "HDP-R0100", "HDP-R0999",
              "HDP-R01000", "HDP-R-1", "HDP-R+100", "HDP-R1e3", "HDP-R100.0", "HDP-R1_000", "HDP-R100a", " HDP-R100",
              "HDP-R100 ", "HDP-R100\n", "HDP-R\u0661\u0662\u0663", "HDP-R\uff11\uff12\uff13", "HDP-R\u0967\u0966\u0966",
              "HDP-R1\u06600", "HDP-R10\uff10", "hdp-R100", "HDP-r100", "HPD-R100", "HDP-R", "HDP-RR100",
              "HDP-R0" + R8_BIG]
R8_GRP_OK = ["01", "09", "10", "99", "100", "999", "1000", R8_BIG]
R8_GRP_BAD = ["HDP-G00", "HDP-G0", "HDP-G1", "HDP-G001", "HDP-G010", "HDP-G099", "HDP-G0100", "HDP-G\u0661\u0660",
              "HDP-G1\u0660", "HDP-g10", "HDP-G-1"]
R8_CHG_OK = ["01", "09", "10", "99", "100", "999", "1000", R8_BIG]
R8_CHG_BAD = ["C-7c-00", "C-7c-0", "C-7c-1", "C-7c-001", "C-7c-010", "C-7c-0100", "C-7c-\u0661\u0660\u0660",
              "C-7c-1\u06600", "C-7C-100", "c-7c-100", "C-7c-+100", "C-7c-100a", " C-7c-100", "C-7c-100 ", "C-7d-100"]
R8_OWNER = [("229", "K1b.7a"), ("230", "K1b.7b"), ("599", "K1b.7b"), ("600", "K1b.7c"), ("999", "K1b.7c"),
            ("1000", "K1b.7c"), ("1100", "K1b.7c"), ("1229", "K1b.7c"), ("1399", "K1b.7c"), ("2001", "K1b.7d"), ("1400", "K1b.7d"), ("2299", "K1b.7d"),
            ("2300", "K1b.7e"), ("2599", "K1b.7e"), ("2600", None), ("10000", None), (R8_BIG, None), ("0999", None),
            ("0600", None), ("000", None), ("\u0661\u0662\u0663", None)]
R8_TABLE = [("K1b.7a", "1–382", "`HDP-R001–HDP-R229`"), ("K1b.7b", "383–550", "`HDP-R230–HDP-R599`"),
            ("K1b.7c", "551–983", "`HDP-R600–HDP-R1399`"), ("K1b.7d", "984–1428", "`HDP-R1400–HDP-R2299`"),
            ("K1b.7e", "1429–1678", "`HDP-R2300–HDP-R2599`")]
R8_DIGEST_7A = "db3a7cae61552c7985c3bc1989be86fa24b9d6aff673d1f18c76c13814a57f0e"


def r8_label(x):
    x = x.replace(R8_BIG, "1(5000 zeros)")
    return ascii(x)[1:-1] if not x.isascii() or x != x.strip() or "\n" in x else x


def repair8_units():
    """(name, fn) unit controls on the repaired grammar, ordering and ownership (EXPECTATIONS.md A-C)."""
    U = []
    rec_ok = lambda x: bool(re.fullmatch(rf"HDP-R{REC_NUM}", x)) and rec_key(x, "HDP") is not None
    for d in R8_REC_OK:
        U.append((f"unit record accepts HDP-R{r8_label(d)}", lambda d=d: (rec_ok("HDP-R" + d), "")))
    for x in R8_REC_BAD:
        U.append((f"unit record rejects {r8_label(x)}", lambda x=x: (not rec_ok(x) and rec_key(x, "HDP") is None, "")))
    grp_ok = lambda x: bool(re.fullmatch(rf"HDP-G{GRP_NUM}", x))
    for d in R8_GRP_OK:
        U.append((f"unit group accepts HDP-G{r8_label(d)}", lambda d=d: (grp_ok("HDP-G" + d), "")))
    for x in R8_GRP_BAD:
        U.append((f"unit group rejects {r8_label(x)}", lambda x=x: (not grp_ok(x), "")))
    chg_ok = lambda x: bool(re.fullmatch(rf"C-7c-{CHG_NUM}", x))
    for d in R8_CHG_OK:
        U.append((f"unit change accepts C-7c-{r8_label(d)}", lambda d=d: (chg_ok("C-7c-" + d), "")))
    for x in R8_CHG_BAD:
        U.append((f"unit change rejects {r8_label(x)}", lambda x=x: (not chg_ok(x), "")))

    def order():
        want = [f"HDP-R{d}" for d in R8_REC_OK]
        rng, bad = random.Random(8), []
        for _ in range(10):
            got = want[:]
            rng.shuffle(got)
            got.sort(key=rec_key)
            if got != want:
                bad.append([r8_label(x) for x in got[:4]])
        g = sorted(["HDP-G1000", "HDP-G99", "HDP-G10", "HDP-G999", "HDP-G100", "HDP-G09"],
                   key=lambda x: id_key(x.split("-G")[1]))
        c = sorted(["C-7c-1000", "C-7c-99", "C-7c-10", "C-7c-999", "C-7c-100", "C-7c-09"],
                   key=lambda x: id_key(x.split("-", 2)[2]))
        ok = not bad and g == ["HDP-G09", "HDP-G10", "HDP-G99", "HDP-G100", "HDP-G999", "HDP-G1000"] and \
            c == ["C-7c-09", "C-7c-10", "C-7c-99", "C-7c-100", "C-7c-999", "C-7c-1000"]
        return ok, "" if ok else f"orders {bad[:1]} {g} {c}"
    U.append(("unit order across widths (10 seeded shuffles; groups; change IDs)", order))

    led = lambda: parts_ledger(read(PACK, "K1b", "TRACKER.md"))[0]
    for d, want in R8_OWNER:
        U.append((f"unit owner HDP-R{r8_label(d)} -> {want}", lambda d=d, want=want: (
            lambda got: (got == want, f"got {got}"))(part_of_id(led(), "HDP-R" + d))))

    def limit():
        old = sys.get_int_max_str_digits() if hasattr(sys, "get_int_max_str_digits") else None
        try:
            if old is not None:
                sys.set_int_max_str_digits(640)
            a, b = "HDP-R" + R8_BIG, "HDP-R" + R8_BIG[:-1] + "1"
            got = (part_of_id(led(), a), rec_key(a) < rec_key(b), in_block((rec_key(a), rec_key(b)), b))
        except ValueError as e:
            return False, f"ValueError (an int() conversion hit the digit limit): {str(e)[:80]}"
        finally:
            if old is not None:
                sys.set_int_max_str_digits(old)
        return got == (None, True, True), f"got {got}"
    U.append(("unit int-limit: 5,001-digit ownership and order under int_max_str_digits 640", limit))
    for cell, want in (("`HDP-R600–HDP-R1399`", ((3, "600"), (4, "1399"))), ("`HDP-R2300-HDP-R2599`",
                       ((4, "2300"), (4, "2599"))), ("`HDP-R001–HDP-R229`", ((3, "001"), (3, "229")))):
        U.append((f"unit block parses {cell}", lambda cell=cell, want=want: (
            lambda got: (got == want, f"got {got}"))(id_block(cell))))
    for cell in ("`HDP-R0600–HDP-R1399`", "`HDP-R600–HDP-R01399`", "`HDP-R000–HDP-R229`",
                 "`HDP-R\uff16\uff10\uff10–HDP-R1399`", "`HDP-R600–HDP-R1\u0663\u0669\u0669`", "`HDP-R600`",
                 "`HDP-R600–`"):
        U.append((f"unit block rejects {r8_label(cell)}", lambda cell=cell: (id_block(cell) is None, "")))

    def real_table():
        L = led()
        got = [(p, L[p]["raw"][1], L[p]["raw"][2]) for p in PARTS]
        ok = got == R8_TABLE and L["K1b.7a"]["digest"] == R8_DIGEST_7A
        return ok, "" if ok else f"ledger {got} digest {L['K1b.7a']['digest'][:12]}"
    R = os.path.join(PACK, "artifacts", "K1", "records")
    if any(not os.path.exists(os.path.join(R, n)) or read(R, n).strip() == "{}" for n in
           ("UTI_Pregnancy_Care_Pathway.json", "GERD-Pregnancy-Care-Pathway.json")):
        # same test as partial_controls: a generated fixture pack (--lifecycle) holds stub or no accepted records and
        # its own ledger, so C01/C02 describe the real pack only
        U.append(("C01/C02 skipped in a generated fixture pack (stub or absent records); run in the real pack",
                  lambda: (True, "fixture")))
        return U
    U.append(("C01 real ledger is the approved allocation; K1b.7a digest cell unchanged", real_table))
    U.append(("C02 --digest K1b.7a on the real pack is unchanged", lambda: (
        lambda g: (g == R8_DIGEST_7A, g))(digest_value(PACK, "K1b.7a"))))
    return U


def repair8_scope():
    """(name, d, want) scope controls for the narrowed planning ledger rule (EXPECTATIONS.md F)."""
    hdp = "artifacts/K1/records/hypertensive-disorders-pregnancy-care-pathway.json"
    rp = {AGG: hdp, **{q: hdp for q in PARTS}}
    row = {p: [p, ln, blk, R8_DIGEST_7A if p == "K1b.7a" else "—"] for p, ln, blk in R8_TABLE}

    def D(item, rows, moved=None):
        return {"item": item, "changed": ["K1b/TRACKER.md", "K1b/check-batches.py", "artifacts/K1b/PLAN.md"],
                "present": {"artifacts/K1b/PLAN.md"}, "rows": [item] if moved is None else moved, "top": [],
                "lock": False, "inventory": False, "recpath": rp, "state": "in-review", "blocked": False,
                "ledger": list(rows), "struct": [], "ledger_rows": dict(rows)}
    ok4 = {p: ([p, row[p][1], blk_old, "—"], row[p]) for p, blk_old in (
        ("K1b.7b", "`HDP-R230–HDP-R339`"), ("K1b.7c", "`HDP-R340–HDP-R609`"), ("K1b.7d", "`HDP-R610–HDP-R919`"),
        ("K1b.7e", "`HDP-R920–HDP-R999`"))}
    return [
        ("planning reallocates the four unexecuted blocks", D("PLAN", ok4), None),
        ("planning changes the K1b.7a block (row with a region SHA-256)",
         D("PLAN", {"K1b.7a": (row["K1b.7a"], ["K1b.7a", "1–382", "`HDP-R001–HDP-R199`", R8_DIGEST_7A])}),
         "scope: PLAN (planning) changes the K1b.7 parts ledger row of K1b.7a, which carries a region SHA-256"),
        ("planning changes the K1b.7a digest cell",
         D("PLAN", {"K1b.7a": (row["K1b.7a"], ["K1b.7a", "1–382", "`HDP-R001–HDP-R229`", "0" * 64])}),
         "which carries a region SHA-256"),
        ("planning changes a part's source lines (K1b.7c Lines cell)",
         D("PLAN", {"K1b.7c": (row["K1b.7c"], ["K1b.7c", "551–990", row["K1b.7c"][2], "—"])}),
         "scope: PLAN (planning) changes the source lines of K1b.7c in the K1b.7 parts ledger"),
        ("planning changes another batch row's state while reallocating", D("PLAN", ok4, moved=["PLAN", "K1b.7b"]),
         "scope: PLAN (planning) changes batch tracker row K1b.7b"),
        ("extraction part K1b.7b changes K1b.7c's block",
         D("K1b.7b", {"K1b.7c": (row["K1b.7c"], row["K1b.7c"][:2] + ["`HDP-R600–HDP-R1499`", "—"])}),
         "scope: K1b.7b (extraction) changes the K1b.7 parts ledger row of K1b.7c"),
    ]


def repair8_controls():
    """(name, fn) pack controls on synthetic fixture packs (EXPECTATIONS.md D). Fixture parts start at their block's
    first ID: R001, R230, R600, R1400, R2300."""
    C = []
    T = "K1b/TRACKER.md"
    s21, s3c, s25 = parts(1, "in-review"), parts(2, "in-review"), parts(4, "in-review")
    s24 = parts(3, "in-review", K1b_7b="changes-requested")
    rv24 = prv(s24, K1b_7b=["accepted", "reopened"])
    nxt = {id(s21): "review K1b.7b", id(s3c): "review K1b.7c", id(s25): "review K1b.7e"}

    def pack(name, st, ex, judge, rvs=None):
        def fn():
            return in_fixture_with(st, rvs if rvs is not None else prv(st), dict(AGG_EX, **ex),
                                   lambda dst: judge(check(dst), load(dst), dst))
        C.append((name, fn))

    def ok_next(st, part=None, extent=None):
        def judge(errs, v, dst):
            good, det = valid(errs, v, nxt[id(st)])
            if good and part:
                g2, d2 = partial_ok(part, extent)(dst)
                good, det = g2, f"{det}; {d2}"
            return good, det
        return judge

    def err(want, absent=None):
        def judge(errs, v, dst):
            good, det = expect(errs, want)
            if good and absent and any(absent in e for e in errs):
                return False, f"unexpected '{absent}' in {[e for e in errs if absent in e][:1]}"
            return good, det
        return judge
    rn = rename
    # ---- P: positive boundaries
    pack("P01 K1b.7b record at its block end R599", s21, {"before_digest": [rn("HDP-R231", "HDP-R599")]}, ok_next(s21))
    pack("P02 K1b.7c record R1000", s3c, {"before_digest": [rn("HDP-R601", "HDP-R1000")]}, ok_next(s3c))
    pack("P03 K1b.7c record R1100", s3c, {"before_digest": [rn("HDP-R601", "HDP-R1100")]}, ok_next(s3c))
    pack("P04 K1b.7c record at its block end R1399", s3c, {"before_digest": [rn("HDP-R601", "HDP-R1399")]},
         ok_next(s3c))
    pack("P05 K1b.7c record R999 before the width change", s3c, {"before_digest": [rn("HDP-R601", "HDP-R999")]},
         ok_next(s3c))
    pack("P06 K1b.7d record at its block end R2299", s25, {"before_digest": [rn("HDP-R1401", "HDP-R2299")]},
         ok_next(s25))
    pack("P07 K1b.7e record at its block end R2599", s25, {"before_digest": [rn("HDP-R2301", "HDP-R2599")]},
         ok_next(s25))
    pack("P08 mixed widths across all five parts (R1100, R2000, R2599)", s25, {"before_digest": [
        rn("HDP-R601", "HDP-R1100"), rn("HDP-R1401", "HDP-R2000"), rn("HDP-R2301", "HDP-R2599")]}, ok_next(s25))
    pack("P09 --partial K1b.7c with records R600 and R1399", s3c, {"before_digest": [rn("HDP-R601", "HDP-R1399")]},
         ok_next(s3c, "K1b.7c", 983))

    def widen_origin(d):
        rec(d, "HDP-R1400")["id"], rec(d, "HDP-R1401")["id"] = "HDP-R1999", "HDP-R2000"
    pack("P10 cross-part join with a widened origin (XD-7d-01 R1999 depends-on R231)", s25,
         {"before_digest": [hdp_edit(widen_origin)],
          "after": xd_hook(PARTS[3:], "XD-7d-01", Anchor_record="HDP-R1999", Origin_record="HDP-R1999")}, ok_next(s25))

    def groups(pairs):
        def fn(d):
            for gid, members in pairs:
                d["groups"].append({"id": gid, "shared": []})
                for m in members:
                    rec(d, m)["group"] = gid
        return hdp_edit(fn)
    pack("P11 groups G99 (K1b.7b) and G100 (K1b.7c)", s3c, {"before_digest": [groups(
        [("HDP-G99", ["HDP-R230", "HDP-R231"]), ("HDP-G100", ["HDP-R600", "HDP-R601"])])]}, ok_next(s3c))
    pack("P11b groups G999 (K1b.7b) and G1000 (K1b.7c)", s3c, {"before_digest": [groups(
        [("HDP-G999", ["HDP-R230", "HDP-R231"]), ("HDP-G1000", ["HDP-R600", "HDP-R601"])])]}, ok_next(s3c))
    ids = lambda a, b: [table_rows("K1b.7c", CH_HEAD, [[a] + C701[1:], [b] + C702[1:]])]
    for a, b in (("C-7c-100", "C-7c-101"), ("C-7c-99", "C-7c-100"), ("C-7c-1000", "C-7c-1001"),
                 ("C-7c-09", "C-7c-10")):
        pack(f"P12 earlier-part changes {a} and {b}", s3c, {"after": ids(a, b)}, ok_next(s3c))
    upd = lambda old: [rename("HDP-R231", "HDP-R599", [("HDP-R1400", "depends-on")]),
                       table_rows("K1b.7b", UP_HEAD, [["U-7b-01", "HDP-R1400", "depends-on", old, "HDP-R599"]])]
    pack("P13 later-reference update: K1b.7b retires R231 as R599 (block end), R1400 follows", s24,
         dict(R4_TOK24, after=upd("HDP-R231")), lambda e, v, d: valid(e, v, "repair K1b.7b"), rvs=rv24)
    # ---- N: negatives
    for tag, st, old, new, p in (("N01", s3c, "HDP-R601", "HDP-R1400", "K1b.7c"),
                                 ("N02", s25, "HDP-R2301", "HDP-R2600", "K1b.7e"),
                                 ("N03", s21, "HDP-R231", "HDP-R600", "K1b.7b"),
                                 ("N04", s3c, "HDP-R601", "HDP-R599", "K1b.7c")):
        pack(f"{tag} {p} record {new} outside its block", st, {"before_digest": [rn(old, new)]},
             err(f"hdp: {new} lies in {p} but outside its record block"))
    for bad in ("HDP-R0601", "HDP-R01399", "HDP-R000", "HDP-R\u0661\u0664\u0660\u0661"):
        pack(f"N05 K1b.7c record id {r8_label(bad)} is not canonical", s3c, {"before_digest": [rn("HDP-R601", bad)]},
             err(f"identity: record id {bad!r} does not use the pinned prefix HDP", absent="outside its record block"))
    for bad in ("HDP-G0100", "HDP-G00", "HDP-G\u0661\u0660\u0660"):
        pack(f"N06 group id {r8_label(bad)} is not canonical", s3c,
             {"before_digest": [groups([(bad, ["HDP-R600", "HDP-R601"])])]}, err("identity: group id"))
    for bad in ("C-7c-00", "C-7c-0100", "C-7c-\u0661\u0660\u0660", "C-7d-100"):
        pack(f"N07 change id {r8_label(bad)} declared by K1b.7c", s3c, {"after": ids(bad, "C-7c-101")},
             err(f"changes: artifacts/K1b/K1b.7c.md {bad}: change id is not"))
    pack("N08 duplicate change id C-7c-100", s3c, {"after": ids("C-7c-100", "C-7c-100")},
         err("changes: artifacts/K1b/K1b.7c.md C-7c-100: duplicate change id"))
    pack("N09 update retiring HDP-R1231 (K1b.7c's block) in K1b.7b's table", s24,
         dict(R4_TOK24, after=upd("HDP-R1231")),
         err("updates: artifacts/K1b/K1b.7b.md U-7b-01: the old target is not an ID of K1b.7b's block"), rvs=rv24)
    pack("N10 recorded XD row naming an absent HDP-R1999", s21,
         {"after": xd_hook(["K1b.7b"], "XD-7b-01", Origin_record="HDP-R1999")},
         err("xd: XD-7b-01 is recorded but HDP-R1999 is not a record in the file"))
    pack("N11 accepted K1b.7a record R002 renamed R1002", s21, {"after": [rn("HDP-R002", "HDP-R1002")]},
         lambda e, v, d: (lambda a, b: (a[0] and b[0], f"{a[1]}; {b[1]}"))(
             expect(e, "preserve: K1b.7a"), expect(e, "hdp: HDP-R1002 lies in K1b.7a but outside its record block")))
    for p, old, new in (("K1b.7c", "`HDP-R600–HDP-R1399`", "`HDP-R599–HDP-R1399`"),
                        ("K1b.7d", "`HDP-R1400–HDP-R2299`", "`HDP-R300–HDP-R2299`"),
                        ("K1b.7c", "`HDP-R600–HDP-R1399`", "`HDP-R1399–HDP-R600`"),
                        ("K1b.7c", "`HDP-R600–HDP-R1399`", "`HDP-R0600–HDP-R1399`"),
                        ("K1b.7c", "`HDP-R600–HDP-R1399`", "`HDP-R600–HDP-R01399`"),
                        ("K1b.7a", "`HDP-R001–HDP-R229`", "`HDP-R000–HDP-R229`"),
                        ("K1b.7d", "`HDP-R1400–HDP-R2299`", "`HDP-R1400–HDP-R2\u0662\u0669\u0669`"),
                        ("K1b.7e", "`HDP-R2300–HDP-R2599`", "`XXX-R2300–XXX-R2599`")):
        pack(f"N12 ledger block {p} {r8_label(new.replace('–', '..'))}", s3c, {"after": [text_edit(T, old, new)]},
             err(f"parts: {p} record block"))
    pack("N12b gap before K1b.7e (R2400-R2599) stays accepted, as before repair 8", s25,
         {"after": [text_edit(T, "`HDP-R2300–HDP-R2599`", "`HDP-R2400–HDP-R2599`"),
                    text_edit("K1b/prompts/K1b.7e.md", "- **Record IDs:** `HDP-R2300–HDP-R2599`",
                              "- **Record IDs:** `HDP-R2400–HDP-R2599`")],
          "before_digest": [rn("HDP-R2300", "HDP-R2400"), rn("HDP-R2301", "HDP-R2401")]}, ok_next(s25))
    return C


# ---------- PLAN repair 9 (Repair 8 review F1-F2): K1b/repair9/EXPECTATIONS.md C-E ----------

def fixture_pack():
    """True in a generated fixture pack (--lifecycle): the same test as partial_controls and repair8 C01/C02."""
    R = os.path.join(PACK, "artifacts", "K1", "records")
    return any(not os.path.exists(os.path.join(R, n)) or read(R, n).strip() == "{}" for n in
               ("UTI_Pregnancy_Care_Pathway.json", "GERD-Pregnancy-Care-Pathway.json"))


def r9_label(cell):
    return r8_label(cell.replace("–", ".."))


def repair9_units():
    """(name, fn) F1 grammar units (EXPECTATIONS.md C.1)."""
    U, H = [], re.escape("HDP")
    for cell, want, pre in (
            ("`HDP-R001–HDP-R229`", ((3, "001"), (3, "229")), H), ("`HDP-R230–HDP-R599`", ((3, "230"), (3, "599")), H),
            ("`HDP-R600–HDP-R1399`", ((3, "600"), (4, "1399")), H),
            ("`HDP-R1400–HDP-R2299`", ((4, "1400"), (4, "2299")), H),
            ("`HDP-R2300–HDP-R2599`", ((4, "2300"), (4, "2599")), H),
            ("`HDP-R998–HDP-R1001`", ((3, "998"), (4, "1001")), H), ("`HDP-R230-HDP-R599`", ((3, "230"), (3, "599")), H),
            ("`HDP-R230 – HDP-R599`", ((3, "230"), (3, "599")), H),
            ("`H.P-R230–H.P-R599`", ((3, "230"), (3, "599")), re.escape("H.P"))):
        U.append((f"unit F1 block accepts {r9_label(cell)}", lambda cell=cell, want=want, pre=pre: (
            lambda got: (got == want, f"got {got}"))(id_block(cell, pre))))
    for cell, pre in [(c, H) for c in (
            "`XYZ-R230–HDP-R599`", "`HDP-R230–XYZ-R599`", "`XYZ-R230–XYZ-R599`", "`XYZ-R230–ABC-R599`",
            "`hdp-R230–hdp-R599`", "`HDP-R230–hdp-R599`", "`Hdp-R230–HDP-R599`", "`HDP-R230–HdP-R599`",
            "`HDP-R230–R599`", "`R230–HDP-R599`", "`-R230–HDP-R599`", "`HDP-R230–HDPX-R599`", "`XHDP-R230–HDP-R599`",
            "`HDP-R230–HDP-HDP-R599`", "`HDP-R600–XYZ-R1399`", "`HDP-R1400–HDQ-R2299`", "`HDP-R2300–HDQ-R2599`")] \
            + [("`HXP-R230–HXP-R599`", re.escape("H.P"))]:
        U.append((f"unit F1 block rejects {r9_label(cell)}" + (" (prefix H.P is literal)" if pre != H else ""),
                  lambda cell=cell, pre=pre: (lambda got: (got is None, f"got {got}"))(id_block(cell, pre))))
    U.append(("unit F1 default pattern still parses `XYZ-R230..XYZ-R599` (raw-cell callers unchanged)",
              lambda: (lambda got: (got == ((3, "230"), (3, "599")), f"got {got}"))(id_block("`XYZ-R230–XYZ-R599`"))))

    def pinned():
        t = "## K1b.7 parts\n\n| Part | Lines | Record IDs | Region SHA-256 |\n|---|---|---|---|\n" + "".join(
            f"| {p} | {ln} | {blk.replace('HDP-R599', 'XYZ-R599')} | — |\n" for p, ln, blk in R8_TABLE)
        L = parts_ledger(t, H)[0]
        got = {p: L[p]["block"] for p in PARTS}
        ok = got["K1b.7b"] is None and all(got[p] for p in PARTS if p != "K1b.7b")
        return ok, "" if ok else f"got {got}"
    U.append(("unit F1 parts_ledger with the inventory prefix: K1b.7b `HDP-R230..XYZ-R599` None, the other four parsed",
              pinned))
    return U


def repair9_controls():
    """(name, fn) F1 pack controls on synthetic fixture packs and the real-pack C03 (EXPECTATIONS.md C.2)."""
    C, T = [], "K1b/TRACKER.md"
    s3c = parts(2, "in-review")
    s24 = parts(3, "in-review", K1b_7b="changes-requested")
    rv24 = prv(s24, K1b_7b=["accepted", "reopened"])

    def pack(name, st, ex, judge, rvs=None):
        C.append((name, lambda: in_fixture_with(st, rvs if rvs is not None else prv(st), dict(AGG_EX, **ex),
                                                lambda dst: judge(check(dst), load(dst), dst))))

    def both(p, old, new):
        return [text_edit(T, old, new), text_edit(f"K1b/prompts/{p}.md", f"- **Record IDs:** {old}",
                                                  f"- **Record IDs:** {new}")]

    def parts_only(p):
        def judge(errs, v, dst):
            good, det = expect(errs, f"parts: {p} record block")
            stray = [e for e in errs if e.startswith("prompts/")]
            return (good and not stray), (det if not stray else f"prompt metadata disagrees: {stray[:1]}")
        return judge
    B7B, B7C, B7E = "`HDP-R230–HDP-R599`", "`HDP-R600–HDP-R1399`", "`HDP-R2300–HDP-R2599`"
    for tag, p, old, new in (("Q01 F1 reviewer case:", "K1b.7b", B7B, "`HDP-R230–XYZ-R599`"),
                             ("Q02", "K1b.7b", B7B, "`XYZ-R230–HDP-R599`"), ("Q03", "K1b.7b", B7B, "`XYZ-R230–XYZ-R599`"),
                             ("Q04", "K1b.7c", B7C, "`XYZ-R600–ABC-R1399`"), ("Q05", "K1b.7c", B7C, "`hdp-R600–hdp-R1399`"),
                             ("Q06", "K1b.7c", B7C, "`HDP-R600–Hdp-R1399`"), ("Q07", "K1b.7c", B7C, "`HDP-R600–R1399`"),
                             ("Q08", "K1b.7c", B7C, "`HDP-R600–HDPX-R1399`"),
                             ("Q09", "K1b.7c", B7C, "`HDP-R600–XYZ-R1399`"),
                             ("Q10", "K1b.7e", B7E, "`HDP-R2300–HDQ-R2599`")):
        pack(f"{tag} {p} {r9_label(new)} in ledger and prompt (parts error, no prompt error)", s3c,
             {"after": both(p, old, new)}, parts_only(p))
    for tag, new in (("Q11", "`HDP-R600-HDP-R1399`"), ("Q12", "`HDP-R600 – HDP-R1399`")):
        pack(f"{tag} K1b.7c {r9_label(new)} in ledger and prompt stays valid", s3c,
             {"after": both("K1b.7c", B7C, new)}, lambda e, v, d: valid(e, v, "review K1b.7c"))
    upd = [rename("HDP-R231", "HDP-R599", [("HDP-R1400", "depends-on")]),
           table_rows("K1b.7b", UP_HEAD, [["U-7b-01", "HDP-R1400", "depends-on", "XYZ-R231", "HDP-R599"]])]
    pack("Q13 audit A1: update retiring XYZ-R231 (suffix in K1b.7b's block, wrong prefix)", s24,
         dict(R4_TOK24, after=upd), lambda e, v, d: expect(
             e, "updates: artifacts/K1b/K1b.7b.md U-7b-01: the old target 'XYZ-R231' does not use the inventory "
                "prefix HDP"), rvs=rv24)
    pack("Q14 K1b.7b `HDP-R230..XYZ-R599` in the tracker only: prompt and parts errors", s3c,
         {"after": [text_edit(T, B7B, "`HDP-R230–XYZ-R599`")]},
         lambda e, v, d: (lambda a, b: (a[0] and b[0], f"{a[1]}; {b[1]}"))(
             expect(e, "prompts/K1b.7b: Record IDs"), expect(e, "parts: K1b.7b record block")))

    def real_cells():
        if fixture_pack():
            return True, "skipped in a generated fixture pack; run in the real pack"
        v = load(PACK)
        got = {p: v["parts"][p]["block"] for p in PARTS}
        want = {p: id_block(blk, re.escape("HDP")) for p, _, blk in R8_TABLE}
        return got == want and all(got.values()), f"{got}"
    C.append(("C03 the five real ledger cells parse with the inventory prefix at both ends", real_cells))
    return C


def repair9_scope():
    """(name, d, want, only) direct scope_errors controls (EXPECTATIONS.md E.1). want: None = no error, else each
    listed text must occur; only: no other error."""
    hdp = "artifacts/K1/records/hypertensive-disorders-pregnancy-care-pathway.json"
    rp = {AGG: hdp, **{q: hdp for q in PARTS}}
    row = {p: [p, ln, blk, R8_DIGEST_7A if p == "K1b.7a" else "—"] for p, ln, blk in R8_TABLE}
    Z, NZ = "0" * 64, hashlib.sha256(b"repair 9").hexdigest()
    with_dg = lambda p, dg, **c: [c.get("part", p), c.get("lines", row[p][1]), c.get("blk", row[p][2]), dg]

    def D(item, rows, moved=None, changed=None, present=None, state="in-review"):
        return {"item": item, "changed": changed or ["K1b/TRACKER.md", "artifacts/K1b/PLAN.md"],
                "present": present or {"artifacts/K1b/PLAN.md"}, "rows": [item] if moved is None else moved, "top": [],
                "lock": False, "inventory": False, "recpath": rp, "state": state, "blocked": False,
                "ledger": [r for r, (o, n) in rows.items() if o != n], "struct": [], "ledger_rows": dict(rows)}
    cell = lambda p: f"changes the region SHA-256 cell of {p} in the K1b.7 parts ledger"
    frozen = lambda p: f"changes the K1b.7 parts ledger row of {p}, which carries a region SHA-256"
    ok4 = {p: ([p, row[p][1], blk_old, "—"], row[p]) for p, blk_old in (
        ("K1b.7b", "`HDP-R230–HDP-R339`"), ("K1b.7c", "`HDP-R340–HDP-R609`"), ("K1b.7d", "`HDP-R610–HDP-R919`"),
        ("K1b.7e", "`HDP-R920–HDP-R999`"))}
    ext = dict(changed=[hdp, "artifacts/K1b/K1b.7b.md", "K1b/TRACKER.md"], present={hdp, "artifacts/K1b/K1b.7b.md"})
    return [
        ("S01 F2 reviewer case: K1b.7b empty digest -> 64 zeros", D("PLAN", {"K1b.7b": (row["K1b.7b"],
                                                                                       with_dg("K1b.7b", Z))}),
         [cell("K1b.7b")], True),
        ("S02 K1b.7b empty digest -> a valid nonzero SHA-256", D("PLAN", {"K1b.7b": (row["K1b.7b"],
                                                                                    with_dg("K1b.7b", NZ))}),
         [cell("K1b.7b")], True),
        ("S03 K1b.7b empty digest -> K1b.7a's digest", D("PLAN", {"K1b.7b": (row["K1b.7b"],
                                                                            with_dg("K1b.7b", R8_DIGEST_7A))}),
         [cell("K1b.7b")], True),
        ("S04 K1b.7a accepted digest changed", D("PLAN", {"K1b.7a": (row["K1b.7a"], with_dg("K1b.7a", NZ))}),
         [cell("K1b.7a"), frozen("K1b.7a")], True),
        ("S05 K1b.7a accepted digest removed", D("PLAN", {"K1b.7a": (row["K1b.7a"], with_dg("K1b.7a", "—"))}),
         [cell("K1b.7a"), frozen("K1b.7a")], True),
        ("S06 K1b.7c block reallocated and digest added", D("PLAN", {"K1b.7c": (row["K1b.7c"], with_dg(
            "K1b.7c", Z, blk="`HDP-R601–HDP-R1399`"))}), [cell("K1b.7c")], True),
        ("S07 K1b.7b digest added with a PLAN documentation change", D("PLAN", {"K1b.7b": (row["K1b.7b"],
                                                                                          with_dg("K1b.7b", Z))}),
         [cell("K1b.7b")], True),
        ("S08 K1b.7c Lines and digest changed", D("PLAN", {"K1b.7c": (row["K1b.7c"], with_dg(
            "K1b.7c", Z, lines="551–990"))}), [cell("K1b.7c"), "changes the source lines of K1b.7c"], True),
        ("S09 digest added and another batch row (K1b.7c) moved", D("PLAN", {"K1b.7b": (row["K1b.7b"], with_dg(
            "K1b.7b", Z))}, moved=["PLAN", "K1b.7c"]), [cell("K1b.7b"), "changes batch tracker row K1b.7c"], True),
        ("S10a K1b.7b ledger row removed", D("PLAN", {"K1b.7b": (row["K1b.7b"], None)}),
         ["removes the K1b.7 parts ledger row of K1b.7b"], True),
        ("S10b K1b.7a ledger row removed", D("PLAN", {"K1b.7a": (row["K1b.7a"], None)}),
         ["removes the K1b.7 parts ledger row of K1b.7a"], True),
        ("S11 new ledger row carrying a digest", D("PLAN", {"K1b.7a": (None, row["K1b.7a"])}),
         ["adds the K1b.7 parts ledger row of K1b.7a with a region SHA-256"], True),
        ("S20 the Repair 8 allocation-only amendment", D("PLAN", ok4), None, True),
        ("S21 K1b.7c block only; K1b.7a digest unchanged", D("PLAN", {"K1b.7c": (row["K1b.7c"], with_dg(
            "K1b.7c", "—", blk="`HDP-R601–HDP-R1399`")), "K1b.7a": (row["K1b.7a"], row["K1b.7a"])}), None, True),
        ("S22 documentation only, empty digests unchanged", D("PLAN", {p: (row[p], row[p]) for p in PARTS}), None,
         True),
        ("S23 initial table creation (five new rows, digests —)", D("PLAN", {p: (None, with_dg(p, "—"))
                                                                             for p in PARTS}), None, True),
        ("S24 extraction K1b.7b writes its own digest", D("K1b.7b", {"K1b.7b": (row["K1b.7b"], with_dg(
            "K1b.7b", NZ))}, **ext), None, True),
        ("S25 extraction repair K1b.7b replaces its own digest", D("K1b.7b", {"K1b.7b": (with_dg("K1b.7b", NZ),
                                                                                         with_dg("K1b.7b", Z))},
                                                                   **ext), None, True),
        ("S26 extraction K1b.7b writes K1b.7c's digest", D("K1b.7b", {"K1b.7c": (row["K1b.7c"], with_dg(
            "K1b.7c", Z))}, **ext), ["scope: K1b.7b (extraction) changes the K1b.7 parts ledger row of K1b.7c"], False),
        ("S27 consolidation K1b.8 changes K1b.7e's row", D("K1b.8", {"K1b.7e": (row["K1b.7e"], with_dg(
            "K1b.7e", Z))}, changed=["K1b/TRACKER.md"], state="in-progress"),
         ["scope: K1b.8 (consolidation) changes the K1b.7 parts ledger row of K1b.7e"], True),
    ]


def scope_judge(errs, want, only):
    if want is None:
        return not errs, errs[:2] or ""
    hits = [expect(errs, w) for w in want]
    good = all(h[0] for h in hits) and (not only or len(errs) == len(want))
    return good, "; ".join(h[1] for h in hits) + ("" if good or not only else f" (all errors: {errs})")


R9_GIT = {}


def r9_git(*a, cwd):
    return subprocess.run(["git", "-c", "user.name=repair9", "-c", "user.email=repair9@localhost", "-c",
                           "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null", *a], cwd=cwd,
                          capture_output=True, text=True, env=dict(os.environ, GIT_CONFIG_NOSYSTEM="1"))


def r9_scope_case(item, base_edits, target_edits, via=None):
    """This checker's real --scope in a temporary repository holding a copy of the pack: base = pack + base_edits,
    target = pack + target_edits (both committed on the pack). via (repair 10) picks the path the copied checker is
    run through: None (as created), "physical", "alias" or "combined" (r10_checker). Returns (exit, errors, stderr)."""
    r9_repo()
    repo, shas = R9_GIT["repo"], []
    for edits in (base_edits, target_edits):
        r9_git("checkout", "-qf", "--detach", "pack", cwd=repo)
        for rel, fn in edits:
            p = os.path.join(repo, "composition", rel)
            t = read(p)
            new = fn(t)
            if new == t:
                raise FixtureError(f"fixture: edit of {rel} changed nothing")
            open(p, "w", encoding="utf-8").write(new)
        r9_git("add", "-A", cwd=repo)
        r9_git("commit", "-q", "--allow-empty", "-m", "case", cwd=repo)
        shas.append(r9_git("rev-parse", "HEAD", cwd=repo).stdout.strip())
    r9_git("checkout", "-qf", "--detach", "pack", cwd=repo)
    return r9_run_scope(item, shas, via)


def r9_run_scope(item, revs, via=None):
    """The copied checker's --scope item revs... in the temporary repository: (exit, errors, stderr)."""
    r = subprocess.run([sys.executable, "-I", *(["-O"] if sys.flags.optimize else []), r10_checker(via),
                        "--scope", item, *revs], capture_output=True, text=True)
    if "Traceback" in r.stderr:
        raise FixtureError("scope run crashed: " + r.stderr.strip().splitlines()[-1])
    return r.returncode, [l[len("ERROR: "):] for l in r.stdout.splitlines() if l.startswith("ERROR: ")], r.stderr


def r9_verdict(it, rc, errs, stderr, want, only=True):
    """Judge one temporary-history scope run. Only exit 0 (no errors) or 1 (errors) is a scope decision; any other
    exit is a harness or Git failure, reported with the subprocess's stderr and never counted as a rejection."""
    if rc not in (0, 1):
        tail = " | ".join(l.strip()[:200] for l in stderr.strip().splitlines()[-3:]) or "(empty)"
        return False, f"[{it}] harness failure: scope subprocess exited {rc} (expected 0 or 1, so no scope " \
                      f"decision was made); stderr: {tail}"
    good, det = scope_judge(errs, want, only)
    return good and rc == (0 if want is None else 1), f"[{it}] exit {rc}; {det}"


def r9_repo():
    """The temporary repository holding a copy of the pack, tagged "pack" (created once per self-test)."""
    if "repo" not in R9_GIT:
        tmp = tempfile.mkdtemp(prefix="r9-git-")
        R9_GIT["tmp"], R9_GIT["repo"] = tmp, os.path.join(tmp, "repo")
        shutil.copytree(PACK, os.path.join(R9_GIT["repo"], "composition"), ignore=shutil.ignore_patterns("__pycache__"))
        for a in (("init", "-q"), ("add", "-A"), ("commit", "-qm", "pack"), ("tag", "pack")):
            r = r9_git(*a, cwd=R9_GIT["repo"])
            if r.returncode:
                raise FixtureError(f"git {a[0]}: {r.stderr.strip()[:200]}")
    return R9_GIT["repo"]


def r10_checker(via=None):
    """The copied checker's path in the temporary repository, reached physically or through genuine symlinks
    (repair 10): "alias" = <tmp>/alias/repo/... with <tmp>/alias -> physical <tmp>; "combined" =
    <tmp>/alias/pack/... with <tmp>/pack -> physical <tmp>/repo/composition (both a directory and a pack alias)."""
    repo = r9_repo()
    if via is None:
        return os.path.join(repo, "composition", "K1b", "check-batches.py")
    tmp, phys = R9_GIT["tmp"], os.path.realpath(R9_GIT["tmp"])
    for link, target in (("alias", phys), ("pack", os.path.join(phys, "repo", "composition"))):
        if not os.path.islink(os.path.join(tmp, link)):
            os.symlink(target, os.path.join(tmp, link))
    base = {"physical": os.path.join(phys, "repo", "composition"), "alias": os.path.join(tmp, "alias", "repo",
            "composition"), "combined": os.path.join(tmp, "alias", "pack")}[via]
    return os.path.join(base, "K1b", "check-batches.py")


def repair9_git(via=None):
    """(name, fn) real --scope controls over temporary git histories (EXPECTATIONS.md E.2); via: r10_checker."""
    T, Z, NZ = "K1b/TRACKER.md", "0" * 64, hashlib.sha256(b"repair 9").hexdigest()
    led = parts_ledger(read(PACK, T))[0] if os.path.exists(os.path.join(PACK, T)) else {}
    E = next((p for p in PARTS if p in led and code(led[p]["raw"][3]) in ("—", "")), None)
    A = next((p for p in PARTS if p in led and re.fullmatch(r"[0-9a-f]{64}", code(led[p]["raw"][3]))), None)

    def line_of(t, p):
        sec = t.split("\n## K1b.7 parts", 1)[-1].split("\n## ", 1)[0]
        hit = [l for l in sec.split("\n") if l.startswith("|") and cells(l)[:1] == [p]]
        if len(hit) != 1:
            raise FixtureError(f"fixture: ledger row of {p} occurs {len(hit)} times")
        return hit[0]

    def cell(p, k, val):
        def f(t):
            l = line_of(t, p)
            c = cells(l)
            c[k] = val(c[k]) if callable(val) else val
            return t.replace(l, "| " + " | ".join(c) + " |")
        return (T, f)

    def batch(item, k, val):
        def f(t):
            hit = [l for l in t.split("\n") if l.startswith(f"| {item} | [")]
            if len(hit) != 1:
                raise FixtureError(f"fixture: batch row {item} occurs {len(hit)} times")
            c = cells(hit[0])
            c[k] = val(c[k]) if callable(val) else val
            return t.replace(hit[0], "| " + " | ".join(c) + " |")
        return (T, f)
    up = lambda blk: re.sub(r"-R([0-9]+)", lambda m: "-R" + succ(m.group(1)), blk, count=1)
    plan_doc = ("artifacts/K1b/PLAN.md", lambda t: t + "\nRepair 9 git-history control line.\n")

    def drop_ledger(t):
        a = t.index("\n## K1b.7 parts")
        b = t.find("\n## ", a + 1)
        return t[:a] + (t[b:] if b >= 0 else "\n")
    cell_msg = lambda p: f"changes the region SHA-256 cell of {p} in the K1b.7 parts ledger"
    rm_msg = lambda p: f"removes the K1b.7 parts ledger row of {p}"
    G = []

    def case(name, need, item, base, target, want, only=True):
        def fn():
            if fixture_pack():
                return True, "skipped in a generated fixture pack; run in the real pack"
            if any(x is None for x in need):
                return True, "not applicable: the real ledger has no such part"
            it = item() if callable(item) else item
            return r9_verdict(it, *r9_scope_case(it, base(), target(), via), want() if callable(want) else want,
                              only)
        G.append((name, fn))
    n = lambda: []
    case("G01 F2 reviewer case: first empty-digest part -> 64 zeros", [E], "PLAN", n,
         lambda: [cell(E, 3, Z)], lambda: [cell_msg(E)])
    case("G02 first empty-digest part -> a valid nonzero SHA-256", [E], "PLAN", n, lambda: [cell(E, 3, NZ)],
         lambda: [cell_msg(E)])
    case("G03 first empty-digest part -> another part's digest", [E, A], "PLAN", n,
         lambda: [cell(E, 3, led[A]["raw"][3])], lambda: [cell_msg(E)])
    case("G04 accepted digest changed", [A], "PLAN", n, lambda: [cell(A, 3, f"`{NZ}`")],
         lambda: [cell_msg(A), f"changes the K1b.7 parts ledger row of {A}, which carries a region SHA-256"])
    case("G05 accepted digest removed", [A], "PLAN", n, lambda: [cell(A, 3, "—")],
         lambda: [cell_msg(A), f"changes the K1b.7 parts ledger row of {A}, which carries a region SHA-256"])
    case("G06 block reallocated and digest added on the first empty-digest part", [E], "PLAN", n,
         lambda: [cell(E, 2, up), cell(E, 3, Z)], lambda: [cell_msg(E)])
    case("G07 digest added with a PLAN documentation change", [E], "PLAN", n, lambda: [cell(E, 3, Z), plan_doc],
         lambda: [cell_msg(E)])
    case("G08 Lines and digest changed on the first empty-digest part", [E], "PLAN", n,
         lambda: [cell(E, 1, lambda c: c + "0"), cell(E, 3, Z)],
         lambda: [cell_msg(E), f"changes the source lines of {E}"])
    case("G09 digest added and K1b.8's evidence changed", [E], "PLAN", n,
         lambda: [cell(E, 3, Z), batch("K1b.8", 4, lambda c: c + " (repair 9 control)")],
         lambda: [cell_msg(E), "changes batch tracker row K1b.8"])
    case("G10a ledger row of the first empty-digest part deleted", [E], "PLAN", n,
         lambda: [(T, lambda t: t.replace(line_of(t, E) + "\n", ""))], lambda: [rm_msg(E)])
    case("G10b ledger row renamed K1b.7x", [E], "PLAN", n, lambda: [cell(E, 0, "K1b.7x")], lambda: [rm_msg(E)])
    case("G10c ledger row given an extra cell", [E], "PLAN", n,
         lambda: [(T, lambda t: t.replace(line_of(t, E), line_of(t, E) + " x |"))], lambda: [rm_msg(E)])
    case("G10d ledger heading renamed", [E], "PLAN", n,
         lambda: [(T, lambda t: t.replace("\n## K1b.7 parts", "\n## K1b.7 sections"))],
         lambda: [rm_msg(p) for p in PARTS])
    case("G20 allocation-only amendment of every empty-digest part", [E], "PLAN",
         lambda: [cell(p, 2, up) for p in PARTS if code(led[p]["raw"][3]) in ("—", "")], n, None)
    case("G21 block only on the first empty-digest part", [E], "PLAN", n, lambda: [cell(E, 2, up)], None)
    case("G22 PLAN documentation only", [], "PLAN", n, lambda: [plan_doc], None)
    case("G23 initial table creation, digests —", [], "PLAN", lambda: [(T, drop_ledger)],
         lambda: [cell(p, 3, "—") for p in PARTS if code(led[p]["raw"][3]) not in ("—", "")], None)
    case("G23n table created with an existing digest", [A], "PLAN", lambda: [(T, drop_ledger)], n,
         lambda: [f"adds the K1b.7 parts ledger row of {A} with a region SHA-256"])
    case("G24 extraction writes its own digest (first empty-digest part)", [E], lambda: E, n,
         lambda: [batch(E, 3, "in-progress"), cell(E, 3, f"`{NZ}`")], None)
    case("G25 extraction repair replaces its own digest", [E], lambda: E, lambda: [cell(E, 3, f"`{NZ}`")],
         lambda: [cell(E, 3, f"`{Z}`")], None)
    case("G26 extraction changes another part's digest", [E, A], lambda: E, n, lambda: [cell(A, 3, f"`{NZ}`")],
         lambda: [f"scope: {E} (extraction) changes the K1b.7 parts ledger row of {A}"], False)
    case("G27 consolidation changes a part's digest", [A], "K1b.8", n, lambda: [cell(A, 3, f"`{NZ}`")],
         lambda: [f"scope: K1b.8 (consolidation) changes the K1b.7 parts ledger row of {A}"])
    return G


R10_RANGE = ("ae18b8efd1983c1bdf4395e0ac20156083ca5d32", "f44065c1c3bd7159d4b3c4d40d3fb45e17a44c58")


def repair10_controls():
    """(name, fn) PLAN repair 10 (Repair 9 review F3 + O1): Git scope through physical paths and genuine symlink
    aliases (K1b/repair10/EXPECTATIONS.md D)."""
    G = {via: dict(repair9_git(via)) for via in ("physical", "alias", "combined")}
    g = lambda via, name: next(fn for n, fn in G[via].items() if n.startswith(name + " "))
    links = lambda *ls: all(os.path.islink(os.path.join(R9_GIT["tmp"], l)) for l in ls)

    def gated(fn):
        def run():
            if fixture_pack():
                return True, "skipped in a generated fixture pack; run in the real pack"
            return fn()
        return run

    def aliased(via, name):
        def run():
            ok, det = g(via, name)()
            real = links("alias") if via == "alias" else links("alias", "pack")
            return ok and real, det + ("" if real else " (alias is not a symlink)")
        return run

    def direct(alias):
        def run():
            have = all(subprocess.run(["git", "-C", PACK, "cat-file", "-e", c + "^{commit}"],
                                      capture_output=True).returncode == 0 for c in R10_RANGE)
            if not have:
                return True, "not applicable: not a Git checkout holding the Repair 9 submission range"
            tmp = tempfile.mkdtemp(prefix="r10-pack-")
            try:
                os.symlink(os.path.realpath(PACK), os.path.join(tmp, "pack"))
                outs = []
                for base in [os.path.realpath(PACK)] + ([os.path.join(tmp, "pack")] if alias else []):
                    r = subprocess.run([sys.executable, "-I", *(["-O"] if sys.flags.optimize else []),
                                        os.path.join(base, "K1b", "check-batches.py"), "--scope", "PLAN", *R10_RANGE],
                                       capture_output=True, text=True)
                    outs.append((r.returncode, r.stdout, r.stderr))
                rc, out, err = outs[-1]
                same = outs[0][:2] == outs[-1][:2]
                good = rc == 0 and ": 16 file(s) changed" in out and out.rstrip().endswith("scope: 0 error(s)") \
                    and same and (not alias or os.path.islink(os.path.join(tmp, "pack")))
                ls = out.strip().splitlines() or [""]
                tail = (ls[0].split(": ")[-1] + "; " if len(ls) > 1 else "") + ls[-1] + \
                    ("; stderr: " + err.strip().splitlines()[-1] if err.strip() else "")
                return good, f"{'symlinked' if alias else 'physical'} checker exit {rc}; {tail}" + \
                    ("" if not alias else "; output identical to the physical run" if same
                     else "; output differs from the physical run")
            finally:
                shutil.rmtree(tmp, ignore_errors=True)
        return run

    def out_of_scope():
        edit = [("CASES.md", lambda t: t + "\nRepair 10 out-of-scope control line.\n")]
        res = {via: r9_scope_case("PLAN", [], edit, via) for via in ("alias", "physical")}
        v = {via: r9_verdict("PLAN", *res[via], ["scope: PLAN (planning) may not change CASES.md"]) for via in res}
        same = res["alias"][:2] == res["physical"][:2]
        return v["alias"][0] and v["physical"][0] and same and links("alias"), \
            f"alias {v['alias'][1]}; physical result identical: {same}"

    def git_failure():
        rc, errs, err = r9_run_scope("PLAN", ["f" * 40, "pack"])
        ok, det = r9_verdict("PLAN", rc, errs, err, ["changes the region SHA-256 cell"])
        good = rc == 2 and "fatal:" in err and not ok and "harness failure" in det and "exited 2" in det \
            and "fatal:" in det
        return good, f"subprocess exit {rc}; judged {'PASS' if ok else 'FAIL'}: {det[:300]}"

    return [
        ("P1 physical checker, permitted block reallocation (G21)", gated(g("physical", "G21"))),
        ("P2 aliased checker (directory symlink), permitted block reallocation (G21)", gated(aliased("alias", "G21"))),
        ("P3 physical checker, digest written into the empty cell (G01)", gated(g("physical", "G01"))),
        ("P4 aliased checker (directory symlink), digest written into the empty cell (G01)",
         gated(aliased("alias", "G01"))),
        ("P5 real checkout, physical checker, --scope PLAN over the Repair 9 submission", gated(direct(False))),
        ("P6 real checkout, checker through a symlink to the pack, same range and output", gated(direct(True))),
        ("P7 combined directory and pack symlinks, digest written into the empty cell (G01)",
         gated(aliased("combined", "G01"))),
        ("P8 aliased and physical checkers reject an out-of-scope file (CASES.md)", gated(out_of_scope)),
        ("P9 unexpected Git failure exposes its stderr and is never a scope rejection", gated(git_failure)),
    ]


def run_control(name, fn):
    try:
        ok, detail = fn()
    except FixtureError as e:
        ok, detail = False, f"fixture setup failed: {e}"
    except Exception:
        ok, detail = False, "unexpected exception: " + traceback.format_exc().strip().splitlines()[-1]
    print(("PASS" if ok else "FAIL") + f": {name}" + (f" -> {detail}" if detail else ""))
    return ok


def expect(errs, want):
    hit = [e for e in errs if e.startswith(want) or want in e]
    return bool(hit), (hit[0] if hit else f"expected '{want}', got {errs[:2] or 'no error'}")


def valid(errs, v, want):
    got = next_action(v)
    good = not errs and got == want and len(claimable(v)) <= 1
    return good, (f"next '{got}'" if good else
                  f"errors {errs[:2]}, next '{got}' (expected '{want}'), claimable {claimable(v)} (at most one)")


def self_test(only=None):
    """All controls; with only, just the controls whose names contain that text (fault-injection runs)."""
    global run_control
    if only is not None:
        full = run_control

        def run_control(name, fn):
            return full(name, fn) if only in name else True
    try:
        return _self_test()
    finally:
        if only is not None:
            run_control = full


def _self_test():
    ok = True
    real = check()
    ok &= run_control("real pack: 0 errors", lambda: (not real, "; ".join(real[:3])))
    ok &= run_control("real pack: one next action", lambda: (bool(next_action(load(PACK))), next_action(load(PACK))))
    for name, st, rvs, ex, want in lifecycle():
        ok &= run_control(f"lifecycle {name}", lambda st=st, rvs=rvs, ex=ex, want=want:
                          valid(*in_fixture(st, rvs, ex), want))
    for name, st, rvs, ex, err, nxt in state_controls() + part_controls():
        def f(st=st, rvs=rvs, ex=ex, err=err, nxt=nxt):
            errs, v = in_fixture(st, rvs, ex)
            return valid(errs, v, nxt) if err is None else expect(errs, err)
        ok &= run_control(f"state {name}", f)
    for seq in sequences():
        ok &= run_sequence(*seq)
    base6 = upto(2, "in-review")
    clean, _ = in_fixture(base6)
    ok &= run_control("planning base fixture (lifecycle 6) is valid", lambda: (not clean, clean[:2] or ""))
    for name, ex, want in planning_controls():
        ok &= run_control(f"planning {name}", lambda ex=ex, want=want: expect(in_fixture(base6, None, ex)[0], want))
    for name, fn in partial_controls():
        ok &= run_control(f"partial {name}", fn)
    for name, d, want in scope_controls():
        ok &= run_control(f"scope {name}", lambda d=d, want=want:
                          (lambda e: (not e, e[:2] or "") if want is None else expect(e, want))(scope_errors(d)))
    # PLAN repair 4 (review F1-F5): regression controls, digest agreement, end-to-end lifecycle
    ok &= run_repair4(repair4_controls())
    for name, fn in digest_controls():
        ok &= run_control(name, fn)
    ok &= e2e_run()     # steps depend on earlier steps' recorded digests: filter with 'e2e' to run them all
    for name, st, rvs, ex, want in e2e_negatives():
        ok &= run_control(f"e2e skip {name}", lambda st=st, rvs=rvs, ex=ex, want=want:
                          expect(in_fixture(st, rvs, ex)[0], want))
    # PLAN repair 5 (re-review R1, R2, O1): K1b/repair5/EXPECTATIONS.md rows and the repair 5 lifecycle
    for name, fn in repair5_controls():
        ok &= run_control(name, fn)
    ok &= e2e5_run()    # steps depend on earlier steps' recorded digests: filter with 'repair5 E2E' to run them all
    # PLAN repair 7 (D-K1b-3): canonical cross-part ledger IDs, artifacts/K1b/PLAN.md X3-X5
    ok &= run_repair4(repair7_controls(), "repair7")
    # PLAN repair 8 (D-K1b-4 items 6-7): K1b/repair8/EXPECTATIONS.md A-F
    for name, fn in repair8_units():
        ok &= run_control(f"repair8 {name}", fn)
    for name, d, want in repair8_scope():
        ok &= run_control(f"repair8 scope {name}", lambda d=d, want=want:
                          (lambda e: (not e, e[:2] or "") if want is None else expect(e, want))(scope_errors(d)))
    for name, fn in repair8_controls():
        ok &= run_control(f"repair8 {name}", fn)
    # PLAN repair 9 (Repair 8 review F1-F2): K1b/repair9/EXPECTATIONS.md C-E
    for name, fn in repair9_units() + repair9_controls():
        ok &= run_control(f"repair9 {name}", fn)
    for name, d, want, only in repair9_scope():
        ok &= run_control(f"repair9 scope {name}", lambda d=d, want=want, only=only:
                          scope_judge(scope_errors(d), want, only))
    git = repair9_git()
    if fixture_pack():
        # the git-history controls describe the real pack's ledger: one entry in a generated fixture pack
        ok &= run_control("repair9 G01-G27 skipped in a generated fixture pack (stub or absent records); run in the "
                          "real pack", lambda: (True, "fixture"))
    else:
        for name, fn in git:
            ok &= run_control(f"repair9 {name}", fn)
    # PLAN repair 10 (Repair 9 review F3 + O1): K1b/repair10/EXPECTATIONS.md D
    for name, fn in repair10_controls():
        ok &= run_control(f"repair10 {name}", fn)
    if "tmp" in R9_GIT:
        shutil.rmtree(R9_GIT.pop("tmp"), ignore_errors=True)
        R9_GIT.clear()
    print("self-test:", "all controls passed" if ok else "FAILED")
    return ok


def lifecycle_run():
    """Each lifecycle state as a complete pack; the copied checker runs inside it (plain, --next, --self-test)."""
    ok = True
    for name, st, rvs, ex, want in lifecycle():
        tmp = tempfile.mkdtemp()
        try:
            dst = build(os.path.join(tmp, "composition"), st, rvs, ex)
            c = os.path.join(dst, "K1b", "check-batches.py")
            run = lambda *a: subprocess.run([sys.executable, "-I", c, *a], capture_output=True, text=True)
            plain, nxt, selft = run(), run("--next"), run("--self-test")
            good = (plain.returncode == 0 and nxt.stdout.strip() == want and selft.returncode == 0
                    and "Traceback" not in plain.stderr + nxt.stderr + selft.stderr)
            print(("PASS" if good else "FAIL") + f": lifecycle {name}: check exit {plain.returncode}, "
                  f"next '{nxt.stdout.strip()}', self-test exit {selft.returncode} "
                  f"({selft.stdout.count(chr(10) + 'PASS') + selft.stdout.startswith('PASS')} controls passed)")
            if not good:
                for l in (plain.stdout + selft.stdout + selft.stderr).splitlines():
                    if l.startswith(("ERROR", "FAIL", "Traceback")):
                        print("   ", l)
            ok &= good
        finally:
            shutil.rmtree(tmp)
    print("lifecycle:", "all states passed" if ok else "FAILED")
    return ok


# ---------- per-batch record-checker controls ----------

def record_controls(path):
    corpus = os.path.join(os.path.dirname(PACK), "corpus")
    checker = os.path.join(PACK, "artifacts", "K1", "check-records.py")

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
    cases = [("unmodified copy (positive)", None, lambda d: True),
             ("wrong document hash", "E-HASH", c_hash), ("excerpt not at its lines", "E-EXCERPT", c_excerpt),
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
            r = subprocess.run([sys.executable, "-I", checker, "--corpus", corpus, p], capture_output=True, text=True)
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


def sample(path, sha, k=10, within=None):
    if not re.fullmatch(r"[0-9a-f]{40}", sha):
        print("usage error: TARGET_SHA must be a full 40-character commit SHA", file=sys.stderr)
        return 2
    d = json.load(open(path, encoding="utf-8"))
    if within:
        d = region(d, within)
    rng = random.Random(int(sha, 16))
    ids = [r["id"] for r in d["requirements"]]
    pick = sorted(rng.sample(range(len(ids)), min(k, len(ids))))
    an = [c["lines"] for c in d["coverage"] if c["disposition"] == "analyzed"]
    ex = [c["lines"] for c in d["coverage"] if c["disposition"] == "excluded"]
    print(f"sample seed {sha} from {os.path.basename(path)}" + (f" lines {within[0]}-{within[1]}" if within else "")
          + f" ({len(ids)} records)")
    print("records:", ", ".join(ids[i] for i in pick))
    print("analyzed segments (source-to-record):", sorted(rng.sample(an, min(3, len(an)))))
    print("excluded segments:", sorted(rng.sample(ex, min(2, len(ex)))))
    return 0


# ---------- partial validation of the cumulative K1b.7 records file (README §8.1.5) ----------

def classify_file(path, end, nlines, forward=(), final=False, root=PACK):
    """The classified accepted-checker run on a records file whose extent ends at END (all of it when final);
    forward: {(record id, condition id, (first, last))} of open forward-citation rows."""
    d = json.load(open(path, encoding="utf-8"))
    return classify(pinned_run_doc(root, d, os.path.join(os.path.dirname(root), "corpus"), os.path.basename(path)),
                    d, nlines if final else end, nlines, set(forward))


def partial_check(root, part):
    """--partial PART: validate PART as a complete submission of the intact cumulative file (README §8.1.5). The
    extent is every part with content, so a repaired earlier part is validated with the later parts still in the
    file; those parts are protected by their acceptance digests. Returns (errors, context, v)."""
    v = load(root)
    E = list(v["shape"]) + parts_shape(v)
    if v["hdp"] is None and not v["hdp_error"]:
        E.append(f"partial: {v['recpath'].get(AGG)} does not exist")
        return E, {"extent": 0, "diags": None}, v
    if v["st"].get(part) in (None, "queued", "ready"):
        E.append(f"partial: {part} is {v['st'].get(part)}; only a claimed, submitted or accepted part is validated")
    errs, ctx = hdp_context(v, submitting=part) if not E else ([], {"extent": 0, "diags": None})
    return E + errs, ctx, v


def partial_cli(part):
    if part not in PARTS:
        print(f"usage error: PART must be one of {PARTS}", file=sys.stderr)
        return 2
    E, ctx, v = partial_check(PACK, part)
    n = int(next(r for r in v["inv"] if r["batch"] == AGG)["lines"])
    ext = ctx["extent"]
    print(f"partial {part}: extracted extent lines 1-{ext} of {n}" + (
        " (complete source: the accepted checker must pass with no diagnostic)" if ext == n else
        " (accepted checker diagnostics classified; this is not a full K1a checker pass)"))
    for l in ctx.get("diags") or []:
        print("accepted checker:", l)
    for e in E:
        print("ERROR:", e)
    print(f"partial: {len(E)} error(s)")
    return 1 if E else 0


def digest_cli(part, raw):
    v = load(PACK)
    if v["hdp"] is None:
        print(f"error: {v['recpath'].get(AGG)} does not exist", file=sys.stderr)
        return 2
    rng = v["parts"][part]["lines"]
    if raw:
        print(raw_digest(v["hdp"], rng))
        return 0
    errs, ctx = hdp_context(v)
    dg, probs = acceptance_digest(v["hdp"], rng, ctx["strip"][part])
    bad = probs + [e for e in errs if e.startswith(("changes:", "updates:", "identity:"))]
    for x in bad:
        print("ERROR:", x, file=sys.stderr)
    if bad:
        print(f"digest: withheld for {part} ({len(bad)} error(s)); --raw is diagnostic only and never recorded",
              file=sys.stderr)
        return 1
    print(dg)
    return 0


def main(argv):
    a = argv[1:]
    try:
        if a[:1] == ["--self-test"] and len(a) <= 2:
            return 0 if self_test(a[1] if len(a) == 2 else None) else 1
        if a == ["--lifecycle"]:
            return 0 if lifecycle_run() else 1
        if a == ["--next"]:
            print(next_action(load(PACK)))
            return 0
        if len(a) in (3, 4) and a[0] == "--scope":
            return scope_cli(a[1], a[2], a[3] if len(a) == 4 else "HEAD")
        if len(a) == 2 and a[0] == "--controls":
            return 0 if record_controls(a[1]) else 1
        if len(a) in (3, 4) and a[0] == "--sample":
            return sample(a[1], a[2], int(a[3]) if len(a) == 4 else 10)
        if len(a) in (3, 4) and a[0] == "--part-sample":
            v = load(PACK)
            return sample(os.path.join(PACK, v["recpath"][AGG]), a[2], int(a[3]) if len(a) == 4 else 10,
                          v["parts"][a[1]]["lines"])
        if len(a) == 2 and a[0] == "--partial":
            return partial_cli(a[1])
        if len(a) in (2, 3) and a[0] == "--digest" and a[1] in PARTS and a[2:] in ([], ["--raw"]):
            return digest_cli(a[1], a[2:] == ["--raw"])
        if a:
            print(__doc__, file=sys.stderr)
            return 2
        errs = check()
    except (OSError, ValueError, subprocess.CalledProcessError) as e:
        print(f"error: {e}", file=sys.stderr)
        for l in (getattr(e, "stderr", None) or "").strip().splitlines()[-3:]:
            print(f"  stderr: {l[:300]}", file=sys.stderr)
        return 2
    for e in errs:
        print("ERROR:", e)
    print(f"check-batches: {len(errs)} error(s)")
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
