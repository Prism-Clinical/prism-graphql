#!/usr/bin/env python3
"""Structural checker for the PPL Authoring and Testing (AV) work pack. Standard library only.

  check-pack.py               validate the pack (structure, gates, history, reviews, links, protected paths)
  check-pack.py --planning    also assert the planning-submission state (PLAN in-review, all slices queued)
  check-pack.py --next        print the next eligible action(s)
  check-pack.py --self-test   run deliberate-fault and lifecycle scenarios on disposable copies
  check-pack.py --base SHA    compare protected paths against SHA (default: merge-base with origin/main)

Exit: 0 pass, 1 findings, 2 usage or I/O error.

This proves structure only: that gates, states and references are consistent. It cannot judge whether a
slice's work is correct, whether a reviewer was genuinely independent, or whether a human observation is
real. Those remain the independent reviewer's and the owner's responsibility (REVIEW.md).
"""
import os
import re
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
REQUIRED_FILES = ["README.md", "SPEC.md", "ROADMAP.md", "EXECUTE.md", "REVIEW.md", "TRACKER.md", "DECISIONS.md",
                  "DEPENDENCIES.md", "CASES.md", "ARTIFACT-TEMPLATE.md", "artifacts/README.md", "reviews/README.md"]
STATES = {"queued", "ready", "in-progress", "in-review", "changes-requested", "awaiting-decision",
          "awaiting-human-review", "accepted", "reopened"}
KINDS = {"planning", "discovery", "specification", "implementation", "human"}
DEC_STATUSES = {"approved", "proposed", "open", "rejected", "superseded"}
EXT_STATUSES = {"satisfied", "unsatisfied"}
CASE_CLASSES = {"positive", "negative", "fault", "independence", "human", "spec"}
ACTIVE = {"ready", "in-progress", "in-review", "changes-requested", "awaiting-decision", "awaiting-human-review"}
TRANSITIONS = {
    ("queued", "ready"), ("ready", "queued"), ("ready", "in-progress"), ("in-progress", "in-review"),
    ("in-progress", "awaiting-decision"), ("in-progress", "awaiting-human-review"),
    ("awaiting-decision", "in-progress"), ("awaiting-decision", "in-review"),
    ("awaiting-human-review", "in-review"), ("in-review", "accepted"), ("in-review", "changes-requested"),
    ("in-review", "awaiting-decision"), ("in-review", "awaiting-human-review"),
    ("changes-requested", "in-progress"), ("accepted", "reopened"), ("reopened", "in-progress"),
}
HUMAN_ONLY = {("in-progress", "awaiting-human-review"), ("in-review", "awaiting-human-review")}
PROMPT_FIELDS = ["Slice", "Kind", "Requires", "External gates", "Decisions gating this slice",
                 "Decisions settled here", "Cases owned"]
PROMPT_SECTIONS = ["Objective", "Prerequisites", "Required reading", "Authorized inputs", "Authorized outputs",
                   "Exclusions", "Applicable decisions", "Required work", "Expected behavior", "Positive controls",
                   "Negative controls", "Fault injection", "Regression", "Acceptance cases", "Verification",
                   "Required evidence", "Stop conditions", "Handoff"]
PACK_REL = "docs/superpowers/records/pathway-language/authoring-validation"
PPL = "docs/superpowers/records/pathway-language/"
PROTECTED = [PPL + d for d in ("provider-assessment-loop/", "merge-readiness/", "composition/", "corpus/",
                               "programs/", "conformance/")] + ["docs/superpowers/specs/", ".github/"]
NONE = {"—", "-", "none", ""}


# ---------------------------------------------------------------- parsing

def read(root, rel):
    with open(os.path.join(root, rel), encoding="utf-8") as f:
        return f.read()


def tables(text, first_header):
    """All markdown tables whose first header cell equals first_header, as lists of dicts."""
    out, lines, i = [], text.splitlines(), 0
    while i < len(lines):
        cells = split_row(lines[i])
        if cells and cells[0] == first_header and i + 1 < len(lines) and set(lines[i + 1].replace("|", "").strip()) <= set("-: "):
            header, rows, i = cells, [], i + 2
            while i < len(lines) and lines[i].strip().startswith("|"):
                rows.append(dict(zip(header, split_row(lines[i]))))
                i += 1
            out.append(rows)
        else:
            i += 1
    return out


def split_row(line):
    s = line.strip()
    if not s.startswith("|"):
        return None
    return [c.strip() for c in s.strip("|").split("|")]


def ids_in(cell):
    return [] if cell.strip() in NONE else [x.strip() for x in re.split(r"[,;]", cell) if x.strip()]


