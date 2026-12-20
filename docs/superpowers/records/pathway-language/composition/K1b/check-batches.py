#!/usr/bin/env python3
"""K1b batch-pack checks (stdlib only).

usage: check-batches.py                  check the real pack: inventory, prompts, method lock, states, serial order
       check-batches.py --next           print the single next action for the real pack (README §6 rule 1)
       check-batches.py --scope ID BASE [TARGET]
                                         check the files and tracker rows that work item ID (PLAN, K1b.1-K1b.8)
                                         changed between two commits (TARGET defaults to HEAD); README §6.1
       check-batches.py --self-test      positive check of the real pack, then controls on deterministic synthetic
                                         fixtures that do not depend on the real tracker state
       check-batches.py --lifecycle      build 13 synthetic lifecycle states as complete packs and run the copied
                                         checker inside each (plain check, --next and --self-test)
       check-batches.py --controls RECORDS.json
                                         negative controls of the accepted record checker on one records file
       check-batches.py --sample RECORDS.json TARGET_SHA [K]
                                         reviewer sample seeded by the review target commit
       check-batches.py --part-sample PART TARGET_SHA [K]
                                         the same, restricted to one K1b.7 part's records and segments (§8.1)
       check-batches.py --partial PART   partial validation of the cumulative K1b.7 records file through PART:
                                         the unchanged accepted checker plus part-boundary, block, preservation and
                                         cross-part ledger checks (README §8.1.5); for K1b.7e the full checker
       check-batches.py --digest PART    region SHA-256 of PART in the cumulative records file (ledger value)
Exit: 0 pass, 1 fail, 2 usage or I/O error.
"""
import hashlib, json, os, random, re, shutil, subprocess, sys, tempfile, traceback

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
XD_COLS = ["ID", "From part", "Source lines", "Origin record", "Expected target", "Relation", "Evidence",
           "Why not final", "Status", "Target record", "Rationale", "Gate"]
XD_STATUS = {"open", "recorded", "unsupported", "reading-dependent", "defect"}
CHANGE_COLS = ["Change", "XD", "Record", "Field", "Added value"]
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


def id_block(text):
    """'HDP-R001–HDP-R229' -> (1, 229); None if malformed."""
    m = re.fullmatch(r"[A-Z0-9]+-R(\d{3})\s*[–-]\s*[A-Z0-9]+-R(\d{3})", code(text))
    return (int(m.group(1)), int(m.group(2))) if m else None


def recpaths(inv):
    """batch -> records path; every K1b.7 part writes the aggregate's single cumulative records file."""
    rp = {r["batch"]: r["records"] for r in inv if r["cap"] == "extraction"}
    for p in PARTS:
        if AGG in rp:
            rp[p] = rp[AGG]
    return rp


def parts_ledger(text):
    """The '## K1b.7 parts' table: {part: {lines, block, digest, raw}} plus shape errors."""
    rows, bad = table_named(text, "K1b.7 parts"), []
    out, order = {}, []
    for r in rows or []:
        if len(r) != len(PART_COLS):
            bad.append(f"parts: ledger row has {len(r)} cells: {r[:1]}")
            continue
        order.append(r[0])
        out[r[0]] = {"lines": span(r[1]), "block": id_block(r[2]), "digest": code(r[3]), "raw": r}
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
    v["parts"], v["parts_order"], bad3 = parts_ledger(text)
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


def region_digest(d, rng, strip=()):
    """Region SHA-256 after removing the declared earlier-part additions in strip [(record, field, value)];
    returns (digest, problems)."""
    reg, probs = json.loads(json.dumps(region(d, rng))), []
    by_id = {r.get("id"): r for r in reg["requirements"]}
    for rid, field, val in strip:
        r = by_id.get(rid)
        if r is None:
            continue
        lst = r.get(field, [])
        if val in lst:
            lst.remove(val)
        else:
            probs.append(f"declared change on {rid}.{field} {json.dumps(val, ensure_ascii=False)} is not present")
    return canon(reg), probs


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


