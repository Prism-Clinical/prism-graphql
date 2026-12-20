#!/usr/bin/env python3
"""Structural checker for the PPL Authoring and Testing (AV) work pack. Standard library only.

  check-pack.py                 full validation: structure, gates, history, reviews, links, and a git scope
                                comparison (protected paths) that must succeed
  check-pack.py --planning      planning submission or resubmission (AV-PLAN in-review, every slice queued);
                                scope = whole branch against the recorded planning baseline, plus the latest
                                repair claim base, with review records unchanged since that claim
  check-pack.py --offline       STRUCTURAL ONLY: no git comparison. Never satisfies a scope-verification gate;
                                cannot be combined with --planning
  check-pack.py --next          print the permitted next action(s); corrective actions come first
  check-pack.py --self-test     deliberate-fault, lifecycle and git-scope tests on disposable fixtures
  check-pack.py --base REV      full mode: compare against REV (must resolve to a commit)
  check-pack.py --upstream REF  full mode: infer base = merge-base(HEAD, REF) (default origin/main); the inferred
                                base must contain the recorded planning baseline, or the check fails (stale REF)

Exit: 0 pass, 1 findings (including any failed git operation), 2 usage error.

This proves structure only: that identifiers, gates, states, history, review records and scope are consistent.
It cannot judge whether a slice's work is correct, whether a reviewer was genuinely independent, or whether a
human observation is real. Those remain the independent reviewer's and the owner's responsibility (REVIEW.md).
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
          "awaiting-human-review", "accepted", "reopened", "suspended"}
KINDS = {"planning", "discovery", "specification", "implementation", "human"}
DEC_STATUSES = {"approved", "proposed", "open", "rejected", "superseded"}
EXT_STATUSES = {"satisfied", "unsatisfied"}
CASE_CLASSES = {"positive", "negative", "fault", "independence", "human", "spec"}
# States that may only exist while every prerequisite is *effectively* accepted.
ACTIVE = {"ready", "in-progress", "in-review", "changes-requested", "awaiting-decision", "awaiting-human-review"}
SUSPENDABLE = {"in-progress", "in-review", "changes-requested", "awaiting-decision", "awaiting-human-review"}
TRANSITIONS = {
    ("queued", "ready"), ("ready", "queued"), ("ready", "in-progress"), ("in-progress", "in-review"),
    ("in-progress", "awaiting-decision"), ("in-progress", "awaiting-human-review"),
    ("awaiting-decision", "in-progress"), ("awaiting-decision", "in-review"),
    ("awaiting-human-review", "in-review"), ("in-review", "accepted"), ("in-review", "changes-requested"),
    ("in-review", "awaiting-decision"), ("in-review", "awaiting-human-review"),
    ("changes-requested", "in-progress"), ("accepted", "reopened"), ("reopened", "in-progress"),
    ("suspended", "in-progress"), ("suspended", "queued"), ("accepted", "accepted"),
} | {(s, "suspended") for s in SUSPENDABLE}
HUMAN_ONLY = {("in-progress", "awaiting-human-review"), ("in-review", "awaiting-human-review")}
# Transitions that are review verdicts: each must correspond, in order, to one Verdict line in reviews/<ID>.md.
VERDICT_OF = {("in-review", "accepted"): "accepted", ("in-review", "changes-requested"): "changes-requested",
              ("in-review", "awaiting-decision"): "awaiting-decision",
              ("in-review", "awaiting-human-review"): "awaiting-human-review",
              ("accepted", "reopened"): "reopened", ("accepted", "accepted"): "reaffirmed"}
CLAIMS = {("ready", "in-progress"), ("changes-requested", "in-progress"), ("reopened", "in-progress"),
          ("suspended", "in-progress"), ("awaiting-decision", "in-progress")}
PROMPT_FIELDS = ["Slice", "Kind", "Requires", "External gates", "Decisions gating this slice",
                 "Decisions settled here", "Cases owned"]
PROMPT_SECTIONS = ["Objective", "Prerequisites", "Required reading", "Authorized inputs", "Authorized outputs",
                   "Exclusions", "Applicable decisions", "Required work", "Expected behavior", "Positive controls",
                   "Negative controls", "Fault injection", "Regression", "Acceptance cases", "Verification",
                   "Required evidence", "Stop conditions", "Handoff"]
PPL_REL = "docs/superpowers/records/pathway-language/"
PROTECTED_DIRS = ["provider-assessment-loop/", "merge-readiness/", "composition/", "corpus/", "programs/",
                  "conformance/"]
PROTECTED_OTHER = ["docs/superpowers/specs/", ".github/"]
NONE = {"—", "-", "none", ""}
SHA40 = re.compile(r"[0-9a-f]{40}")


# ================================================================ parsing

def read(root, rel):
    with open(os.path.join(root, rel), encoding="utf-8") as f:
        return f.read()


def split_row(line):
    s = line.strip()
    if not s.startswith("|"):
        return None
    return [c.strip() for c in s.strip("|").split("|")]


def tables(text, first_header):
    """All markdown tables whose first header cell equals first_header, as lists of dicts."""
    out, lines, i = [], text.splitlines(), 0
    while i < len(lines):
        cells = split_row(lines[i])
        if cells and cells[0] == first_header and i + 1 < len(lines) \
                and set(lines[i + 1].replace("|", "").strip()) <= set("-: "):
            header, rows, i = cells, [], i + 2
            while i < len(lines) and lines[i].strip().startswith("|"):
                rows.append(dict(zip(header, split_row(lines[i]))))
                i += 1
            out.append(rows)
        else:
            i += 1
    return out


def ids_in(cell):
    return [] if cell.strip() in NONE else [x.strip() for x in re.split(r"[,;]", cell) if x.strip()]


def strip_md(cell):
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
        s = line.strip()
        m = re.match(r"- (\d{4}-\d{2}-\d{2}) (AV-[\w]+): (\S+) → (\S+)(?: — (.*))?$", s)
        if m:
            p["history"].append({"date": m.group(1), "id": m.group(2), "from": m.group(3), "to": m.group(4),
                                 "note": m.group(5) or "", "line": s})
        elif s.startswith("- "):
            p["history"].append({"bad": s})
    dec = read(root, "DECISIONS.md")
    p["decisions"], p["dec_dups"] = {}, []
    for t in tables(dec, "ID"):
        for r in t:
            if r["ID"] in p["decisions"]:
                p["dec_dups"].append(r["ID"])
            p["decisions"][r["ID"]] = {"status": r.get("Status", ""), "settled": r.get("Settled by", "").strip(),
                                        "gates": parse_gate_cell(r.get("Gates", ""))}
    p["dec_log"] = dec.split("## Decision log", 1)[1] if "## Decision log" in dec else ""
    p["ext"] = {r["ID"]: r.get("Status", "") for t in tables(read(root, "DEPENDENCIES.md"), "ID") for r in t}
    p["cases"] = []
    for t in tables(read(root, "CASES.md"), "ID"):
        p["cases"] += [{"id": r["ID"], "class": r.get("Class", ""), "owner": r.get("Owner", ""),
                        "gate": r.get("Gate", "")} for r in t]
    roadmap = read(root, "ROADMAP.md")
    p["gates"] = {r["Gate"]: ids_in(r.get("Slices", "")) for t in tables(roadmap, "Gate") for r in t}
    p["convergence"] = {r["Convergence owner"]: ids_in(r.get("Must precede", ""))
                        for t in tables(roadmap, "Convergence owner") for r in t}
    spec = read(root, "SPEC.md")
    p["requirements"] = re.findall(r'<a id="r-[a-z]+-\d+"></a>\*\*(R-[A-Z]+-\d+)\*\*', spec)
    p["trace"] = {r["Requirement"]: {"slices": ids_in(r.get("Owning slices", "")), "cases": ids_in(r.get("Cases", ""))}
                  for t in tables(spec, "Requirement") for r in t}
    p["prompts"] = {}
    pdir = os.path.join(root, "prompts")
    for fn in sorted(os.listdir(pdir)) if os.path.isdir(pdir) else []:
        if fn.endswith(".md"):
            text = read(root, "prompts/" + fn)
            p["prompts"][fn[:-3]] = {"fields": dict(re.findall(r"^- \*\*(.+?):\*\* (.+)$", text, re.M)),
                                     "sections": re.findall(r"^## (.+?)\s*$", text, re.M)}
    p["artifacts"], p["reviews"] = {}, {}
    adir, rdir = os.path.join(root, "artifacts"), os.path.join(root, "reviews")
    for fn in sorted(os.listdir(adir)) if os.path.isdir(adir) else []:
        if fn.startswith("AV-") and fn.endswith(".md"):
            text = read(root, "artifacts/" + fn)
            m = re.search(r"^Executor:\s*(.+)$", text, re.M)
            pv = re.search(r"^Provisional on:\s*(.+)$", text, re.M)
            p["artifacts"][fn[:-3]] = {"executor": m.group(1).strip() if m else None,
                                       "provisional": ids_in(pv.group(1)) if pv else []}
    for fn in sorted(os.listdir(rdir)) if os.path.isdir(rdir) else []:
        if fn.startswith("AV-") and fn.endswith(".md"):
            text = read(root, "reviews/" + fn)
            p["reviews"][fn[:-3]] = {"verdicts": re.findall(r"^Verdict:\s*(\S+)", text, re.M),
                                     "reviewers": [x.strip() for x in re.findall(r"^Reviewer:\s*(.+)$", text, re.M)],
                                     "kinds": re.findall(r"^Reviewer kind:\s*(\S+)", text, re.M),
                                     "targets": re.findall(r"^Target:\s*(\S+)", text, re.M)}
    return p


def descendants(by_id):
    children = {s: set() for s in by_id}
    for s in by_id.values():
        for r in s["requires"]:
            if r in children:
                children[r].add(s["id"])
    out = {}

    def walk(n, seen):
        for c in children[n]:
            if c not in seen:
                seen.add(c)
                walk(c, seen)
        return seen
    for n in by_id:
        out[n] = walk(n, set())
    return out


def effective(by_id, cur, pending):
    """A slice's acceptance currently satisfies gates iff it is accepted, has no outstanding recheck, and every
    prerequisite is itself effective (transitively)."""
    memo = {}

    def eff(n, stack=()):
        if n in memo:
            return memo[n]
        if n not in by_id or n in stack:
            return False
        ok = cur.get(n) == "accepted" and not pending.get(n) and all(eff(r, stack + (n,)) for r in by_id[n]["requires"])
        memo[n] = ok
        return ok
    return eff


def replay(p, by_id):
    """Replay history in order. Returns (errors, final state, pending rechecks, verdict tokens per slice)."""
    errs = []
    desc = descendants(by_id)
    cur = {s: ("—" if s == "AV-PLAN" else "queued") for s in by_id}
    pending = {s: set() for s in by_id}
    verdicts = {s: [] for s in by_id}
    for h in p["history"]:
        if "bad" in h:
            errs.append(("E-HIST", f"unparseable history line: {h['bad']}"))
            continue
        sid, frm, to, note = h["id"], h["from"], h["to"], h["note"]
        if sid not in by_id:
            errs.append(("E-HIST", f"history names unknown slice {sid}"))
            continue
        pair = (frm, to)
        legal = (sid == "AV-PLAN" and pair == ("—", "in-review")) or \
            (pair in TRANSITIONS and (pair not in HUMAN_ONLY or by_id[sid]["kind"] == "human"))
        if frm != cur[sid]:
            errs.append(("E-HIST", f"{sid}: history says from {frm} but state was {cur[sid]}"))
        if not legal:
            errs.append(("E-HIST", f"{sid}: illegal transition {frm} → {to}"))
        eff = effective(by_id, cur, pending)
        bad_prereq = [r for r in by_id[sid]["requires"] if not eff(r)]
        if (pair == ("queued", "ready") or pair in CLAIMS or pair == ("in-review", "accepted")) and bad_prereq:
            errs.append(("E-READY", f"{sid}: {frm} → {to} while prerequisite(s) {', '.join(bad_prereq)} not effectively accepted"))
        if pair == ("accepted", "accepted"):
            m = re.match(r"reaffirmed: (AV-[\w]+(?:, AV-[\w]+)*)\b", note)
            named = m.group(1).split(", ") if m else []
            if not named:
                errs.append(("E-HIST", f"{sid}: accepted → accepted is only legal as 'reaffirmed: <ancestor IDs>'"))
            for a in named:
                if a not in pending[sid]:
                    errs.append(("E-HIST", f"{sid}: reaffirmed for {a}, which has no outstanding recheck on it"))
                elif not eff(a):
                    errs.append(("E-HIST", f"{sid}: reaffirmed for {a} before {a} was effectively accepted again"))
            if bad_prereq:
                errs.append(("E-HIST", f"{sid}: reaffirmed while prerequisite(s) {', '.join(bad_prereq)} not effective"))
            pending[sid] -= set(named)
        if pair == ("accepted", "reopened"):
            for d in desc[sid]:
                if cur[d] == "accepted":
                    pending[d].add(sid)
            pending[sid] = set()
        if pair == ("in-review", "accepted"):
            pending[sid] = set()
        if pair in VERDICT_OF:
            verdicts[sid].append(VERDICT_OF[pair])
        cur[sid] = to
    return errs, cur, pending, verdicts


# ================================================================ links

def slug(heading):
    h = re.sub(r"<[^>]+>", "", heading).strip().lower()
    h = re.sub(r"[^\w\- ]", "", h, flags=re.UNICODE)
    return h.replace(" ", "-")


def anchors(path):
    with open(path, encoding="utf-8") as f:
        text = re.sub(r"```.*?```", "", f.read(), flags=re.S)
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
                if os.path.commonpath([os.path.abspath(full), os.path.abspath(root)]) != os.path.abspath(root):
                    full = os.path.normpath(os.path.join(origin, os.path.relpath(dp, root), path))
                rel = os.path.relpath(src, root)
                if not os.path.exists(full):
                    errs.append(("E-LINK", f"{rel}: link target missing: {target}"))
                elif anchor and full.endswith(".md") and anchor not in anchors(full):
                    errs.append(("E-LINK", f"{rel}: anchor missing: {target}"))
    return errs


# ================================================================ structural validation

def validate(root, origin=None, planning=False):
    """Structural validation. Scope (git) is checked separately by scope_check()."""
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
        return errs + [("E-ID", "AV-PLAN row missing")]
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
    color = {}

    def visit(n, stack):
        if color.get(n) == 1:
            errs.append(("E-CYCLE", "dependency cycle: " + " → ".join(stack + [n])))
            return
        if color.get(n) == 2 or n not in by_id:
            return
        color[n] = 1
        for r in by_id[n]["requires"]:
            visit(r, stack + [n])
        color[n] = 2
    for n in by_id:
        visit(n, [])
    if any(c == "E-CYCLE" for c, _ in errs):
        return errs
    desc = descendants(by_id)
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
        if did.startswith("D-AV-") and d["status"] == "approved" and not re.search(
                rf"^- \d{{4}}-\d{{2}}-\d{{2}}:.*{re.escape(did)}\b.*\bapproved\b.*\bowner\b", p["dec_log"], re.M | re.I):
            errs.append(("E-DEC", f"{did}: status approved without a dated owner-approval log entry"))
    # cases, gates, convergence, traceability
    case_by_id, owners = {}, {}
    for c in p["cases"]:
        if c["id"] in case_by_id:
            errs.append(("E-CASE", f"duplicate case {c['id']}"))
        case_by_id[c["id"]] = c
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
    for owner, later in p["convergence"].items():
        if owner not in by_id:
            errs.append(("E-CONVERGE", f"unknown convergence owner {owner}"))
            continue
        for s in later:
            if s not in desc[owner]:
                errs.append(("E-CONVERGE", f"{s} does not depend on convergence owner {owner}"))
    if not p["convergence"]:
        errs.append(("E-CONVERGE", "ROADMAP.md has no convergence table"))
    for req in p["requirements"]:
        t = p["trace"].get(req)
        if not t or not t["slices"] or not t["cases"]:
            errs.append(("E-TRACE", f"{req}: no traceability row with owning slices and cases"))
            continue
        for s in t["slices"]:
            if s not in by_id:
                errs.append(("E-TRACE", f"{req}: unknown slice {s}"))
        for c in t["cases"]:
            if c not in case_by_id:
                errs.append(("E-TRACE", f"{req}: unknown case {c}"))
            elif case_by_id[c]["owner"] not in t["slices"]:
                errs.append(("E-TRACE", f"{req}: case {c} is owned by {case_by_id[c]['owner']}, not a listed slice"))
    for req in p["trace"]:
        if req not in p["requirements"]:
            errs.append(("E-TRACE", f"traceability row for undefined requirement {req}"))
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
    # history replay (sequential gates, reopening, rechecks, verdict sequence)
    herrs, cur, pending, verdicts = replay(p, by_id)
    errs += herrs
    for s in p["slices"]:
        if cur[s["id"]] != s["state"]:
            errs.append(("E-HIST", f"{s['id']}: history ends at {cur[s['id']]} but tracker says {s['state']}"))
    eff = effective(by_id, cur, pending)
    for s in p["slices"]:
        sid, st = s["id"], s["state"]
        if sid == "AV-PLAN":
            continue
        if st in ACTIVE:
            for r in s["requires"]:
                if r in by_id and not eff(r):
                    errs.append(("E-READY", f"{sid} is {st} but prerequisite {r} is not effectively accepted"
                                            f" ({by_id[r]['state']}{', recheck outstanding' if pending.get(r) else ''})"))
        if st in ACTIVE or st == "accepted":
            for e, t in s["ext"]:
                if t == "start" and p["ext"].get(e) != "satisfied":
                    errs.append(("E-READY", f"{sid} is {st} but start gate {e} is unsatisfied"))
            for d, t in dec_gates.get(sid, []):
                if t == "start" and p["decisions"][d]["status"] != "approved":
                    errs.append(("E-READY", f"{sid} is {st} but start decision {d} is {p['decisions'][d]['status']}"))
    # reviews and artifacts
    for s in p["slices"]:
        sid, st = s["id"], s["state"]
        rv, art = p["reviews"].get(sid), p["artifacts"].get(sid)
        recorded = rv["verdicts"] if rv else []
        if recorded != verdicts[sid]:
            errs.append(("E-REVIEW", f"{sid}: review verdicts {recorded} do not match the tracker's review transitions {verdicts[sid]}"))
        if st == "accepted":
            for e, t in s["ext"]:
                if p["ext"].get(e) != "satisfied":
                    errs.append(("E-ACCEPT", f"{sid} accepted but gate {e} is unsatisfied"))
            for d, t in dec_gates.get(sid, []):
                if p["decisions"][d]["status"] != "approved":
                    errs.append(("E-ACCEPT", f"{sid} accepted but decision {d} is {p['decisions'][d]['status']}"))
            if not rv or "accepted" not in recorded:
                errs.append(("E-ACCEPT", f"{sid} accepted without an accepted review verdict"))
            else:
                reviewer = rv["reviewers"][-1] if rv["reviewers"] else None
                if not reviewer or not art or not art["executor"]:
                    errs.append(("E-ACCEPT", f"{sid}: reviewer or executor identity missing"))
                elif reviewer.lower() == art["executor"].lower():
                    errs.append(("E-ACCEPT", f"{sid}: self-acceptance (reviewer = executor)"))
                if not rv["targets"] or not SHA40.fullmatch(rv["targets"][-1]):
                    errs.append(("E-ACCEPT", f"{sid}: review Target is not a 40-character SHA"))
                if s["kind"] == "human" and (not rv["kinds"] or rv["kinds"][-1] != "human"):
                    errs.append(("E-ACCEPT", f"{sid}: human-review gate accepted by a non-human reviewer"))
        if st in {"in-review", "awaiting-human-review", "accepted", "changes-requested", "reopened"} and (not art or not art["executor"]):
            errs.append(("E-REVIEW", f"{sid}: {st} without artifacts/{sid}.md carrying an Executor line"))
        unapproved_accept = sorted(d for d, t in dec_gates.get(sid, []) if t == "accept" and p["decisions"][d]["status"] != "approved")
        if st in {"in-review", "awaiting-decision", "changes-requested"} and art and unapproved_accept \
                and not set(unapproved_accept) <= set(art["provisional"]):
            errs.append(("E-PROV", f"{sid}: work submitted while {', '.join(unapproved_accept)} unapproved must declare 'Provisional on:' them"))
    if planning:
        errs += planning_state(p, by_id, verdicts)
    errs += check_links(root, origin)
    return errs


def planning_state(p, by_id, verdicts):
    """A: initial submission (no review yet). D: resubmission after k changes-requested rounds."""
    errs = []
    if by_id["AV-PLAN"]["state"] != "in-review":
        errs.append(("E-PLAN", f"planning (re)submission requires AV-PLAN in-review; it is {by_id['AV-PLAN']['state']}"
                               " (use full validation for other states)"))
    for s in p["slices"]:
        if s["id"] != "AV-PLAN" and s["state"] != "queued":
            errs.append(("E-PLAN", f"{s['id']} must be queued during planning (it is {s['state']})"))
    for rid in p["reviews"]:
        if rid != "AV-PLAN":
            errs.append(("E-PLAN", f"review record reviews/{rid}.md exists during planning"))
    if any(v != "changes-requested" for v in verdicts["AV-PLAN"]):
        errs.append(("E-PLAN", f"planning resubmission history contains a non-changes-requested verdict {verdicts['AV-PLAN']}"))
    for did, d in p["decisions"].items():
        if did.startswith("D-AV-") and d["status"] == "approved":
            errs.append(("E-PLAN", f"{did} approved during planning"))
    return errs


def planning_round(root):
    p = load(root)
    return sum(1 for h in p["history"] if h.get("id") == "AV-PLAN" and (h.get("from"), h.get("to")) == ("in-review", "changes-requested"))


# ================================================================ git scope (fail closed)

class GitError(Exception):
    pass


def default_runner(args, cwd):
    return subprocess.run(["git", "-C", cwd] + args, capture_output=True)


RUNNER = default_runner


def git(root, args):
    try:
        r = RUNNER(args, root)
    except OSError as e:
        raise GitError(f"cannot start git {' '.join(args)}: {e}")
    if r.returncode != 0:
        err = (r.stderr or b"").decode("utf-8", "replace").strip().splitlines()
        raise GitError(f"git {' '.join(args)} failed (exit {r.returncode}): {err[-1] if err else 'no output'}")
    return r.stdout


def resolve_commit(root, rev):
    try:
        out = git(root, ["rev-parse", "--verify", "--quiet", "--end-of-options", f"{rev}^{{commit}}"]).decode().strip()
    except GitError as e:
        raise GitError(f"revision '{rev}' does not resolve to a commit in this repository ({e})")
    if not SHA40.fullmatch(out):
        raise GitError(f"revision '{rev}' did not resolve to a commit (got {out!r})")
    return out


def recorded_baseline(root):
    m = re.search(r"\(branch base\) \| `([0-9a-f]{40})`", read(root, "README.md"))
    if not m:
        raise GitError("README.md § Baseline does not record a 40-character branch base")
    return m.group(1)


def changed_paths(root, top, base):
    """Every path differing between base and the working tree (staged and unstaged, deletions, both sides of
    renames) plus untracked files. NUL-separated parsing; any unexpected token fails closed."""
    raw = git(top, ["diff", "--name-status", "-z", "-M", base, "--"])
    toks = raw.split(b"\0")
    if toks and toks[-1] == b"":
        toks.pop()
    paths, i = set(), 0
    while i < len(toks):
        st = toks[i].decode("ascii", "replace")
        if re.fullmatch(r"[AMDT]", st) and i + 1 < len(toks):
            paths.add(toks[i + 1].decode("utf-8", "surrogateescape"))
            i += 2
        elif re.fullmatch(r"[RC]\d{0,3}", st) and i + 2 < len(toks):
            paths.add(toks[i + 1].decode("utf-8", "surrogateescape"))
            paths.add(toks[i + 2].decode("utf-8", "surrogateescape"))
            i += 3
        else:
            raise GitError(f"unexpected git diff output token {st!r}; cannot interpret change inventory safely")
    raw = git(top, ["ls-files", "-z", "--others", "--exclude-standard"])
    paths |= {t.decode("utf-8", "surrogateescape") for t in raw.split(b"\0") if t}
    return sorted(paths)


def scope_check(root, mode, base=None, upstream="origin/main"):
    """mode 'planning' or 'full'. Returns (errors, report lines). Every git failure is an E-GIT finding."""
    errs, info = [], []
    try:
        top = git(root, ["rev-parse", "--show-toplevel"]).decode().strip()
        if not top:
            raise GitError("git rev-parse --show-toplevel returned nothing")
        pack = os.path.relpath(os.path.realpath(root), os.path.realpath(top)).replace(os.sep, "/") + "/"
        baseline = recorded_baseline(root)
        resolve_commit(top, baseline)
        protected = [pack.rsplit("/", 2)[0] + "/" + d for d in PROTECTED_DIRS] + PROTECTED_OTHER
        ppl_dir = pack.rsplit("/", 2)[0] + "/"

        def is_protected(path):
            return any(path.startswith(x) for x in protected) or re.fullmatch(re.escape(ppl_dir) + r"[^/]+\.md", path)
        if mode == "planning":
            if base and resolve_commit(top, base) != baseline:
                raise GitError(f"planning scope must use the recorded planning baseline {baseline}; --base {base} differs")
            changed = changed_paths(root, top, baseline)
            info.append(f"planning scope: {len(changed)} path(s) changed since recorded baseline {baseline}")
            for path in changed:
                if not path.startswith(pack):
                    errs.append(("E-PLAN", f"planning changed a file outside the pack: {path}"))
            claims = re.findall(r"^- \d{4}-\d{2}-\d{2} AV-PLAN: changes-requested → in-progress — (.*)$",
                                read(root, "TRACKER.md"), re.M)
            if claims:
                m = SHA40.search(claims[-1])
                if not m:
                    raise GitError("latest AV-PLAN repair claim does not record a 40-character claim base")
                claim = resolve_commit(top, m.group(0))
                since = changed_paths(root, top, claim)
                info.append(f"repair scope: {len(since)} path(s) changed since claim base {claim}")
                for path in since:
                    if not path.startswith(pack):
                        errs.append(("E-PLAN", f"repair changed a file outside the pack: {path}"))
                    elif path.startswith(pack + "reviews/") and path != pack + "reviews/README.md":
                        errs.append(("E-REVIEW", f"review record changed by the planning repair: {path}"))
        else:
            if base:
                used = resolve_commit(top, base)
                info.append(f"scope base (explicit): {used}")
            else:
                up = resolve_commit(top, upstream)
                used = git(top, ["merge-base", "HEAD", up]).decode().strip()
                if not SHA40.fullmatch(used):
                    raise GitError(f"merge-base HEAD {upstream} gave {used!r}")
                anc = RUNNER(["merge-base", "--is-ancestor", baseline, used], top)
                if anc.returncode == 1:
                    raise GitError(f"inferred base {used} (from {upstream}) does not contain the recorded planning baseline "
                                   f"{baseline}: {upstream} is stale or unrelated; fetch it or pass --base")
                if anc.returncode != 0:
                    raise GitError(f"git merge-base --is-ancestor failed (exit {anc.returncode})")
                info.append(f"scope base (merge-base with {upstream}): {used}")
            changed = changed_paths(root, top, used)
            info.append(f"{len(changed)} changed path(s)")
            for path in changed:
                if is_protected(path):
                    errs.append(("E-PROTECT", f"protected path changed: {path}"))
            listing = git(top, ["ls-tree", "-r", "-z", "--name-only", used, "--", pack + "reviews/"])
            for rel in [t.decode() for t in listing.split(b"\0") if t]:
                old = git(top, ["show", f"{used}:{rel}"])
                path = os.path.join(top, rel)
                new = open(path, "rb").read() if os.path.exists(path) else b""
                if not new.startswith(old):
                    errs.append(("E-REVIEW", f"review record is not append-only since {used[:12]}: {rel}"))
    except GitError as e:
        errs.append(("E-GIT", str(e)))
    return errs, info


# ================================================================ dispatcher

def next_actions(root):
    p = load(root)
    by_id = {s["id"]: s for s in p["slices"]}
    _, cur, pending, _ = replay(p, by_id)
    cur = {s: by_id[s]["state"] for s in by_id}  # the table is authoritative for dispatch
    eff = effective(by_id, cur, pending)
    dec_gates = {}
    for did, d in p["decisions"].items():
        for sl, t in d["gates"]:
            dec_gates.setdefault(sl, []).append((did, t))
    plan = cur["AV-PLAN"]
    if plan != "accepted":
        acts = [{"in-review": "REVIEW AV-PLAN (REVIEW.md § 7)", "changes-requested": "REPAIR AV-PLAN (EXECUTE.md § 7)",
                 "reopened": "REPAIR AV-PLAN (EXECUTE.md § 7)",
                 "in-progress": "WAIT: AV-PLAN repair in progress"}.get(plan, f"AV-PLAN is {plan}")]
    else:
        acts = []
    corrective, normal = [], []
    for s in p["slices"]:
        sid, st = s["id"], s["state"]
        if sid == "AV-PLAN":
            continue
        prereq_ok = all(eff(r) for r in s["requires"])
        if st == "ready" and not prereq_ok:
            corrective.append(f"DEMOTE {sid} to queued (reviewer): a prerequisite is not effectively accepted")
            continue
        if st in SUSPENDABLE and not prereq_ok:
            corrective.append(f"SUSPEND {sid} (reviewer): a prerequisite is not effectively accepted; preserve its work")
            continue
        if plan != "accepted":
            continue
        if st == "in-review":
            normal.append(f"REVIEW {sid}")
        elif st in ("changes-requested", "reopened") and prereq_ok:
            normal.append(f"REPAIR {sid}")
        elif st == "awaiting-decision":
            open_d = [d for d, _ in dec_gates.get(sid, []) if p["decisions"][d]["status"] != "approved"]
            settles = [d for d, v in p["decisions"].items() if v["settled"] == sid and v["status"] != "approved"]
            normal.append(f"OWNER DECISION for {sid}: {', '.join(sorted(set(open_d + settles))) or 'see artifact'}")
        elif st == "awaiting-human-review":
            normal.append(f"HUMAN SESSION {sid}")
        elif st == "ready":
            normal.append(f"EXECUTE {sid}")
        elif st == "suspended" and prereq_ok:
            normal.append(f"RESUME {sid} (executor; re-verify against the re-accepted prerequisites)")
        elif st == "accepted" and pending[sid] and prereq_ok and all(eff(a) for a in pending[sid]):
            normal.append(f"RECHECK {sid} after {', '.join(sorted(pending[sid]))} (reviewer: reaffirm or reopen)")
        elif st == "queued" and prereq_ok \
                and all(p["ext"].get(e) == "satisfied" for e, t in s["ext"] if t == "start") \
                and all(p["decisions"][d]["status"] == "approved" for d, t in dec_gates.get(sid, []) if t == "start"):
            normal.append(f"PROMOTE {sid} to ready (reviewer)")
    acts = corrective + acts + normal
    return acts or ["NONE: all slices accepted or waiting on upstream gates"]


# ================================================================ self-test fixtures

def edit(root, rel, old, new, count=1):
    text = read(root, rel)
    if old not in text:
        raise AssertionError(f"fault setup: '{old[:60]}' not found in {rel}")
    write(root, rel, text.replace(old, new, count))


def write(root, rel, text):
    with open(os.path.join(root, rel), "w", encoding="utf-8") as f:
        f.write(text)


def set_row(root, sid, to):
    text = read(root, "TRACKER.md")
    row = next(l for l in text.splitlines() if l.startswith(f"| {sid} |"))
    cells = row.split("|")
    cells[6] = f" {to} "
    write(root, "TRACKER.md", text.replace(row, "|".join(cells)))


def set_state(root, sid, frm, to, note="test"):
    set_row(root, sid, to)
    write(root, "TRACKER.md", read(root, "TRACKER.md").rstrip("\n") + f"\n- 2026-12-21 {sid}: {frm} → {to} — {note}\n")


def artifact(root, sid, executor="Executor session X", provisional=None):
    extra = f"Provisional on: {', '.join(provisional)}\n" if provisional else ""
    write(root, f"artifacts/{sid}.md", f"# {sid}\n\nExecutor: {executor}\nBase commit: {'a' * 40}\n{extra}")


def review(root, sid, verdict, reviewer="Reviewer session Y", kind="agent"):
    path = os.path.join(root, f"reviews/{sid}.md")
    prev = read(root, f"reviews/{sid}.md") + "\n## Re-review\n\n" if os.path.exists(path) else f"# {sid} review\n\n"
    write(root, f"reviews/{sid}.md", prev + f"Reviewer: {reviewer}\nReviewer kind: {kind}\nTarget: {'b' * 40}\nVerdict: {verdict}\n")


def approve(root, did):
    text = read(root, "DECISIONS.md")
    row = next(l for l in text.splitlines() if l.startswith(f"| {did} |"))
    cells = row.split("|")
    cells[3] = " approved "
    write(root, "DECISIONS.md", text.replace(row, "|".join(cells)).rstrip("\n") + f"\n- 2026-12-21: {did} approved by the owner (test).\n")


def satisfy(root, ext):
    text = read(root, "DEPENDENCIES.md")
    row = next(l for l in text.splitlines() if l.startswith(f"| {ext} |"))
    write(root, "DEPENDENCIES.md", text.replace(row, row.replace("| unsatisfied |", "| satisfied |")))


def make_initial_fixture(dst):
    """Copy the live pack, then normalise it to a controlled initial planning submission: AV-PLAN in-review with
    one history line, every slice queued, no reviews or slice artifacts, D-AV decisions unapproved, external
    gates as at planning. The live pack is never modified."""
    shutil.copytree(HERE, dst, ignore=shutil.ignore_patterns("__pycache__"))
    for d in ("reviews", "artifacts"):
        for fn in os.listdir(os.path.join(dst, d)):
            if fn.startswith("AV-") and fn != "AV-PLAN.md":
                os.remove(os.path.join(dst, d, fn))
    if os.path.exists(os.path.join(dst, "reviews/AV-PLAN.md")):
        os.remove(os.path.join(dst, "reviews/AV-PLAN.md"))
    idx = read(dst, "reviews/README.md")
    write(dst, "reviews/README.md", "\n".join(l for l in idx.splitlines() if not re.match(r"- \d{4}-\d{2}-\d{2} \[AV-", l)) + "\n")
    write(dst, "artifacts/AV-PLAN.md", "# AV-PLAN\n\nExecutor: Planning session P\nBase commit: " + "c" * 40 + "\n")
    text = read(dst, "TRACKER.md")
    for line in text.splitlines():
        if line.startswith("| AV-"):
            cells = line.split("|")
            cells[6] = " in-review " if cells[1].strip() == "AV-PLAN" else " queued "
            text = text.replace(line, "|".join(cells))
    text = text.replace("](reviews/AV-PLAN.md)", "](reviews/README.md)")
    text = text.split("## History", 1)[0] + "## History\n\n- 2026-12-20 AV-PLAN: — → in-review — fixture initial submission\n"
    write(dst, "TRACKER.md", text)
    dec = read(dst, "DECISIONS.md")
    for line in dec.splitlines():
        if line.startswith("| D-AV-") and "| approved |" in line:
            dec = dec.replace(line, line.replace("| approved |", "| proposed |"))
    write(dst, "DECISIONS.md", dec.split("## Decision log", 1)[0] + "## Decision log\n\n- 2026-12-20: fixture.\n")
    deps = read(dst, "DEPENDENCIES.md")
    for line in deps.splitlines():
        if line.startswith("| EXT-") and not line.startswith("| EXT-ENGINE"):
            deps = deps.replace(line, line.replace("| satisfied |", "| unsatisfied |"))
    write(dst, "DEPENDENCIES.md", deps)


def accept_plan(r):
    review(r, "AV-PLAN", "accepted")
    set_state(r, "AV-PLAN", "in-review", "accepted")
    set_state(r, "AV-A0", "queued", "ready")


def run_slice(r, sid, executor="Executor session X", reviewer="Reviewer session Y", kind="agent"):
    set_state(r, sid, "ready", "in-progress")
    artifact(r, sid, executor)
    set_state(r, sid, "in-progress", "in-review")
    review(r, sid, "accepted", reviewer, kind)
    set_state(r, sid, "in-review", "accepted")


def accept_chain(r, ids, kind="agent"):
    for sid in ids:
        set_state(r, sid, "queued", "ready")
        run_slice(r, sid, kind=kind)


def reopen(r, sid):
    review(r, sid, "reopened")
    set_state(r, sid, "accepted", "reopened", "defect recorded")


def repair_and_accept(r, sid):
    set_state(r, sid, "reopened", "in-progress")
    set_state(r, sid, "in-progress", "in-review")
    review(r, sid, "accepted")
    set_state(r, sid, "in-review", "accepted")


def reaffirm(r, sid, ancestors):
    review(r, sid, "reaffirmed")
    set_state(r, sid, "accepted", "accepted", f"reaffirmed: {', '.join(ancestors)} (no impact; test)")


# ---- representative states

def st_initial(r):
    pass


def st_changes_requested(r):
    review(r, "AV-PLAN", "changes-requested", "Independent reviewer R")
    set_state(r, "AV-PLAN", "in-review", "changes-requested")


def st_repair_in_progress(r):
    st_changes_requested(r)
    set_state(r, "AV-PLAN", "changes-requested", "in-progress", "repair claimed at " + "d" * 40)


def st_resubmission(r):
    st_repair_in_progress(r)
    set_state(r, "AV-PLAN", "in-progress", "in-review", "repair 1 submitted")


def st_plan_accepted(r):
    st_resubmission(r)
    review(r, "AV-PLAN", "accepted", "Independent reviewer R")
    set_state(r, "AV-PLAN", "in-review", "accepted")


def st_a0_ready(r):
    st_plan_accepted(r)
    set_state(r, "AV-A0", "queued", "ready")


def st_impl_in_progress(r):
    st_a0_ready(r)
    run_slice(r, "AV-A0")
    accept_chain(r, ["AV-A3"])
    approve(r, "D-AV-03")
    set_state(r, "AV-B5", "queued", "ready")
    set_state(r, "AV-B5", "ready", "in-progress")


def full_chain(r):
    """Everything up to and including AV-C1 and AV-B10 accepted, with the required decisions and gates."""
    st_a0_ready(r)
    run_slice(r, "AV-A0")
    satisfy(r, "EXT-K1C")
    satisfy(r, "EXT-K1B8")
    for d in ("D-AV-01", "D-AV-02", "D-AV-03", "D-AV-07", "D-AV-08", "D-AV-10"):
        approve(r, d)
    accept_chain(r, ["AV-A1", "AV-A2a", "AV-A2b", "AV-A3", "AV-A4", "AV-A6", "AV-D1", "AV-B1a", "AV-B1b",
                     "AV-B1c", "AV-B2", "AV-B3", "AV-B4a", "AV-B4b", "AV-B5", "AV-B6", "AV-B7", "AV-B8", "AV-B9",
                     "AV-B10", "AV-C1"])


def st_human_waiting(r):
    full_chain(r)
    set_state(r, "AV-D2", "queued", "ready")
    set_state(r, "AV-D2", "ready", "in-progress")
    artifact(r, "AV-D2", "Facilitator F")
    set_state(r, "AV-D2", "in-progress", "awaiting-human-review")


def st_reopened_prereq(r):
    st_a0_ready(r)
    run_slice(r, "AV-A0")
    accept_chain(r, ["AV-A1"])
    reopen(r, "AV-A0")


STATES_UNDER_TEST = [  # (name, builder, valid in --planning?)
    ("initial submission", st_initial, True),
    ("changes requested", st_changes_requested, False),
    ("repair in progress", st_repair_in_progress, False),
    ("planning resubmission", st_resubmission, True),
    ("plan accepted", st_plan_accepted, False),
    ("A0 ready", st_a0_ready, False),
    ("implementation slice in progress", st_impl_in_progress, False),
    ("human-review waiting", st_human_waiting, False),
    ("reopened prerequisite", st_reopened_prereq, False),
]

PER_STATE_FAULTS = [
    ("missing prompt", lambda r: os.remove(os.path.join(r, "prompts/AV-B3.md")), "E-PROMPT"),
    ("dependency cycle", lambda r: edit(r, "TRACKER.md", "| discovery | AV-PLAN |", "| discovery | AV-PLAN, AV-A1 |"), "E-CYCLE"),
    ("unknown state", lambda r: set_row(r, "AV-D6", "waiting"), "E-STATE"),
    ("broken anchor", lambda r: edit(r, "EXECUTE.md", "ROADMAP.md#shared-files-and-concurrency", "ROADMAP.md#shared-files"), "E-LINK"),
    ("illegal history line", lambda r: write(r, "TRACKER.md", read(r, "TRACKER.md") + "- 2026-12-22 AV-D6: queued → accepted — skip\n"), "E-HIST"),
    ("fabricated verdict", lambda r: review(r, "AV-D6", "accepted"), "E-REVIEW"),
]

FAULTS = [  # structural faults on the initial fixture: (name, mutation, expected code)
    ("missing required file", lambda r: os.remove(os.path.join(r, "DECISIONS.md")), "E-FILE"),
    ("orphan prompt", lambda r: shutil.copy(os.path.join(r, "prompts/AV-B3.md"), os.path.join(r, "prompts/AV-Q9.md")), "E-PROMPT"),
    ("prompt Requires mismatch", lambda r: edit(r, "prompts/AV-B2.md", "**Requires:** AV-B1c, AV-A2b", "**Requires:** AV-B1c"), "E-PROMPT"),
    ("prompt missing section", lambda r: edit(r, "prompts/AV-A4.md", "## Stop conditions", "## Stop"), "E-PROMPT"),
    ("prompt omits decision gate", lambda r: edit(r, "prompts/AV-B1a.md", "**Decisions gating this slice:** D-AV-02 (accept)", "**Decisions gating this slice:** none"), "E-PROMPT"),
    ("prompt cases mismatch", lambda r: edit(r, "prompts/AV-B5.md", "**Cases owned:** AVC-I07,", "**Cases owned:**"), "E-PROMPT"),
    ("unknown dependency", lambda r: edit(r, "TRACKER.md", "| implementation | AV-A3 |", "| implementation | AV-Z9 |"), "E-DEP"),
    ("duplicate slice", lambda r: edit(r, "TRACKER.md", "| AV-D6 |", "| AV-D5 |"), "E-ID"),
    ("unknown external gate", lambda r: edit(r, "TRACKER.md", "EXT-K1C (start)", "EXT-K9Z (start)"), "E-EXT"),
    ("case owner unknown", lambda r: edit(r, "CASES.md", "| spec | AV-A0 | G-SPEC |", "| spec | AV-A9 | G-SPEC |"), "E-CASE"),
    ("case gate mismatch", lambda r: edit(r, "CASES.md", "| negative | AV-B1a | G-LANG |", "| negative | AV-B1a | G-UI |"), "E-CASE"),
    ("duplicate case", lambda r: edit(r, "CASES.md", "| AVC-L03 |", "| AVC-L07 |"), "E-CASE"),
    ("decision gates unknown slice", lambda r: edit(r, "DECISIONS.md", "start: AV-B2, AV-B4a", "start: AV-B2, AV-B99"), "E-DEC"),
    ("decision approved by silence", lambda r: edit(r, "DECISIONS.md", "| D-AV-01 | Lowering target and identity-bearing representation | proposed |",
                                                    "| D-AV-01 | Lowering target and identity-bearing representation | approved |"), "E-DEC"),
    ("broken link", lambda r: edit(r, "README.md", "[SPEC.md](SPEC.md)", "[SPEC.md](SPECS.md)"), "E-LINK"),
    ("A0 promoted before plan acceptance", lambda r: set_state(r, "AV-A0", "queued", "ready"), "E-READY"),
    ("history disagrees with table", lambda r: set_row(r, "AV-PLAN", "changes-requested"), "E-HIST"),
    ("convergence bypassed (C2a no longer needs B10)", lambda r: (edit(r, "TRACKER.md", "| implementation | AV-A5b, AV-B10 |", "| implementation | AV-A5b, AV-B9 |"),
                                                                   edit(r, "prompts/AV-C2a.md", "**Requires:** AV-A5b, AV-B10", "**Requires:** AV-A5b, AV-B9")), "E-CONVERGE"),
    ("requirement without traceability", lambda r: edit(r, "SPEC.md", "| R-PROD-4 |", "| R-PROD-X4 |"), "E-TRACE"),
    ("traceability names a case owned elsewhere", lambda r: edit(r, "SPEC.md", "| R-PROD-1 | AV-A2a, AV-B2, AV-B10, AV-C1 | AVC-L01,", "| R-PROD-1 | AV-A2a, AV-B2, AV-B10, AV-C1 | AVC-I01, AVC-L01,"), "E-TRACE"),
]


def planning_negatives():
    """(name, builder, expected code, require message containing)."""
    def fabricated_acceptance(r):
        st_resubmission(r)
        review(r, "AV-PLAN", "accepted")

    def missing_original_review(r):
        st_resubmission(r)
        os.remove(os.path.join(r, "reviews/AV-PLAN.md"))

    def repair_without_claim(r):
        st_changes_requested(r)
        set_state(r, "AV-PLAN", "changes-requested", "in-review")

    def erased_verdict(r):
        st_resubmission(r)
        edit(r, "reviews/AV-PLAN.md", "Verdict: changes-requested", "Verdict: none")

    def premature_a0(r):
        st_resubmission(r)
        set_state(r, "AV-A0", "queued", "ready")

    def self_accepted(r):
        st_resubmission(r)
        review(r, "AV-PLAN", "accepted", "Planning session P")
        set_state(r, "AV-PLAN", "in-review", "accepted")

    def unauthorized_approval(r):
        st_resubmission(r)
        edit(r, "DECISIONS.md", "| D-AV-03 | Case, prediction and binding formats | proposed |", "| D-AV-03 | Case, prediction and binding formats | approved |")

    def logged_approval_during_planning(r):
        st_resubmission(r)
        approve(r, "D-AV-03")

    def unrelated_promoted(r):
        st_repair_in_progress(r)
        set_row(r, "AV-B5", "ready")
        write(r, "TRACKER.md", read(r, "TRACKER.md") + "- 2026-12-21 AV-B5: queued → ready — sneak\n")
        set_state(r, "AV-PLAN", "in-progress", "in-review")

    def tracker_verdict_inconsistent(r):
        st_resubmission(r)
        review(r, "AV-PLAN", "changes-requested")
    return [
        ("fabricated planning acceptance", fabricated_acceptance, "E-REVIEW", "AV-PLAN"),
        ("missing original review", missing_original_review, "E-REVIEW", "AV-PLAN"),
        ("repair submission without repair claim", repair_without_claim, "E-HIST", "AV-PLAN"),
        ("repair erases the earlier verdict", erased_verdict, "E-REVIEW", "AV-PLAN"),
        ("premature AV-A0 promotion during repair", premature_a0, "E-READY", "AV-A0"),
        ("self-accepted planning package", self_accepted, "E-ACCEPT", "AV-PLAN"),
        ("unauthorized decision approval (no owner log)", unauthorized_approval, "E-DEC", "D-AV-03"),
        ("decision approved during planning", logged_approval_during_planning, "E-PLAN", "D-AV-03"),
        ("unrelated slice promoted during repair", unrelated_promoted, "E-READY", "AV-B5"),
        ("tracker verdicts inconsistent with review history", tracker_verdict_inconsistent, "E-REVIEW", "AV-PLAN"),
    ]


def lifecycle_scenarios():
    """(name, builder, expected code or None, slice the error must name, permitted prefixes, prohibited prefixes)."""
    def base_a1(r):
        st_a0_ready(r)
        run_slice(r, "AV-A0")
        accept_chain(r, ["AV-A1"])

    def s1(r):
        base_a1(r)
        reopen(r, "AV-A0")

    def s2a(r):
        base_a1(r)
        accept_chain(r, ["AV-A2a"])
        reopen(r, "AV-A0")

    def s2b(r):
        base_a1(r)
        accept_chain(r, ["AV-A2a", "AV-A2b"])
        reopen(r, "AV-A0")

    def s2b_after(r):
        s2b(r)
        repair_and_accept(r, "AV-A0")

    def s2b_mid(r):
        s2b_after(r)
        reaffirm(r, "AV-A1", ["AV-A0"])

    def s4(r):
        st_a0_ready(r)
        run_slice(r, "AV-A0")
        set_state(r, "AV-A1", "queued", "ready")
        reopen(r, "AV-A0")

    def s4_fixed(r):
        s4(r)
        set_state(r, "AV-A1", "ready", "queued", "demoted: AV-A0 reopened")

    def s5(r):
        st_a0_ready(r)
        run_slice(r, "AV-A0")
        set_state(r, "AV-A1", "queued", "ready")
        set_state(r, "AV-A1", "ready", "in-progress")
        reopen(r, "AV-A0")

    def s5_suspended(r):
        s5(r)
        set_state(r, "AV-A1", "in-progress", "suspended", "AV-A0 reopened; work preserved on branch")

    def s5_resume(r):
        s5_suspended(r)
        repair_and_accept(r, "AV-A0")

    def s6(r):
        st_a0_ready(r)
        run_slice(r, "AV-A0")
        set_state(r, "AV-A1", "queued", "ready")
        set_state(r, "AV-A1", "ready", "in-progress")
        artifact(r, "AV-A1")
        set_state(r, "AV-A1", "in-progress", "in-review")
        reopen(r, "AV-A0")

    def s6_accept_anyway(r):
        s6(r)
        review(r, "AV-A1", "accepted")
        set_state(r, "AV-A1", "in-review", "accepted")

    def s7(r):
        base_a1(r)
        accept_chain(r, ["AV-A3"])
        reopen(r, "AV-A1")

    def s8(r):
        st_a0_ready(r)
        run_slice(r, "AV-A0")
        accept_chain(r, ["AV-A3", "AV-A4", "AV-A5a", "AV-A5b"])
        reopen(r, "AV-A5a")

    def s9(r):
        s8(r)
        reopen(r, "AV-A4")

    def s9_one(r):
        s9(r)
        repair_and_accept(r, "AV-A5a")

    def s9_both(r):
        s9_one(r)
        repair_and_accept(r, "AV-A4")

    def s9_done(r):
        s9_both(r)
        reaffirm(r, "AV-A5b", ["AV-A4", "AV-A5a"])

    def s10(r):
        s1(r)
        set_state(r, "AV-A0", "reopened", "in-progress")

    def s11(r):
        s10(r)
        set_state(r, "AV-A0", "in-progress", "in-review")

    def s12(r):
        s1(r)
        repair_and_accept(r, "AV-A0")

    def s13(r):
        s12(r)
        reaffirm(r, "AV-A1", ["AV-A0"])

    def s14(r):
        s12(r)
        reopen(r, "AV-A1")

    def s15(r):
        s12(r)
        set_state(r, "AV-A2a", "queued", "ready")

    def s15b(r):
        s1(r)
        reaffirm(r, "AV-A1", ["AV-A0"])

    def s16(r):
        full_chain(r)
        reopen(r, "AV-C1")
        set_state(r, "AV-D2", "queued", "ready")

    def s16_dispatch(r):
        full_chain(r)
        reopen(r, "AV-B10")

    def s17(r):
        st_a0_ready(r)
        run_slice(r, "AV-A0")
        reopen(r, "AV-PLAN")

    def s17_after(r):
        s17(r)
        repair_and_accept(r, "AV-PLAN")

    def f3_original(r):
        s10(r)

    return [
        ("1 direct invalidation", s1, None, None, ["REPAIR AV-A0"], ["PROMOTE AV-A2a", "PROMOTE AV-A3", "RECHECK AV-A1"]),
        ("2 two-level transitive invalidation", s2a, None, None, ["REPAIR AV-A0"], ["PROMOTE AV-A2b", "PROMOTE AV-B1a", "RECHECK AV-A2a"]),
        ("2 three-level transitive invalidation", s2b, None, None, ["REPAIR AV-A0"], ["PROMOTE AV-B4a", "PROMOTE AV-B1a", "RECHECK AV-A2b"]),
        ("2 three-level: recheck resumes top-down", s2b_after, None, None, ["RECHECK AV-A1"], ["RECHECK AV-A2a", "RECHECK AV-A2b", "PROMOTE AV-B1a"]),
        ("2 three-level: next level after reaffirm", s2b_mid, None, None, ["RECHECK AV-A2a"], ["RECHECK AV-A2b", "PROMOTE AV-B1a"]),
        ("3 accepted descendant awaits recheck", s12, None, None, ["RECHECK AV-A1"], ["PROMOTE AV-A2a"]),
        ("4 ready descendant must be demoted", s4, "E-READY", "AV-A1", ["DEMOTE AV-A1", "REPAIR AV-A0"], ["EXECUTE AV-A1"]),
        ("4 ready descendant demoted", s4_fixed, None, None, ["REPAIR AV-A0"], ["EXECUTE AV-A1", "PROMOTE AV-A1"]),
        ("5 active descendant must be suspended", s5, "E-READY", "AV-A1", ["SUSPEND AV-A1"], ["RESUME AV-A1"]),
        ("5 active descendant suspended", s5_suspended, None, None, ["REPAIR AV-A0"], ["RESUME AV-A1"]),
        ("5 suspended descendant resumes after re-acceptance", s5_resume, None, None, ["RESUME AV-A1"], ["PROMOTE AV-A2a"]),
        ("6 descendant in review must be suspended", s6, "E-READY", "AV-A1", ["SUSPEND AV-A1"], ["REVIEW AV-A1"]),
        ("6 descendant in review cannot be accepted", s6_accept_anyway, "E-READY", "AV-A1", [], []),
        ("7 unaffected parallel lane stays eligible", s7, None, None, ["REPAIR AV-A1", "PROMOTE AV-A4", "PROMOTE AV-A5a"], ["PROMOTE AV-A2a"]),
        ("8 shared descendant with two prerequisites", s8, None, None, ["REPAIR AV-A5a", "PROMOTE AV-A1"], ["RECHECK AV-A5b", "PROMOTE AV-C2a"]),
        ("9 two reopened prerequisites", s9, None, None, ["REPAIR AV-A5a", "REPAIR AV-A4"], ["RECHECK AV-A5b"]),
        ("9 one of two repaired: still no recheck", s9_one, None, None, ["REPAIR AV-A4"], ["RECHECK AV-A5b"]),
        ("9 both repaired: recheck offered", s9_both, None, None, ["RECHECK AV-A5b"], []),
        ("9 reaffirmed for both", s9_done, None, None, [], ["RECHECK AV-A5b"]),
        ("10 repair claim of reopened prerequisite (F3 original)", s10, None, None, [], ["PROMOTE AV-A2a", "RECHECK AV-A1"]),
        ("11 repaired prerequisite awaiting re-review", s11, None, None, ["REVIEW AV-A0"], ["RECHECK AV-A1", "PROMOTE AV-A2a"]),
        ("12 repaired prerequisite accepted", s12, None, None, ["RECHECK AV-A1"], ["PROMOTE AV-A2a"]),
        ("13 explicit no-impact revalidation", s13, None, None, ["PROMOTE AV-A2a"], ["RECHECK AV-A1"]),
        ("14 descendant requiring its own repair", s14, None, None, ["REPAIR AV-A1"], ["PROMOTE AV-A2a"]),
        ("15 premature promotion during revalidation", s15, "E-READY", "AV-A2a", [], []),
        ("15 reaffirm before prerequisite re-accepted", s15b, "E-HIST", "AV-A1", [], []),
        ("16 premature human-trial promotion", s16, "E-READY", "AV-D2", [], []),
        ("16 human trial not offered while native integration reopened", s16_dispatch, None, None, ["REPAIR AV-B10"], ["PROMOTE AV-D2", "PROMOTE AV-C2a"]),
        ("17 reopened planning package", s17, None, None, ["REPAIR AV-PLAN"], ["PROMOTE AV-A1", "RECHECK AV-A0"]),
        ("17 re-accepted plan: recheck A0", s17_after, None, None, ["RECHECK AV-A0"], ["PROMOTE AV-A1"]),
    ]


def schedule_scenarios():
    def language_first(r):
        st_a0_ready(r)
        run_slice(r, "AV-A0")
        for d in ("D-AV-01", "D-AV-02"):
            approve(r, d)
        accept_chain(r, ["AV-A1", "AV-A2a", "AV-A2b", "AV-B1a", "AV-B1b", "AV-B1c", "AV-B2", "AV-B3", "AV-B4a", "AV-B4b"])

    def a_then_testing(r):
        language_first(r)
        for d in ("D-AV-03", "D-AV-08"):
            approve(r, d)
        accept_chain(r, ["AV-A3", "AV-A4", "AV-B5", "AV-B6", "AV-B7", "AV-B8", "AV-B9"])

    def a_converged(r):
        a_then_testing(r)
        approve(r, "D-AV-04")
        accept_chain(r, ["AV-B10", "AV-A5a", "AV-A5b"])

    def testing_first(r):
        st_a0_ready(r)
        run_slice(r, "AV-A0")
        for d in ("D-AV-03", "D-AV-08", "D-AV-04"):
            approve(r, d)
        accept_chain(r, ["AV-A3", "AV-A4", "AV-A5a", "AV-A5b", "AV-B5", "AV-B6", "AV-B7", "AV-B8", "AV-B9"])

    def b_then_language(r):
        testing_first(r)
        for d in ("D-AV-01", "D-AV-02"):
            approve(r, d)
        accept_chain(r, ["AV-A1", "AV-A2a", "AV-A2b", "AV-B1a", "AV-B1b", "AV-B1c", "AV-B2", "AV-B3", "AV-B4a", "AV-B4b"])

    def b_converged(r):
        b_then_language(r)
        accept_chain(r, ["AV-B10"])
    return [
        ("A: language lane first, testing pending", language_first, ["PROMOTE AV-A3"], ["PROMOTE AV-B10", "PROMOTE AV-C2a"]),
        ("A: then testing lane → native integration eligible", a_then_testing, ["PROMOTE AV-B10"], ["PROMOTE AV-C2a", "PROMOTE AV-D2"]),
        ("A: after native integration → UI eligible", a_converged, ["PROMOTE AV-C2a"], ["PROMOTE AV-D2"]),
        ("B: testing lane first (JSON input), language pending", testing_first, ["PROMOTE AV-A1"], ["PROMOTE AV-B10", "PROMOTE AV-C2a", "PROMOTE AV-D2"]),
        ("B: then language lane → native integration eligible", b_then_language, ["PROMOTE AV-B10"], ["PROMOTE AV-C2a"]),
        ("B: after native integration → UI eligible", b_converged, ["PROMOTE AV-C2a"], ["PROMOTE AV-D2"]),
    ]


def provisional_scenarios():
    def base(r):
        st_a0_ready(r)
        run_slice(r, "AV-A0")
        accept_chain(r, ["AV-A1", "AV-A2a"])
        set_state(r, "AV-B1a", "queued", "ready")
        set_state(r, "AV-B1a", "ready", "in-progress")

    def undeclared(r):
        base(r)
        artifact(r, "AV-B1a")
        set_state(r, "AV-B1a", "in-progress", "in-review")

    def declared(r):
        base(r)
        artifact(r, "AV-B1a", provisional=["D-AV-02"])
        set_state(r, "AV-B1a", "in-progress", "in-review")

    def accepted_provisional(r):
        declared(r)
        review(r, "AV-B1a", "accepted")
        set_state(r, "AV-B1a", "in-review", "accepted")

    def b1b_before_approval(r):
        declared(r)
        set_state(r, "AV-B1b", "queued", "ready")
    return [
        ("provisional B1a submitted without declaring D-AV-02", undeclared, "E-PROV", "AV-B1a", [], []),
        ("provisional B1a declared: reviewable", declared, None, None, ["REVIEW AV-B1a"], ["PROMOTE AV-B1b"]),
        ("provisional B1a accepted before D-AV-02 approval", accepted_provisional, "E-ACCEPT", "AV-B1a", [], []),
        ("B1b started while B1a only provisional", b1b_before_approval, "E-READY", "AV-B1b", [], []),
    ]


# ---- git scope tests in temporary repositories

def run_git(cwd, *args):
    r = subprocess.run(["git", "-C", cwd, "-c", "user.name=fixture", "-c", "user.email=fixture@example.invalid",
                        "-c", "commit.gpgsign=false"] + list(args), capture_output=True, text=True)
    if r.returncode != 0:
        raise AssertionError(f"fixture git {' '.join(args)} failed: {r.stderr.strip()}")
    return r.stdout.strip()


def make_repo(tmp, fixture_state=st_initial):
    repo = os.path.join(tmp, "repo")
    os.makedirs(repo)
    run_git(repo, "init", "-q", "-b", "main")
    os.makedirs(os.path.join(repo, "docs/superpowers/specs"))
    os.makedirs(os.path.join(repo, "libs/pathway-language"))
    write(repo, "docs/superpowers/specs/spec.md", "spec\n")
    write(repo, "libs/pathway-language/a.ts", "export {}\n")
    run_git(repo, "add", "-A")
    run_git(repo, "commit", "-q", "-m", "pre-baseline")
    pre = run_git(repo, "rev-parse", "HEAD")
    write(repo, "libs/pathway-language/b.ts", "export {}\n")
    run_git(repo, "add", "-A")
    run_git(repo, "commit", "-q", "-m", "baseline")
    base = run_git(repo, "rev-parse", "HEAD")
    run_git(repo, "update-ref", "refs/remotes/origin/main", base)
    pack = os.path.join(repo, "docs/superpowers/records/pathway-language/authoring-validation")
    make_initial_fixture(pack)
    text = read(pack, "README.md")
    text = re.sub(r"(\(branch base\) \| `)[0-9a-f]{40}(`)", lambda m: m.group(1) + base + m.group(2), text)
    write(pack, "README.md", text)
    fixture_state(pack)
    run_git(repo, "add", "-A")
    run_git(repo, "commit", "-q", "-m", "pack")
    return repo, pack, base, pre


def scope_tests():
    def t(name, setup, mode, expect, contains=None, base=None, upstream="origin/main", runner=None, cwd=None):
        return (name, setup, mode, expect, contains, base, upstream, runner, cwd)

    def untracked(repo, pack):
        os.makedirs(os.path.join(repo, "out dir"))
        write(repo, "out dir/a b.txt", "x\n")

    def tracked_mod(repo, pack):
        write(repo, "libs/pathway-language/a.ts", "export const x = 1\n")

    def staged(repo, pack):
        write(repo, "staged.txt", "x\n")
        run_git(repo, "add", "staged.txt")

    def deleted(repo, pack):
        run_git(repo, "rm", "-q", "docs/superpowers/specs/spec.md")

    def renamed(repo, pack):
        run_git(repo, "mv", "docs/superpowers/records/pathway-language/authoring-validation/CASES.md", "CASES-moved.md")

    def pack_edit(repo, pack):
        write(pack, "SPEC.md", read(pack, "SPEC.md") + "\nplanning-only edit\n")

    def protected_edit(repo, pack):
        write(repo, "docs/superpowers/specs/spec.md", "changed\n")

    def stale_upstream(repo, pack):
        pre = run_git(repo, "rev-parse", "HEAD~2")
        run_git(repo, "update-ref", "refs/remotes/origin/main", pre)

    def missing_baseline(repo, pack):
        text = re.sub(r"(\(branch base\) \| `)[0-9a-f]{40}(`)", lambda m: m.group(1) + "0" * 40 + m.group(2), read(pack, "README.md"))
        write(pack, "README.md", text)

    def nothing(repo, pack):
        pass

    def fail_on(word, code=128):
        def runner(args, cwd):
            if word in args:
                return subprocess.CompletedProcess(args, code, b"", b"fatal: simulated failure")
            return default_runner(args, cwd)
        return runner

    def no_git(args, cwd):
        raise FileNotFoundError("git")

    def garbage(args, cwd):
        if args[:1] == ["diff"]:
            return subprocess.CompletedProcess(args, 0, b"Q\0weird\0", b"")
        return default_runner(args, cwd)
    return [
        t("clean repository", nothing, "planning", None),
        t("planning-only change", pack_edit, "planning", None),
        t("out-of-scope tracked modification", tracked_mod, "planning", "E-PLAN", "libs/pathway-language/a.ts"),
        t("out-of-scope untracked file with spaces", untracked, "planning", "E-PLAN", "out dir/a b.txt"),
        t("out-of-scope staged file", staged, "planning", "E-PLAN", "staged.txt"),
        t("out-of-scope deletion", deleted, "planning", "E-PLAN", "docs/superpowers/specs/spec.md"),
        t("rename across the pack boundary", renamed, "planning", "E-PLAN", "CASES-moved.md"),
        t("protected path changed (full mode)", protected_edit, "full", "E-PROTECT", "docs/superpowers/specs/spec.md"),
        t("full mode clean", nothing, "full", None),
        t("invalid explicit revision (full)", nothing, "full", "E-GIT", "nonexistent", base="nonexistent"),
        t("explicit base differing from recorded baseline (planning)", nothing, "planning", "E-GIT", "recorded planning baseline", base="HEAD"),
        t("git executable missing", nothing, "planning", "E-GIT", "cannot start git", runner=no_git),
        t("git diff fails", nothing, "planning", "E-GIT", "git diff", runner=fail_on("diff")),
        t("git ls-files fails", nothing, "planning", "E-GIT", "git ls-files", runner=fail_on("ls-files")),
        t("uninterpretable diff output", nothing, "planning", "E-GIT", "unexpected git diff output", runner=garbage),
        t("stale origin/main (full, inferred base)", stale_upstream, "full", "E-GIT", "stale"),
        t("repository without the recorded baseline", missing_baseline, "planning", "E-GIT", "0000000000"),
        t("missing upstream ref (full, inferred base)", nothing, "full", "E-GIT", "origin/nope", upstream="origin/nope"),
        t("invocation from an unexpected working directory", untracked, "planning", "E-PLAN", "out dir/a b.txt", cwd="/"),
    ]


# ---- runner

def self_test():
    global RUNNER
    results = {"PASS": 0, "FAIL": 0}

    def report(ok, label):
        results["PASS" if ok else "FAIL"] += 1
        print(("PASS" if ok else "FAIL") + "  " + label)

    def fresh(builder):
        d = tempfile.mkdtemp(prefix="av-pack-")
        root = os.path.join(d, "pack")
        make_initial_fixture(root)
        builder(root)
        return d, root

    def codes_naming(errs, code, name):
        return [m for c, m in errs if c == code and (name is None or name in m)]

    # 1. representative states: valid, planning-mode applicability, and per-state faults
    for name, builder, planning_ok in STATES_UNDER_TEST:
        d, root = fresh(builder)
        try:
            errs = validate(root, HERE)
            report(not errs, f"state '{name}': structurally valid" + ("" if not errs else f" (got {[m for _, m in errs][:2]})"))
            perrs = validate(root, HERE, planning=True)
            ok = (not perrs) if planning_ok else any(c == "E-PLAN" for c, _ in perrs)
            report(ok, f"state '{name}': --planning {'accepts' if planning_ok else 'rejects (E-PLAN)'}" + ("" if ok else f" (got {perrs[:2]})"))
        finally:
            shutil.rmtree(d)
        for fname, mutate, code in PER_STATE_FAULTS:
            d, root = fresh(builder)
            try:
                mutate(root)
                got = {c for c, _ in validate(root, HERE)}
                report(code in got, f"state '{name}': fault '{fname}' → {code}" + ("" if code in got else f" (got {sorted(got)})"))
            finally:
                shutil.rmtree(d)
    # 2. structural faults on the initial fixture
    for name, mutate, code in FAULTS:
        d, root = fresh(st_initial)
        try:
            mutate(root)
            got = {c for c, _ in validate(root, HERE)}
            report(code in got, f"fault: {name} → {code}" + ("" if code in got else f" (got {sorted(got) or 'none'})"))
        except AssertionError as e:
            report(False, f"fault: {name}: {e}")
        finally:
            shutil.rmtree(d)
    # 3. planning-specific negatives
    for name, builder, code, who in planning_negatives():
        d, root = fresh(builder)
        try:
            errs = validate(root, HERE, planning=True)
            hits = codes_naming(errs, code, who)
            report(bool(hits), f"planning: {name} → {code}" + ("" if hits else f" (got {errs[:3]})"))
        finally:
            shutil.rmtree(d)
    # 4. lifecycle (reopening/revalidation) and provisional scenarios: validation and dispatcher
    for group, scenarios in (("lifecycle", lifecycle_scenarios()), ("provisional", provisional_scenarios())):
        for name, builder, code, who, permitted, prohibited in scenarios:
            d, root = fresh(builder)
            try:
                errs = validate(root, HERE)
                ok = bool(codes_naming(errs, code, who)) if code else not errs
                acts = next_actions(root)
                missing = [x for x in permitted if not any(a.startswith(x) for a in acts)]
                offered = [x for x in prohibited if any(a.startswith(x) for a in acts)]
                ok = ok and not missing and not offered
                detail = "" if ok else f" (errors {[m for _, m in errs][:2]}; next {acts}; missing {missing}; offered {offered})"
                report(ok, f"{group}: {name} → {code or 'valid'}" + detail)
            except (AssertionError, StopIteration) as e:
                report(False, f"{group}: {name}: setup error {e!r}")
            finally:
                shutil.rmtree(d)
    # 5. both lane schedules
    for name, builder, permitted, prohibited in schedule_scenarios():
        d, root = fresh(builder)
        try:
            errs = validate(root, HERE)
            acts = next_actions(root)
            missing = [x for x in permitted if not any(a.startswith(x) for a in acts)]
            offered = [x for x in prohibited if any(a.startswith(x) for a in acts)]
            ok = not errs and not missing and not offered
            report(ok, f"schedule {name}" + ("" if ok else f" (errors {[m for _, m in errs][:2]}; missing {missing}; offered {offered})"))
        finally:
            shutil.rmtree(d)
    # 6. git scope (temporary repositories, controlled command substitution)
    for name, setup, mode, expect, contains, base, upstream, runner, cwd in scope_tests():
        d = tempfile.mkdtemp(prefix="av-repo-")
        old_cwd = os.getcwd()
        try:
            repo, pack, _, _ = make_repo(d)
            setup(repo, pack)
            if cwd:
                os.chdir(cwd)
            RUNNER = runner or default_runner
            errs, _ = scope_check(pack, mode, base=base, upstream=upstream)
            if expect:
                hits = [m for c, m in errs if c == expect and (contains is None or contains in m)]
                ok = bool(hits)
            else:
                ok = not errs
            report(ok, f"scope: {name} → {expect or 'pass'}" + ("" if ok else f" (got {errs[:3]})"))
        except AssertionError as e:
            report(False, f"scope: {name}: fixture error {e}")
        finally:
            RUNNER = default_runner
            os.chdir(old_cwd)
            shutil.rmtree(d)
    # 7. planning repair may not rewrite the review; full mode keeps reviews append-only
    d = tempfile.mkdtemp(prefix="av-repo-")
    try:
        repo, pack, _, _ = make_repo(d, st_changes_requested)
        claim = run_git(repo, "rev-parse", "HEAD")
        set_state(pack, "AV-PLAN", "changes-requested", "in-progress", f"repair claimed at {claim}")
        set_state(pack, "AV-PLAN", "in-progress", "in-review", "repair submitted")
        errs, _ = scope_check(pack, "planning")
        report(not errs and not validate(pack, HERE, planning=True), "scope: planning resubmission with untouched review → pass" + ("" if not errs else f" (got {errs})"))
        edit(pack, "reviews/AV-PLAN.md", "Reviewer: Independent reviewer R", "Reviewer: someone else")
        errs, _ = scope_check(pack, "planning")
        report(any(c == "E-REVIEW" for c, _ in errs), "scope: planning repair edits the original review → E-REVIEW")
        errs, _ = scope_check(pack, "full", base=claim)
        report(any(c == "E-REVIEW" and "append-only" in m for c, m in errs), "scope: rewritten review is not append-only (full) → E-REVIEW")
    except AssertionError as e:
        report(False, f"scope: review preservation fixture error {e}")
    finally:
        shutil.rmtree(d)
    print(f"self-test {'PASSED' if results['FAIL'] == 0 else 'FAILED'}: {results['PASS']} passed, {results['FAIL']} failed")
    return results["FAIL"] == 0


# ================================================================ CLI

def main(argv):
    args = argv[1:]
    known = {"--planning", "--self-test", "--next", "--offline", "--base", "--upstream"}
    flags = [a for a in args if a.startswith("--")]
    if any(a not in known for a in flags):
        print(__doc__)
        return 2

    def value(flag):
        if flag not in args:
            return None
        i = args.index(flag)
        if i + 1 >= len(args) or args[i + 1].startswith("--"):
            raise ValueError(f"{flag} requires a value")
        return args[i + 1]
    try:
        base, upstream = value("--base"), value("--upstream") or "origin/main"
    except ValueError as e:
        print(f"usage error: {e}")
        return 2
    if "--self-test" in args:
        return 0 if self_test() else 1
    if "--next" in args:
        for a in next_actions(HERE):
            print(a)
        return 0
    planning, offline = "--planning" in args, "--offline" in args
    if planning and offline:
        print("usage error: --planning requires the scope comparison; it cannot run --offline")
        return 2
    errs = validate(HERE, HERE, planning=planning)
    if offline:
        print("STRUCTURAL ONLY (--offline): scope NOT verified; this result does not satisfy any scope gate")
    else:
        serrs, info = scope_check(HERE, "planning" if planning else "full", base=base, upstream=upstream)
        for line in info:
            print(line)
        errs += serrs
    if planning:
        k = planning_round(HERE)
        print("planning mode: " + ("initial submission" if k == 0 else f"resubmission after {k} review round(s)"))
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