def strip_md(cell):
    """'[Title](link)' -> 'Title'; strip backticks."""
    return re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", cell).replace("`", "").strip()


def parse_gate_cell(cell):
    """'start: AV-B2, AV-B4a; accept: AV-B1a' -> [(slice, type)]."""
    out = []
    if cell.strip() in NONE:
        return out
    for part in cell.split(";"):
        m = re.match(r"\s*(start|accept)\s*:\s*(.+)", part)
        if not m:
            out.append((part.strip(), "INVALID"))
            continue
        out += [(s.strip(), m.group(1)) for s in m.group(2).split(",") if s.strip()]
    return out


def parse_typed_refs(cell):
    """'EXT-K1C (start), D-AV-02 (accept)' -> [(id, type)]."""
    if cell.strip() in NONE:
        return []
    out = []
    for part in cell.split(","):
        m = re.match(r"\s*(\S+)\s*\((start|accept)\)\s*$", part)
        out.append((m.group(1), m.group(2)) if m else (part.strip(), "INVALID"))
    return out


def load(root):
    p = {"root": root}
    tr = read(root, "TRACKER.md")
    rows = (tables(tr, "ID") or [[]])[0]
    p["slices"] = [{"id": r.get("ID", ""), "kind": r.get("Kind", ""), "requires": ids_in(r.get("Requires", "")),
                    "ext": parse_typed_refs(r.get("External gates", "")), "state": strip_md(r.get("State", "")),
                    "title": strip_md(r.get("Slice", ""))} for r in rows]
    hist = tr.split("## History", 1)[1] if "## History" in tr else ""
    p["history"] = []
    for line in hist.splitlines():
        m = re.match(r"- (\d{4}-\d{2}-\d{2}) (AV-[\w]+): (\S+) → (\S+)( — .*)?$", line.strip())
        if m:
            p["history"].append({"date": m.group(1), "id": m.group(2), "from": m.group(3), "to": m.group(4),
                                 "line": line.strip()})
        elif line.strip().startswith("- "):
            p["history"].append({"bad": line.strip()})
    dec = read(root, "DECISIONS.md")
    p["decisions"] = {}
    p["dec_dups"] = []
    for t in tables(dec, "ID"):
        for r in t:
            if r["ID"] in p["decisions"]:
                p["dec_dups"].append(r["ID"])
            p["decisions"][r["ID"]] = {"status": r.get("Status", ""), "settled": r.get("Settled by", "").strip(),
                                        "gates": parse_gate_cell(r.get("Gates", ""))}
    p["dec_log"] = dec.split("## Decision log", 1)[1] if "## Decision log" in dec else ""
    deps = read(root, "DEPENDENCIES.md")
    p["ext"] = {r["ID"]: r.get("Status", "") for t in tables(deps, "ID") for r in t}
    p["cases"] = []
    for t in tables(read(root, "CASES.md"), "ID"):
        p["cases"] += [{"id": r["ID"], "class": r.get("Class", ""), "owner": r.get("Owner", ""),
                        "gate": r.get("Gate", "")} for r in t]
    p["gates"] = {r["Gate"]: ids_in(r.get("Slices", "")) for t in tables(read(root, "ROADMAP.md"), "Gate") for r in t}
    p["prompts"] = {}
    pdir = os.path.join(root, "prompts")
    for fn in sorted(os.listdir(pdir)) if os.path.isdir(pdir) else []:
        if fn.endswith(".md"):
            text = read(root, "prompts/" + fn)
            fields = dict(re.findall(r"^- \*\*(.+?):\*\* (.+)$", text, re.M))
            sections = re.findall(r"^## (.+?)\s*$", text, re.M)
            p["prompts"][fn[:-3]] = {"fields": fields, "sections": sections}
    p["artifacts"], p["reviews"] = {}, {}
    for sub, key, pat in (("artifacts", "artifacts", r"^Executor:\s*(.+)$"), ("reviews", "reviews", None)):
        d = os.path.join(root, sub)
        for fn in sorted(os.listdir(d)) if os.path.isdir(d) else []:
            if fn.startswith("AV-") and fn.endswith(".md"):
                text = read(root, sub + "/" + fn)
                if key == "artifacts":
                    m = re.search(pat, text, re.M)
                    p["artifacts"][fn[:-3]] = {"executor": m.group(1).strip() if m else None}
                else:
                    verdicts = re.findall(r"^Verdict:\s*(\S+)", text, re.M)
                    rv = re.findall(r"^Reviewer:\s*(.+)$", text, re.M)
                    kind = re.findall(r"^Reviewer kind:\s*(\S+)", text, re.M)
                    tgt = re.findall(r"^Target:\s*(\S+)", text, re.M)
                    p["reviews"][fn[:-3]] = {"verdict": verdicts[-1] if verdicts else None,
                                             "reviewer": rv[-1].strip() if rv else None,
                                             "kind": kind[-1] if kind else None, "target": tgt[-1] if tgt else None}
    return p


# ---------------------------------------------------------------- links

def slug(heading):
    h = re.sub(r"<[^>]+>", "", heading).strip().lower()
    h = re.sub(r"[^\w\- ]", "", h, flags=re.UNICODE)
    return h.replace(" ", "-")


def anchors(path):
    with open(path, encoding="utf-8") as f:
        text = f.read()
    text = re.sub(r"```.*?```", "", text, flags=re.S)
    seen, out = {}, set(re.findall(r'<a id="([^"]+)"', text))
    for h in re.findall(r"^#{1,6} (.+?)\s*$", text, re.M):
        s = slug(h)
        n = seen.get(s, 0)
        out.add(s if n == 0 else f"{s}-{n}")
        seen[s] = n + 1
    return out


def check_links(root, origin):
    errs = []
    for dp, _, fns in os.walk(root):
        for fn in fns:
            if not fn.endswith(".md"):
                continue
            src = os.path.join(dp, fn)
            with open(src, encoding="utf-8") as f:
                text = re.sub(r"```.*?```", "", f.read(), flags=re.S)
            text = re.sub(r"`[^`\n]*`", "", text)
            for target in re.findall(r"\]\(([^)\s]+)\)", text):
                if re.match(r"[a-z]+:", target):
                    continue
                path, _, anchor = target.partition("#")
                full = os.path.normpath(os.path.join(dp, path)) if path else src
                if not os.path.commonpath([os.path.abspath(full), os.path.abspath(root)]) == os.path.abspath(root):
                    full = os.path.normpath(os.path.join(origin, os.path.relpath(dp, root), path))
                rel = os.path.relpath(src, root)
                if not os.path.exists(full):
                    errs.append(("E-LINK", f"{rel}: link target missing: {target}"))
                elif anchor and full.endswith(".md") and anchor not in anchors(full):
                    errs.append(("E-LINK", f"{rel}: anchor missing: {target}"))
    return errs


# ---------------------------------------------------------------- validation

def validate(root, origin=None, changed=None, planning=False):
    origin = origin or root
    errs = []
    for f in REQUIRED_FILES:
        if not os.path.exists(os.path.join(root, f)):
            errs.append(("E-FILE", f"required file missing: {f}"))
    if errs:
        return errs
    p = load(root)
    by_id = {}
    for s in p["slices"]:
        if s["id"] in by_id:
            errs.append(("E-ID", f"duplicate slice {s['id']}"))
        by_id[s["id"]] = s
        if s["state"] not in STATES:
            errs.append(("E-STATE", f"{s['id']}: unknown state '{s['state']}'"))
        if s["kind"] not in KINDS:
            errs.append(("E-KIND", f"{s['id']}: unknown kind '{s['kind']}'"))
    if "AV-PLAN" not in by_id:
        errs.append(("E-ID", "AV-PLAN row missing"))
        return errs
    # dependencies, external gates, cycles
    for s in p["slices"]:
        for r in s["requires"]:
            if r not in by_id:
                errs.append(("E-DEP", f"{s['id']} requires unknown slice {r}"))
        for e, t in s["ext"]:
            if e not in p["ext"] or t == "INVALID":
                errs.append(("E-EXT", f"{s['id']}: bad external gate {e} ({t})"))
    for e, st in p["ext"].items():
        if st not in EXT_STATUSES:
            errs.append(("E-EXT", f"{e}: unknown status '{st}'"))
    state = {}

    def visit(n, stack):
        if state.get(n) == 1:
            errs.append(("E-CYCLE", "dependency cycle: " + " → ".join(stack + [n])))
            return
        if state.get(n) == 2 or n not in by_id:
            return
        state[n] = 1
        for r in by_id[n]["requires"]:
            visit(r, stack + [n])
        state[n] = 2
    for n in by_id:
        visit(n, [])
    # decisions
    for d in p["dec_dups"]:
        errs.append(("E-DEC", f"duplicate decision {d}"))
    dec_gates = {}
    for did, d in p["decisions"].items():
        if d["status"] not in DEC_STATUSES:
            errs.append(("E-DEC", f"{did}: unknown status '{d['status']}'"))
        if d["settled"] not in by_id:
            errs.append(("E-DEC", f"{did}: settled by unknown slice '{d['settled']}'"))
        for sl, t in d["gates"]:
            if sl not in by_id or t == "INVALID":
                errs.append(("E-DEC", f"{did}: bad gate '{sl}' ({t})"))
            else:
                dec_gates.setdefault(sl, []).append((did, t))
        if did.startswith("D-AV-") and d["status"] == "approved":
            if not re.search(rf"^- \d{{4}}-\d{{2}}-\d{{2}}:.*{re.escape(did)}\b.*\bapproved\b.*\bowner\b", p["dec_log"], re.M | re.I):
                errs.append(("E-DEC", f"{did}: status approved without a dated owner-approval log entry"))
    # cases and gates
    case_ids, owners = set(), {}
    for c in p["cases"]:
        if c["id"] in case_ids:
            errs.append(("E-CASE", f"duplicate case {c['id']}"))
        case_ids.add(c["id"])
        if c["class"] not in CASE_CLASSES:
            errs.append(("E-CASE", f"{c['id']}: unknown class '{c['class']}'"))
        if c["owner"] not in by_id:
            errs.append(("E-CASE", f"{c['id']}: unknown owner '{c['owner']}'"))
        if c["gate"] not in p["gates"]:
            errs.append(("E-CASE", f"{c['id']}: unknown gate '{c['gate']}'"))
        elif c["owner"] not in p["gates"][c["gate"]]:
            errs.append(("E-CASE", f"{c['id']}: owner {c['owner']} is not in gate {c['gate']}"))
        owners.setdefault(c["owner"], set()).add(c["id"])
    for g, sl in p["gates"].items():
        for s in sl:
            if s not in by_id:
                errs.append(("E-CASE", f"gate {g} lists unknown slice {s}"))
    # prompts
    for s in p["slices"]:
        sid = s["id"]
        if sid == "AV-PLAN":
            continue
        if sid not in owners:
            errs.append(("E-CASE", f"{sid} owns no acceptance case"))
        pr = p["prompts"].get(sid)
        if not pr:
            errs.append(("E-PROMPT", f"{sid}: prompt prompts/{sid}.md missing"))
            continue
        f = pr["fields"]
        for k in PROMPT_FIELDS:
            if k not in f:
                errs.append(("E-PROMPT", f"{sid}: header field '{k}' missing"))
        for k in PROMPT_SECTIONS:
            if k not in pr["sections"]:
                errs.append(("E-PROMPT", f"{sid}: section '## {k}' missing"))
        if f.get("Slice") != sid or f.get("Kind") != s["kind"]:
            errs.append(("E-PROMPT", f"{sid}: Slice/Kind header disagrees with tracker"))
        if set(ids_in(f.get("Requires", ""))) != set(s["requires"]):
            errs.append(("E-PROMPT", f"{sid}: Requires {f.get('Requires')} ≠ tracker {s['requires']}"))
        if set(parse_typed_refs(f.get("External gates", ""))) != set(s["ext"]):
            errs.append(("E-PROMPT", f"{sid}: External gates header ≠ tracker"))
        if set(parse_typed_refs(f.get("Decisions gating this slice", ""))) != set(dec_gates.get(sid, [])):
            errs.append(("E-PROMPT", f"{sid}: decision gates header ≠ DECISIONS.md {sorted(dec_gates.get(sid, []))}"))
        settled = {d for d, v in p["decisions"].items() if v["settled"] == sid}
        if set(ids_in(f.get("Decisions settled here", ""))) != settled:
            errs.append(("E-PROMPT", f"{sid}: settled-decisions header ≠ DECISIONS.md {sorted(settled)}"))
        if set(ids_in(f.get("Cases owned", ""))) != owners.get(sid, set()):
            errs.append(("E-PROMPT", f"{sid}: Cases owned header ≠ CASES.md {sorted(owners.get(sid, set()))}"))
    for pid in p["prompts"]:
        if pid not in by_id or pid == "AV-PLAN":
            errs.append(("E-PROMPT", f"prompts/{pid}.md has no tracker row"))
    # gates on states
    plan_ok = by_id["AV-PLAN"]["state"] == "accepted"
    for s in p["slices"]:
        sid, st = s["id"], s["state"]
        if sid == "AV-PLAN":
            continue
        if st in ACTIVE or st == "accepted":
            if not plan_ok:
                errs.append(("E-READY", f"{sid} is {st} before AV-PLAN is accepted"))
            okreq = {"accepted"} if st in ACTIVE else {"accepted", "reopened"}
            for r in s["requires"]:
                if r in by_id and by_id[r]["state"] not in okreq:
                    errs.append(("E-READY", f"{sid} is {st} but prerequisite {r} is {by_id[r]['state']}"))
            for e, t in s["ext"]:
                if t == "start" and p["ext"].get(e) != "satisfied":
                    errs.append(("E-READY", f"{sid} is {st} but start gate {e} is unsatisfied"))
            for d, t in dec_gates.get(sid, []):
                if t == "start" and p["decisions"][d]["status"] != "approved":
                    errs.append(("E-READY", f"{sid} is {st} but start decision {d} is {p['decisions'][d]['status']}"))
    for s in p["slices"]:
        sid, st = s["id"], s["state"]
        rv, art = p["reviews"].get(sid), p["artifacts"].get(sid)
        if st == "accepted":
            for e, t in s["ext"]:
                if p["ext"].get(e) != "satisfied":
                    errs.append(("E-ACCEPT", f"{sid} accepted but gate {e} is unsatisfied"))
            for d, t in dec_gates.get(sid, []):
                if p["decisions"][d]["status"] != "approved":
                    errs.append(("E-ACCEPT", f"{sid} accepted but decision {d} is {p['decisions'][d]['status']}"))
            if not rv or rv["verdict"] != "accepted":
                errs.append(("E-ACCEPT", f"{sid} accepted without a review whose last verdict is accepted"))
            else:
                if not rv["reviewer"] or not art or not art["executor"]:
                    errs.append(("E-ACCEPT", f"{sid}: reviewer or executor identity missing"))
                elif rv["reviewer"].strip().lower() == art["executor"].strip().lower():
                    errs.append(("E-ACCEPT", f"{sid}: self-acceptance (reviewer = executor)"))
                if not rv["target"] or not re.fullmatch(r"[0-9a-f]{40}", rv["target"]):
                    errs.append(("E-ACCEPT", f"{sid}: review Target is not a 40-character SHA"))
                if s["kind"] == "human" and rv["kind"] != "human":
                    errs.append(("E-ACCEPT", f"{sid}: human-review gate accepted by a non-human reviewer"))
        elif rv and rv["verdict"] == "accepted" and st != "reopened":
            errs.append(("E-REVIEW", f"{sid}: review verdict accepted but tracker state is {st}"))
        if st == "changes-requested" and (not rv or rv["verdict"] != "changes-requested"):
            errs.append(("E-REVIEW", f"{sid}: changes-requested without a matching review verdict"))
        if st in {"in-review", "awaiting-human-review", "accepted", "changes-requested"} and (not art or not art["executor"]):
            errs.append(("E-REVIEW", f"{sid}: {st} without artifacts/{sid}.md carrying an Executor line"))
    # history
    cur = {s["id"]: ("—" if s["id"] == "AV-PLAN" else "queued") for s in p["slices"]}
    for h in p["history"]:
        if "bad" in h:
            errs.append(("E-HIST", f"unparseable history line: {h['bad']}"))
            continue
        sid = h["id"]
        if sid not in by_id:
            errs.append(("E-HIST", f"history names unknown slice {sid}"))
            continue
        pair, ok = (h["from"], h["to"]), False
        if sid == "AV-PLAN" and pair == ("—", "in-review"):
            ok = True
        elif pair in TRANSITIONS and (pair not in HUMAN_ONLY or by_id[sid]["kind"] == "human"):
            ok = True
        if h["from"] != cur[sid]:
            errs.append(("E-HIST", f"{sid}: history says from {h['from']} but state was {cur[sid]}"))
        if not ok:
            errs.append(("E-HIST", f"{sid}: illegal transition {h['from']} → {h['to']}"))
        cur[sid] = h["to"]
    for s in p["slices"]:
        if cur[s["id"]] != s["state"]:
            errs.append(("E-HIST", f"{s['id']}: history ends at {cur[s['id']]} but tracker says {s['state']}"))
    # protected paths
    for path in changed or []:
        if any(path.startswith(pref) for pref in PROTECTED) or re.fullmatch(re.escape(PPL) + r"[^/]+\.md", path):
            errs.append(("E-PROTECT", f"protected path changed: {path}"))
        elif planning and not path.startswith(PACK_REL + "/"):
            errs.append(("E-PLAN", f"planning submission changed a file outside the pack: {path}"))
    if planning:
        if by_id["AV-PLAN"]["state"] != "in-review":
            errs.append(("E-PLAN", "AV-PLAN must be in-review at planning submission"))
        for s in p["slices"]:
            if s["id"] != "AV-PLAN" and s["state"] != "queued":
                errs.append(("E-PLAN", f"{s['id']} must be queued at planning submission"))
        if p["reviews"]:
            errs.append(("E-PLAN", f"review records exist at planning submission: {sorted(p['reviews'])}"))
        for did, d in p["decisions"].items():
            if did.startswith("D-AV-") and d["status"] == "approved":
                errs.append(("E-PLAN", f"{did} approved at planning submission"))
    errs += check_links(root, origin)
    return errs


def next_actions(root):
    p = load(root)
    by_id = {s["id"]: s for s in p["slices"]}
    dec_gates = {}
    for did, d in p["decisions"].items():
        for sl, t in d["gates"]:
            dec_gates.setdefault(sl, []).append((did, t))
    plan = by_id["AV-PLAN"]["state"]
    if plan != "accepted":
        return [{"in-review": "REVIEW AV-PLAN (REVIEW.md § 7)", "changes-requested": "REPAIR AV-PLAN (EXECUTE.md § 7)",
                 "in-progress": "WAIT: AV-PLAN repair in progress"}.get(plan, f"AV-PLAN is {plan}")]
    acts = []
    for s in p["slices"]:
        sid, st = s["id"], s["state"]
        if st == "in-review":
            acts.append(f"REVIEW {sid}")
        elif st in ("changes-requested", "reopened"):
            acts.append(f"REPAIR {sid}")
        elif st == "awaiting-decision":
            open_d = [d for d, _ in dec_gates.get(sid, []) if p["decisions"][d]["status"] != "approved"]
            settles = [d for d, v in p["decisions"].items() if v["settled"] == sid and v["status"] != "approved"]
            acts.append(f"OWNER DECISION for {sid}: {', '.join(sorted(set(open_d + settles))) or 'see artifact'}")
        elif st == "awaiting-human-review":
            acts.append(f"HUMAN SESSION {sid}")
        elif st == "ready":
            acts.append(f"EXECUTE {sid}")
        elif st == "queued":
            if all(by_id[r]["state"] == "accepted" for r in s["requires"] if r in by_id) \
                    and all(p["ext"].get(e) == "satisfied" for e, t in s["ext"] if t == "start") \
                    and all(p["decisions"][d]["status"] == "approved" for d, t in dec_gates.get(sid, []) if t == "start"):
                acts.append(f"PROMOTE {sid} to ready (reviewer)")
    return acts or ["NONE: all slices accepted or waiting on upstream gates"]


# ---------------------------------------------------------------- git

def changed_paths(base):
    try:
        top = subprocess.run(["git", "-C", HERE, "rev-parse", "--show-toplevel"], capture_output=True, text=True, check=True).stdout.strip()
        if not base:
            mb = subprocess.run(["git", "-C", top, "merge-base", "origin/main", "HEAD"], capture_output=True, text=True)
            base = mb.stdout.strip() if mb.returncode == 0 else None
        if not base:
            m = re.search(r"\(branch base\) \| `([0-9a-f]{40})`", read(HERE, "README.md"))
            base = m.group(1) if m else None
        if not base:
            return None, "no base"
        out = subprocess.run(["git", "-C", top, "diff", "--name-only", base], capture_output=True, text=True, check=True).stdout
        untracked = subprocess.run(["git", "-C", top, "ls-files", "--others", "--exclude-standard"], capture_output=True, text=True, check=True).stdout
        return sorted(set(out.split()) | set(untracked.split())), base
    except (OSError, subprocess.CalledProcessError) as e:
        return None, str(e)


# ---------------------------------------------------------------- self-test

def edit(root, rel, old, new, count=1):
    path = os.path.join(root, rel)
    text = read(root, rel)
    if old not in text:
        raise AssertionError(f"fault setup: '{old[:60]}' not found in {rel}")
    with open(path, "w", encoding="utf-8") as f:
        f.write(text.replace(old, new, count))


def set_state(root, sid, frm, to, note="test"):
    text = read(root, "TRACKER.md")
    row = next(l for l in text.splitlines() if l.startswith(f"| {sid} |"))
    cells = row.split("|")
    cells[6] = f" {to} "
    text = text.replace(row, "|".join(cells))
    text = text.rstrip("\n") + f"\n- 2026-12-21 {sid}: {frm} → {to} — {note}\n"
    with open(os.path.join(root, "TRACKER.md"), "w", encoding="utf-8") as f:
        f.write(text)


def write(root, rel, text):
    with open(os.path.join(root, rel), "w", encoding="utf-8") as f:
        f.write(text)


def artifact(root, sid, executor="Executor session X"):
    write(root, f"artifacts/{sid}.md", f"# {sid}\n\nExecutor: {executor}\nBase commit: {'a' * 40}\n")


def review(root, sid, verdict, reviewer="Reviewer session Y", kind="agent"):
    path = os.path.join(root, f"reviews/{sid}.md")
    prev = read(root, f"reviews/{sid}.md") + "\n## Re-review\n\n" if os.path.exists(path) else f"# {sid} review\n\n"
    write(root, f"reviews/{sid}.md", prev + f"Reviewer: {reviewer}\nReviewer kind: {kind}\nTarget: {'b' * 40}\nVerdict: {verdict}\n")


def approve(root, did):
    text = read(root, "DECISIONS.md")
    row = next(l for l in text.splitlines() if l.startswith(f"| {did} |"))
    cells = row.split("|")
    cells[3] = " approved "
    text = text.replace(row, "|".join(cells)).rstrip("\n") + f"\n- 2026-12-21: {did} approved by the owner (test).\n"
    write(root, "DECISIONS.md", text)


def satisfy(root, ext):
    text = read(root, "DEPENDENCIES.md")
    row = next(l for l in text.splitlines() if l.startswith(f"| {ext} |"))
    write(root, "DEPENDENCIES.md", text.replace(row, row.replace("| unsatisfied |", "| satisfied |")))


def accept_plan(root):
    review(root, "AV-PLAN", "accepted")
    set_state(root, "AV-PLAN", "in-review", "accepted")
    set_state(root, "AV-A0", "queued", "ready")


def run_slice(root, sid, executor="Executor session X", reviewer="Reviewer session Y", kind="agent"):
    set_state(root, sid, "ready", "in-progress")
    artifact(root, sid, executor)
    set_state(root, sid, "in-progress", "in-review")
    review(root, sid, "accepted", reviewer, kind)
    set_state(root, sid, "in-review", "accepted")


def accept_chain(root, ids):
    for sid in ids:
        set_state(root, sid, "queued", "ready")
        run_slice(root, sid)


FAULTS = [  # (name, mutation(root), expected error code)
    ("missing required file", lambda r: os.remove(os.path.join(r, "DECISIONS.md")), "E-FILE"),
    ("missing prompt", lambda r: os.remove(os.path.join(r, "prompts/AV-B3.md")), "E-PROMPT"),
    ("orphan prompt", lambda r: shutil.copy(os.path.join(r, "prompts/AV-B3.md"), os.path.join(r, "prompts/AV-Q9.md")), "E-PROMPT"),
    ("prompt Requires mismatch", lambda r: edit(r, "prompts/AV-B2.md", "**Requires:** AV-B1c, AV-A2b", "**Requires:** AV-B1c"), "E-PROMPT"),
    ("prompt missing section", lambda r: edit(r, "prompts/AV-A4.md", "## Stop conditions", "## Stop"), "E-PROMPT"),
    ("prompt omits decision gate", lambda r: edit(r, "prompts/AV-B1a.md", "D-AV-02 (accept)", "none"), "E-PROMPT"),
    ("prompt cases mismatch", lambda r: edit(r, "prompts/AV-B5.md", "AVC-I07, AVC-I09", "AVC-I07"), "E-PROMPT"),
    ("unknown dependency", lambda r: edit(r, "TRACKER.md", "| AV-B5 | [Case import and validation](prompts/AV-B5.md) | implementation | AV-A3 |",
                                          "| AV-B5 | [Case import and validation](prompts/AV-B5.md) | implementation | AV-Z9 |"), "E-DEP"),
    ("dependency cycle", lambda r: edit(r, "TRACKER.md", "| discovery | AV-PLAN |", "| discovery | AV-PLAN, AV-A1 |"), "E-CYCLE"),
    ("duplicate slice", lambda r: edit(r, "TRACKER.md", "| AV-D6 |", "| AV-D5 |"), "E-ID"),
    ("unknown state", lambda r: edit(r, "TRACKER.md", "| — | queued | — |\n| AV-A1", "| — | waiting | — |\n| AV-A1"), "E-STATE"),
    ("unknown external gate", lambda r: edit(r, "TRACKER.md", "EXT-K1C (start)", "EXT-K9Z (start)"), "E-EXT"),
    ("case owner unknown", lambda r: edit(r, "CASES.md", "| spec | AV-A0 | G-SPEC |", "| spec | AV-A9 | G-SPEC |"), "E-CASE"),
    ("case gate mismatch", lambda r: edit(r, "CASES.md", "| negative | AV-B1a | G-LANG |", "| negative | AV-B1a | G-UI |"), "E-CASE"),
    ("duplicate case", lambda r: edit(r, "CASES.md", "| AVC-L03 |", "| AVC-L07 |"), "E-CASE"),
    ("decision gates unknown slice", lambda r: edit(r, "DECISIONS.md", "start: AV-B2, AV-B4a", "start: AV-B2, AV-B9"), "E-DEC"),
    ("decision approved by silence", lambda r: edit(r, "DECISIONS.md", "| D-AV-01 | Lowering target and identity-bearing representation | proposed |",
                                                    "| D-AV-01 | Lowering target and identity-bearing representation | approved |"), "E-DEC"),
    ("broken link", lambda r: edit(r, "README.md", "[SPEC.md](SPEC.md)", "[SPEC.md](SPECS.md)"), "E-LINK"),
    ("broken anchor", lambda r: edit(r, "EXECUTE.md", "ROADMAP.md#shared-files-and-concurrency", "ROADMAP.md#shared-files"), "E-LINK"),
    ("A0 promoted before plan acceptance", lambda r: set_state(r, "AV-A0", "queued", "ready"), "E-READY"),
    ("illegal history line", lambda r: write(r, "TRACKER.md", read(r, "TRACKER.md") + "- 2026-12-21 AV-PLAN: in-review → in-progress — skip\n"), "E-HIST"),
    ("history disagrees with table", lambda r: edit(r, "TRACKER.md", "| planning | — | — | in-review |", "| planning | — | — | changes-requested |"), "E-HIST"),
]


def scenario_tests():
    """(name, setup(root), expected code or None for pass, expected next-action prefix or None)."""
    def s_plan_accept(r):
        accept_plan(r)

    def s_self_accept(r):
        accept_plan(r)
        run_slice(r, "AV-A0", executor="Same session", reviewer="same session")

    def s_skip_claim(r):
        accept_plan(r)
        set_state(r, "AV-A1", "queued", "in-progress")

    def s_repair(r):
        accept_plan(r)
        set_state(r, "AV-A0", "ready", "in-progress")
        artifact(r, "AV-A0")
        set_state(r, "AV-A0", "in-progress", "in-review")
        review(r, "AV-A0", "changes-requested")
        set_state(r, "AV-A0", "in-review", "changes-requested")

    def s_repair_done(r):
        s_repair(r)
        set_state(r, "AV-A0", "changes-requested", "in-progress")
        set_state(r, "AV-A0", "in-progress", "in-review")
        review(r, "AV-A0", "accepted")
        set_state(r, "AV-A0", "in-review", "accepted")
        for s in ("AV-A1", "AV-A3", "AV-A5a"):
            set_state(r, s, "queued", "ready")

    def s_awaiting_decision(r):
        accept_plan(r)
        accept_chain(r, [])
        run_slice(r, "AV-A0")
        set_state(r, "AV-A1", "queued", "ready")
        run_slice(r, "AV-A1")
        set_state(r, "AV-A2a", "queued", "ready")
        set_state(r, "AV-A2a", "ready", "in-progress")
        set_state(r, "AV-A2a", "in-progress", "awaiting-decision")

    def s_decision_resumed(r):
        s_awaiting_decision(r)
        set_state(r, "AV-A2a", "awaiting-decision", "in-progress")
        artifact(r, "AV-A2a")
        set_state(r, "AV-A2a", "in-progress", "in-review")

    def lang_base(r):
        accept_plan(r)
        run_slice(r, "AV-A0")
        accept_chain(r, ["AV-A1", "AV-A2a", "AV-A2b"])

    def s_b2_unapproved(r):
        lang_base(r)
        approve(r, "D-AV-02")
        accept_chain(r, ["AV-B1a", "AV-B1b", "AV-B1c"])
        set_state(r, "AV-B2", "queued", "ready")

    def s_b1a_accept_gate(r):
        lang_base(r)
        set_state(r, "AV-B1a", "queued", "ready")
        set_state(r, "AV-B1a", "ready", "in-progress")
        artifact(r, "AV-B1a")
        set_state(r, "AV-B1a", "in-progress", "in-review")
        review(r, "AV-B1a", "accepted")
        set_state(r, "AV-B1a", "in-review", "accepted")

    def s_b4a_ready_unapproved(r):
        lang_base(r)
        set_state(r, "AV-B4a", "queued", "ready")

    def s_b4a_ready_approved(r):
        lang_base(r)
        approve(r, "D-AV-01")
        set_state(r, "AV-B4a", "queued", "ready")

    def test_base(r):
        accept_plan(r)
        run_slice(r, "AV-A0")
        accept_chain(r, ["AV-A1", "AV-A2a", "AV-A2b", "AV-A3", "AV-A4"])

    def s_a6_premature(r):
        test_base(r)
        set_state(r, "AV-A6", "queued", "ready")

    def s_a6_after_k1c(r):
        test_base(r)
        satisfy(r, "EXT-K1C")
        set_state(r, "AV-A6", "queued", "ready")

    def s_d1_accept_premature(r):
        test_base(r)
        set_state(r, "AV-D1", "queued", "ready")
        run_slice(r, "AV-D1")

    def human_base(r):
        test_base(r)
        satisfy(r, "EXT-K1B8")
        satisfy(r, "EXT-K1C")
        for d in ("D-AV-01", "D-AV-02", "D-AV-03", "D-AV-07", "D-AV-08", "D-AV-10"):
            approve(r, d)
        accept_chain(r, ["AV-A6", "AV-D1", "AV-B1a", "AV-B1b", "AV-B1c", "AV-B2", "AV-B3", "AV-B4a", "AV-B4b", "AV-C1"])
        set_state(r, "AV-D2", "queued", "ready")
        set_state(r, "AV-D2", "ready", "in-progress")
        artifact(r, "AV-D2", "Facilitator F")

    def s_human_waiting(r):
        human_base(r)
        set_state(r, "AV-D2", "in-progress", "awaiting-human-review")

    def s_human_by_agent(r):
        human_base(r)
        set_state(r, "AV-D2", "in-progress", "in-review")
        review(r, "AV-D2", "accepted", "Reviewer session Y", "agent")
        set_state(r, "AV-D2", "in-review", "accepted")

    def s_human_by_human(r):
        human_base(r)
        set_state(r, "AV-D2", "in-progress", "awaiting-human-review")
        set_state(r, "AV-D2", "awaiting-human-review", "in-review")
        review(r, "AV-D2", "accepted", "Dr. Second Reviewer", "human")
        set_state(r, "AV-D2", "in-review", "accepted")

    def s_awaiting_human_non_human(r):
        accept_plan(r)
        set_state(r, "AV-A0", "ready", "in-progress")
        set_state(r, "AV-A0", "in-progress", "awaiting-human-review")

    def s_reopen(r):
        accept_plan(r)
        run_slice(r, "AV-A0")
        review(r, "AV-A0", "reopened")
        set_state(r, "AV-A0", "accepted", "reopened")

    def s_reopen_dependent_ready(r):
        s_reopen(r)
        set_state(r, "AV-A1", "queued", "ready")

    def s_rereview(r):
        s_reopen(r)
        set_state(r, "AV-A0", "reopened", "in-progress")
        set_state(r, "AV-A0", "in-progress", "in-review")
        review(r, "AV-A0", "accepted")
        set_state(r, "AV-A0", "in-review", "accepted")

    def s_accepted_no_review(r):
        accept_plan(r)
        set_state(r, "AV-A0", "ready", "in-progress")
        artifact(r, "AV-A0")
        set_state(r, "AV-A0", "in-progress", "in-review")
        set_state(r, "AV-A0", "in-review", "accepted")

    return [
        ("plan accepted, A0 ready", s_plan_accept, None, "EXECUTE AV-A0"),
        ("self-acceptance of AV-A0", s_self_accept, "E-ACCEPT", None),
        ("claim AV-A1 without ready", s_skip_claim, "E-HIST", None),
        ("changes-requested", s_repair, None, "REPAIR AV-A0"),
        ("repair → re-review → accepted; three lanes ready", s_repair_done, None, "EXECUTE AV-A1"),
        ("awaiting-decision", s_awaiting_decision, None, "OWNER DECISION for AV-A2a"),
        ("decision resumed → in-review", s_decision_resumed, None, "REVIEW AV-A2a"),
        ("AV-B1a accepted with D-AV-02 unapproved", s_b1a_accept_gate, "E-ACCEPT", None),
        ("AV-B2 ready with D-AV-01 unapproved", s_b2_unapproved, "E-READY", None),
        ("AV-B4a ready with D-AV-01 unapproved", s_b4a_ready_unapproved, "E-READY", None),
        ("B4a ready with D-AV-01 approved", s_b4a_ready_approved, None, "EXECUTE AV-B4a"),
        ("AV-A6 ready before K1c", s_a6_premature, "E-READY", None),
        ("A6 ready after K1c", s_a6_after_k1c, None, "EXECUTE AV-A6"),
        ("AV-D1 accepted before K1b.8 and D-AV-10", s_d1_accept_premature, "E-ACCEPT", None),
        ("human gate awaiting observations", s_human_waiting, None, "HUMAN SESSION AV-D2"),
        ("human gate AV-D2 accepted by agent", s_human_by_agent, "E-ACCEPT", None),
        ("human gate accepted by human", s_human_by_human, None, None),
        ("awaiting-human-review on non-human AV-A0", s_awaiting_human_non_human, "E-HIST", None),
        ("reopen accepted slice", s_reopen, None, "REPAIR AV-A0"),
        ("dependent AV-A1 promoted while prerequisite reopened", s_reopen_dependent_ready, "E-READY", None),
        ("reopened → repaired → re-accepted", s_rereview, None, "PROMOTE AV-A1"),
        ("AV-A0 accepted without review", s_accepted_no_review, "E-ACCEPT", None),
    ]


def self_test():
    ok = True
    origin = HERE

    def fresh():
        d = tempfile.mkdtemp(prefix="av-pack-")
        dst = os.path.join(d, "pack")
        shutil.copytree(HERE, dst, ignore=shutil.ignore_patterns("__pycache__"))
        return d, dst

    d, base = fresh()
    try:
        errs = validate(base, origin, planning=True)
        print(("PASS" if not errs else "FAIL") + "  control: unmodified pack validates in planning mode")
        ok &= not errs
        nxt = next_actions(base)[0]
        good = nxt.startswith("REVIEW AV-PLAN")
        print(("PASS" if good else "FAIL") + f"  control: next action = {nxt}")
        ok &= good
        e = validate(base, origin, changed=[PPL + "provider-assessment-loop/TRACKER.md"])
        good = any(c == "E-PROTECT" for c, _ in e)
        print(("PASS" if good else "FAIL") + "  fault: PAL tracker changed → E-PROTECT")
        ok &= good
        e = validate(base, origin, changed=[PPL + "composition/TRACKER.md"])
        good = any(c == "E-PROTECT" for c, _ in e)
        print(("PASS" if good else "FAIL") + "  fault: Composition file changed → E-PROTECT")
        ok &= good
        e = validate(base, origin, changed=["libs/pathway-language/src/index.ts"], planning=True)
        good = any(c == "E-PLAN" for c, _ in e)
        print(("PASS" if good else "FAIL") + "  fault: planning submission touches library code → E-PLAN")
        ok &= good
    finally:
        shutil.rmtree(d)
    for name, mutate, code in FAULTS:
        d, root = fresh()
        try:
            mutate(root)
            got = {c for c, _ in validate(root, origin)}
            good = code in got
            print(("PASS" if good else "FAIL") + f"  fault: {name} → {code}" + ("" if good else f" (got {sorted(got) or 'no errors'})"))
            ok &= good
        except AssertionError as e:
            print(f"FAIL  fault: {name}: {e}")
            ok = False
        finally:
            shutil.rmtree(d)
    for name, setup, code, nxt in scenario_tests():
        d, root = fresh()
        try:
            setup(root)
            errs = validate(root, origin)
            target = (re.findall(r"AV-\w+", name) or [None])[0] if code else None
            hits = [m for c, m in errs if c == code and (target is None or target in m)]
            good = bool(hits) if code else not errs
            detail = "" if good else f" (got {[m for _, m in errs][:3] or 'no errors'})"
            if good and nxt:
                acts = next_actions(root)
                good = any(a.startswith(nxt) for a in acts)
                detail = "" if good else f" (next = {acts})"
            print(("PASS" if good else "FAIL") + f"  lifecycle: {name} → {code or 'valid'}" + (f"; next {nxt}" if nxt else "") + detail)
            ok &= good
        except (AssertionError, StopIteration) as e:
            print(f"FAIL  lifecycle: {name}: setup error {e!r}")
            ok = False
        finally:
            shutil.rmtree(d)
    print("self-test " + ("PASSED" if ok else "FAILED"))
    return ok


def main(argv):
    args = argv[1:]
    unknown = [a for a in args if a.startswith("--") and a not in ("--planning", "--self-test", "--next", "--base")]
    if unknown:
        print(__doc__)
        return 2
    if "--self-test" in args:
        return 0 if self_test() else 1
    if "--next" in args:
        for a in next_actions(HERE):
            print(a)
        return 0
    base = args[args.index("--base") + 1] if "--base" in args and args.index("--base") + 1 < len(args) else None
    changed, used = changed_paths(base)
    errs = validate(HERE, HERE, changed=changed, planning="--planning" in args)
    if changed is None:
        print(f"note: protected-path check skipped ({used})")
    else:
        print(f"protected-path check against {used}: {len(changed)} changed path(s)")
    for code, msg in errs:
        print(f"{code}  {msg}")
    print("check-pack: " + ("PASS" if not errs else f"FAIL ({len(errs)} finding(s))"))
    return 0 if not errs else 1


if __name__ == "__main__":
    try:
        sys.exit(main(sys.argv))
    except OSError as e:
        print(f"I/O error: {e}")
        sys.exit(2)