def parts_checks(v):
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
    prev = 0
    for p in PARTS:
        b = L[p]["block"]
        if not b or b[0] > b[1] or b[0] <= prev or not L[p]["raw"][2].strip("`").startswith(f"{src.get('prefix')}-R"):
            E.append(f"parts: {p} record block {L[p]['raw'][2]!r} is malformed, has the wrong prefix or does not "
                     "follow the previous block")
        else:
            prev = b[1]
    for p in PARTS:
        s, dg = st.get(p), L[p]["digest"]
        if (s == "accepted" or (s == "in-review" and not v["H"][p]["blocked"])) and not re.fullmatch(r"[0-9a-f]{64}", dg):
            E.append(f"parts: {p} is {s} but its ledger row has no region SHA-256")
        if s in ("queued", "ready") and dg not in ("—", ""):
            E.append(f"parts: {p} is {s} but its ledger row already has a region SHA-256")
    if E:
        return E
    return hdp_checks(v)


def hdp_checks(v):
    E, L, st, d = [], v["parts"], v["st"], v["hdp"]
    if v["hdp_error"]:
        return [f"hdp: the cumulative records file is not valid JSON: {v['hdp_error']}"]
    rng = {p: L[p]["lines"] for p in PARTS}
    part_of = lambda x: next((p for p in PARTS if isinstance(x, int) and rng[p][0] <= x <= rng[p][1]), None)
    idle = lambda p: st.get(p) in ("queued", "ready")
    # cross-part ledger and declared earlier-part changes, from every part artifact that exists
    ledgers, changes = {}, []
    for p in PARTS:
        if p not in v["art"]:
            continue
        rows, bad = ledger_rows(v["art"][p], "Cross-part dependencies", XD_COLS)
        E += [f"xd: {artifact_path(p)}: {b}" for b in bad]
        if rows is not None:
            ledgers[p] = rows
        crows, cbad = ledger_rows(v["art"][p], "Earlier-part changes", CHANGE_COLS)
        E += [f"changes: {artifact_path(p)}: {b}" for b in cbad if "missing" not in b]
        for c in crows or []:
            try:
                val = json.loads(c["Added value"])
            except ValueError:
                E.append(f"changes: {artifact_path(p)} {c['Change']}: added value is not JSON")
                continue
            changes.append((p, c, val))
    order = [p for p in PARTS if p in ledgers]
    for x, y in zip(order, order[1:]):
        gone = sorted({r["ID"] for r in ledgers[x]} - {r["ID"] for r in ledgers[y]})
        if gone:
            E.append(f"xd: {gone} recorded in {artifact_path(x)} disappeared from {artifact_path(y)} (every row is "
                     "carried forward with a disposition)")
    latest = ledgers[order[-1]] if order else []
    if d is None:
        return E
    reqs = d.get("requirements", [])
    rec_part, by_id, seen = {}, {}, {}
    for r in reqs:
        ls = r.get("source", {}).get("lines") or [None]
        p, q = part_of(ls[0]), part_of(ls[-1])
        rid = r.get("id")
        by_id[rid], rec_part[rid] = r, p
        if p is None or p != q:
            E.append(f"hdp: {rid} citation {ls} crosses a part boundary or lies outside the source")
            continue
        if idle(p):
            E.append(f"hdp: {rid} cites lines of {p}, which is {st.get(p)} (no records beyond the authorized boundary)")
        m = re.fullmatch(r"[A-Z0-9]+-R(\d{3})", str(rid))
        if m and not (L[p]["block"][0] <= int(m.group(1)) <= L[p]["block"][1]):
            E.append(f"hdp: {rid} lies in {p} but outside its record block {L[p]['raw'][2]}")
        key = (tuple(ls), r.get("source", {}).get("excerpt"), r.get("statement"))
        if key in seen:
            E.append(f"hdp: {rid} duplicates {seen[key]} (same citation, excerpt and statement: duplicate source "
                     "occurrence)")
        seen.setdefault(key, rid)
    for c in d.get("coverage", []):
        ls = c.get("lines") or [None, None]
        p = part_of(ls[0])
        if p is None or p != part_of(ls[-1]):
            E.append(f"hdp: coverage segment {ls} crosses a part boundary")
        elif idle(p):
            E.append(f"hdp: coverage segment {ls} lies in {p}, which is {st.get(p)} (coverage beyond the authorized "
                     "boundary)")
    for g in d.get("groups", []):
        ps = sorted({rec_part.get(r.get("id")) for r in reqs if r.get("group") == g.get("id")} - {None})
        if len(ps) > 1:
            E.append(f"hdp: group {g.get('id')} has members in {ps} (a group never spans parts)")
    xd = {r["ID"]: r for r in latest}
    strip = {p: [] for p in PARTS}
    for p, c, val in changes:
        rid, tp = c["Record"], rec_part.get(c["Record"])
        if c["Field"] not in ("relations", "patterns"):
            E.append(f"changes: {artifact_path(p)} {c['Change']}: field {c['Field']!r} (only relations or patterns "
                     "may be added to an earlier part; anything else reopens it)")
        elif tp is None or PARTS.index(tp) >= PARTS.index(p):
            E.append(f"changes: {artifact_path(p)} {c['Change']}: {rid} is not a record of an earlier part")
        elif xd.get(c["XD"], {}).get("Status") != "recorded":
            E.append(f"changes: {artifact_path(p)} {c['Change']}: {c['XD']} is not a recorded cross-part dependency")
        else:
            strip[tp].append((rid, c["Field"], val))
    for p in PARTS:
        s, dg = st.get(p), L[p]["digest"]
        if s == "accepted" or (s == "in-review" and not v["H"][p]["blocked"]):
            got, probs = region_digest(d, rng[p], strip[p])
            E += [f"changes: {x}" for x in probs]
            if got != dg:
                E.append(f"preserve: {p} ({s}) region SHA-256 {got[:12]}… != ledger {dg[:12]}… (content changed "
                         "after submission or acceptance without reopening: stale provisional acceptance)")
    # cross-part relations and the ledger
    for row in latest:
        if not re.fullmatch(r"XD-7[a-e]-\d{2}", row["ID"]) or row["From part"] != "K1b." + row["ID"][3:5]:
            E.append(f"xd: {row['ID']} has a malformed id or originating part {row['From part']!r}")
        if row["Status"] not in XD_STATUS:
            E.append(f"xd: {row['ID']} status {row['Status']!r} not in {sorted(XD_STATUS)}")
        if row["Status"] == "recorded":
            o = by_id.get(row["Origin record"])
            if o is None or row["Target record"] not in by_id or \
                    {"type": row["Relation"], "target": row["Target record"]} not in o.get("relations", []):
                E.append(f"xd: {row['ID']} is recorded but {row['Origin record']} has no {row['Relation']} relation "
                         f"to {row['Target record']} (missing, wrong target or reversed)")
        if row["Status"] in ("unsupported", "reading-dependent", "defect") and row["Rationale"] in ("", "—"):
            E.append(f"xd: {row['ID']} is {row['Status']} without a rationale")
    recorded = {(r["Origin record"], r["Relation"], r["Target record"]) for r in latest if r["Status"] == "recorded"}
    for r in reqs:
        for rel in r.get("relations", []):
            a, b = rec_part.get(r.get("id")), rec_part.get(rel.get("target"))
            if a and b and a != b and (r.get("id"), rel.get("type"), rel.get("target")) not in recorded:
                E.append(f"xd: cross-part relation {r.get('id')} {rel.get('type')} {rel.get('target')} ({a} -> {b}) "
                         "has no recorded row in the cross-part ledger (omitted cross-section dependency)")
    final = st.get(AGG) == "accepted" or (st.get(PARTS[-1]) == "in-review" and not v["H"][PARTS[-1]]["blocked"]) \
        or st.get(PARTS[-1]) == "accepted"
    if final:
        left = sorted(r["ID"] for r in latest if r["Status"] in ("open", "defect"))
        if left:
            E.append(f"xd: final reconciliation with rows still {left} open or defect (each needs a disposition)")
        if PARTS[-1] not in ledgers:
            E.append(f"xd: final reconciliation without a cross-part ledger in {artifact_path(PARTS[-1])}")
        if PARTS[-1] in v["art"] and table_named(v["art"][PARTS[-1]], "Source-wide reconciliation") is None:
            E.append(f"xd: {artifact_path(PARTS[-1])} has no 'Source-wide reconciliation' section (README §8.1.6)")
    return E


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
    if d["state"] == "in-review":
        for p in required:
            if p not in d["present"]:
                E.append(f"scope: {i} ({kind}) submission in review lacks required output {p}")
    return E


def scope_cli(i, base, target):
    top = subprocess.run(["git", "-C", PACK, "rev-parse", "--show-toplevel"], capture_output=True, text=True,
                         check=True).stdout.strip()
    rel = os.path.relpath(PACK, top)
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
                      "ledger": [r for r in set(old_l) | set(new_l) if old_l.get(r, {}).get("raw") != new_l.get(r, {}).get("raw")]})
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


def synth_hdp(data, led, declared):
    """A synthetic cumulative records file: two placeholder-free synthetic records per part that has data, one
    cross-part relation (first record of K1b.7b depends-on HDP-R001, ledger row XD-7b-01) and, when K1b.7c has data,
    one declared earlier-part change (HDP-R001 gains a refines relation to K1b.7c's first record, XD-7c-01). The
    content is test data for the planning checker only; it is not an extraction of the source."""
    cov, reqs = [], []
    first = {}
    for p in PARTS:
        if p not in data:
            continue
        a, b = led[p]["lines"]
        lo = led[p]["block"][0]
        cov.append({"lines": [a, b], "disposition": "analyzed"})
        first[p] = f"HDP-R{lo:03d}"
        for k in range(2):
            reqs.append({"id": f"HDP-R{lo + k:03d}", "source": {"lines": [a + 1 + k, a + 1 + k],
                                                              "excerpt": f"synthetic {p} {k}"},
                         "statement": f"synthetic test record {k} of {p}", "relations": [], "patterns": []})
    by = {r["id"]: r for r in reqs}
    if "K1b.7a" in first and "K1b.7b" in first:
        by[first["K1b.7b"]]["relations"].append({"type": "depends-on", "target": first["K1b.7a"]})
    if declared and "K1b.7a" in first and "K1b.7c" in first:
        by[first["K1b.7a"]]["relations"].append({"type": "refines", "target": first["K1b.7c"]})
    return {"schema": "k1-records/3", "idPrefix": "HDP", "coverage": cov, "groups": [], "requirements": reqs}, first


def part_artifact(p, first, declared):
    xd = "| " + " | ".join(XD_COLS) + " |\n|" + "---|" * len(XD_COLS) + "\n"
    rows = [["XD-7a-01", "K1b.7a", "10–11", first.get("K1b.7a", "—"), "a later section", "depends-on",
             "synthetic evidence", "target not yet extracted",
             "unsupported" if p == PARTS[-1] else "open", "—",
             "synthetic: no later producer" if p == PARTS[-1] else "—", "K1b.7e"]]
    if PARTS.index(p) >= 1 and "K1b.7b" in first:
        rows.append(["XD-7b-01", "K1b.7b", "390", first["K1b.7b"], "K1b.7a", "depends-on", "synthetic evidence",
                     "—", "recorded", first.get("K1b.7a", "—"), "synthetic", "K1b.7b"])
    if declared and PARTS.index(p) >= 2 and "K1b.7c" in first:
        rows.append(["XD-7c-01", "K1b.7c", "560", first["K1b.7a"], "K1b.7c", "refines", "synthetic evidence",
                     "—", "recorded", first["K1b.7c"], "synthetic", "K1b.7c"])
    xd += "".join("| " + " | ".join(r) + " |\n" for r in rows)
    ch = "| " + " | ".join(CHANGE_COLS) + " |\n|" + "---|" * len(CHANGE_COLS) + "\n"
    if declared and p == "K1b.7c" and "K1b.7c" in first:
        val = json.dumps({"type": "refines", "target": first["K1b.7c"]})
        ch += f"| C-7c-01 | XD-7c-01 | {first['K1b.7a']} | relations | `{val}` |\n"
    rec_sec = "\n## Source-wide reconciliation\n\nsynthetic\n" if p == PARTS[-1] else ""
    return f"# {p} (synthetic)\n\n## Cross-part dependencies\n\n{xd}\n## Earlier-part changes\n\n{ch}{rec_sec}"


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
    assert len(inv) == 10, f"fixture: the pack inventory has {len(inv)} rows, expected 10"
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
    data = [p for p in PARTS if (completed(p) or p in ex.get("partial", [])) and p not in ex.get("no_records", [])]
    declared = not ex.get("no_declared_change")
    hdp, first = synth_hdp(data, led, declared)
    arts = {p: part_artifact(p, first, declared) for p in PARTS
            if (completed(p) or p in blocked or p in ex.get("partial", [])) and p not in ex.get("no_artifact", [])}
    strip = {p: [] for p in PARTS}
    if declared and "K1b.7c" in arts and "K1b.7c" in first:
        strip["K1b.7a"].append((first["K1b.7a"], "relations", {"type": "refines", "target": first["K1b.7c"]}))
    L += ["", "## K1b.7 parts", "", "| " + " | ".join(PART_COLS) + " |", "|---|---|---|---|"]
    for p in PARTS:
        dg = region_digest(hdp, led[p]["lines"], strip[p])[0] if completed(p) and p in data else "—"
        L.append(f"| {p} | {led[p]['raw'][1]} | {led[p]['raw'][2]} | {dg} |")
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
        {"after": [text_edit(T, "`HDP-R610–HDP-R919`", "`HDP-R300–HDP-R919`")]}, err="parts:")
    add("P accepted part without a region SHA-256", p3, None,
        {"after": [lambda dst: _blank_digest(dst, "K1b.7b")]}, err="parts:")
    # cumulative file
    add("P records beyond the authorized boundary (record in queued K1b.7e)", p3, None,
        {"after": [hdp_edit(lambda d: d["requirements"].append(dict(rec(d, "HDP-R001"), id="HDP-R920",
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
         "after": [hdp_edit(lambda d: rec(d, "HDP-R001")["relations"].append({"type": "refines", "target": "HDP-R340"}))]},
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
        {"after": [_drop_xd("XD-7a-01", "artifacts/K1b/K1b.7c.md")]}, err="xd: ['XD-7a-01'] recorded in")
    add("P final reconciliation with an open ledger row", parts(4, "in-review"), None,
        {"after": [text_edit("artifacts/K1b/K1b.7e.md", "| unsupported |", "| open |")]}, err="xd:")
    add("P final reconciliation without its reconciliation section", parts(4, "in-review"), None,
        {"after": [text_edit("artifacts/K1b/K1b.7e.md", "## Source-wide reconciliation", "## Notes")]},
        err="has no 'Source-wide reconciliation' section")
    add("P final reconciliation leaves a row undisposed without rationale", parts(4, "in-review"), None,
        {"after": [text_edit("artifacts/K1b/K1b.7e.md", "synthetic: no later producer", "—")]}, err="xd:")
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
        assert len(hit) == 1, f"fixture: inventory row {name} not found"
        hit[0].update(chg)
        return inv
    return f


def text_edit(rel, old, new):
    def f(dst):
        p = os.path.join(dst, rel)
        t = read(p)
        assert t.count(old) == 1, f"fixture: {old[:40]!r} occurs {t.count(old)} times in {rel}, expected once"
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
        assert hit == 1, f"fixture: case row {cid} found {hit} times"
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
         {"after": [text_edit("K1b/prompts/K1b.7d.md", "- **Record IDs:** `HDP-R610–HDP-R919`",
                              "- **Record IDs:** `HDP-R611–HDP-R919`")]},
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
    assert end in [c["lines"][1] for c in d["coverage"]], f"fixture: no coverage segment ends at {end}"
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
    return {(r["id"], tuple(c["source"]["lines"])) for r in d["requirements"] for c in r.get("conditions", [])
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
                E = classify_partial(path, end_of, nl(name), forward_of(cut), final)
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
                      run(name, cut, end, fw, want="partial: accepted checker: E-PATTERN")))
        else:
            C.append((f"{name} cut at {end}: only the permitted diagnostics", run(name, cut, end, fw)))
        C.append((f"{name} cut at {end}: full accepted checker fails (partial success never hides it)",
                  run(name, cut, end, fw, final=True, want="partial: accepted checker (full file): E-COVER")))
        C.append((f"{name} uncut: full accepted checker passes", run(name, lambda d: d, end, lambda d: set(), True)))
        C.append((f"{name} cut at {end}, ledger claims a later boundary: coverage-end mismatch",
                  run(name, cut, end + 1, fw, want="partial: coverage does not end exactly")))
        C.append((f"{name} cut at {end} with a broken excerpt: the defect is not masked",
                  run(name, lambda d, end=end: dict(truncate(d, end), requirements=[
                      dict(r, source=dict(r["source"], excerpt="not in the source")) if k == 0 else r
                      for k, r in enumerate(truncate(d, end)["requirements"])]), end, fw,
                      want="partial: accepted checker: E-")))
    name, end = "pregnancy-prior-uterine-surgery-care-pathway.json", 300
    C.append(("relation to a not-yet-extracted record is not permitted in a partial file (case 2 defers it)",
              run("UTI_Pregnancy_Care_Pathway.json", lambda d: truncate(d, 281, True), 281,
                  lambda d: forward_citations(d, 281), want="partial: accepted checker: E-REF")))
    C.append(("forward citation beyond the boundary without a ledger row is not permitted",
              run(name, lambda d: truncate(d, end), end, lambda d: set(), want="partial: accepted checker: E-EXCLUDED")))
    return C


def run_control(name, fn):
    try:
        ok, detail = fn()
    except AssertionError as e:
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


def self_test():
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

def pinned_run(path):
    checker = os.path.join(PACK, "artifacts", "K1", "check-records.py")
    corpus = os.path.join(os.path.dirname(PACK), "corpus")
    r = subprocess.run([sys.executable, "-I", checker, "--corpus", corpus, path], capture_output=True, text=True)
    return r.returncode, [l for l in r.stdout.splitlines() if l.startswith("E-")], r.stderr


def classify_partial(path, end, nlines, forward=(), final=False):
    """Run the unchanged accepted checker on a cumulative file and classify its diagnostics. Through a non-final
    part the only permitted diagnostics are the single E-COVER 'coverage ends at END, file has N lines' and an
    E-EXCLUDED for a condition citation listed in forward {(record id, (first, last))} beyond END. For the final
    part nothing is permitted: the full checker must pass."""
    rc, probs, err = pinned_run(path)
    if "Traceback" in err:
        return [f"partial: the accepted checker crashed: {err.strip().splitlines()[-1]}"]
    ids = [r.get("id") for r in json.load(open(path, encoding="utf-8")).get("requirements", [])]
    E, cover = [], False
    for l in probs:
        if final:
            E.append(f"partial: accepted checker (full file): {l}")
            continue
        if l.startswith("E-COVER") and l.endswith(f": coverage ends at {end}, file has {nlines} lines") and not cover:
            cover = True
            continue
        m = re.search(r"requirements\[(\d+)\]\.conditions\[\d+\]\.source\.lines: \[(\d+), (\d+)\] includes a line "
                      r"outside analyzed coverage$", l)
        if l.startswith("E-EXCLUDED") and m and int(m.group(2)) > end and int(m.group(1)) < len(ids) and \
                (ids[int(m.group(1))], (int(m.group(2)), int(m.group(3)))) in set(forward):
            continue
        E.append(f"partial: accepted checker: {l}")
    if final and rc != 0 and not E:
        E.append(f"partial: accepted checker exit {rc}")
    if not final and not cover:
        E.append(f"partial: coverage does not end exactly at line {end} (expected the single E-COVER "
                 f"'coverage ends at {end}, file has {nlines} lines')")
    return E


def latest_ledger(v):
    for p in reversed(PARTS):
        if p in v["art"]:
            rows, _ = ledger_rows(v["art"][p], "Cross-part dependencies", XD_COLS)
            return rows or []
    return []


def partial_cli(part):
    if part not in PARTS:
        print(f"usage error: PART must be one of {PARTS}", file=sys.stderr)
        return 2
    v = load(PACK)
    path = os.path.join(PACK, v["recpath"][AGG])
    if not os.path.exists(path) or part not in v["parts"]:
        print(f"error: {v['recpath'][AGG]} or the ledger row of {part} is missing", file=sys.stderr)
        return 2
    end = v["parts"][part]["lines"][1]
    n = int(next(r for r in v["inv"] if r["batch"] == AGG)["lines"])
    forward = {(r["Origin record"], span(r["Source lines"])) for r in latest_ledger(v)
               if r["Relation"] == "forward-citation" and r["Status"] == "open"}
    E = classify_partial(path, end, n, forward, final=part == PARTS[-1])
    E += [e for e in check() if e.startswith(("parts:", "hdp:", "xd:", "changes:", "preserve:"))]
    later = [r["id"] for r in v["hdp"].get("requirements", [])
             if (r.get("source", {}).get("lines") or [0])[0] > end]
    if later:
        E.append(f"partial: records beyond line {end}: {later[:5]}")
    print(f"partial {part}: lines 1-{end} of {n}" + (" (final: full accepted checker)" if part == PARTS[-1] else
          " (accepted checker diagnostics classified; this is not a full K1a checker pass)"))
    for e in E:
        print("ERROR:", e)
    print(f"partial: {len(E)} error(s)")
    return 1 if E else 0


def main(argv):
    a = argv[1:]
    try:
        if a == ["--self-test"]:
            return 0 if self_test() else 1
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
        if len(a) == 2 and a[0] == "--digest" and a[1] in PARTS:
            v = load(PACK)
            print(region_digest(v["hdp"], v["parts"][a[1]]["lines"])[0])
            return 0
        if a:
            print(__doc__, file=sys.stderr)
            return 2
        errs = check()
    except (OSError, ValueError, subprocess.CalledProcessError) as e:
        print(f"error: {e}", file=sys.stderr)
        return 2
    for e in errs:
        print("ERROR:", e)
    print(f"check-batches: {len(errs)} error(s)")
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
