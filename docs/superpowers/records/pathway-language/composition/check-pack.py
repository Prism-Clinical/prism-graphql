#!/usr/bin/env python3
"""Planning consistency checks for the Composition work pack (stdlib only).

usage: check-pack.py [--planning] [--self-test]
  (no flag)    structural checks; valid in every workstream state
  --planning   additionally assert the planning-stage state (PLAN in-review or in-progress, every slice queued);
               planning-only: it fails by design once K0 is promoted
  --self-test  negative controls (each mutation of a disposable copy must be caught), gate-timing scenarios
               S1-S10 (SPEC 4.1), and a post-promotion fixture that the structural checks must still accept
"""
import os, re, shutil, sys, tempfile

PACK = os.path.dirname(os.path.abspath(__file__))
STATES = {"queued", "ready", "in-progress", "in-review", "changes-requested",
          "awaiting-decision", "awaiting-human-review", "accepted", "skipped"}
GATE_TYPES = {"start", "acceptance", "partial", "post-acceptance", "classified when raised"}
CONDITIONAL_SLICES = {"K5", "K6", "K7"}
LINK = re.compile(r"(?<!!)\[[^\]]*\]\(([^)\s]+)\)")


def slug(h):
    h = re.sub(r"[`*_]", "", h.strip().lower())
    h = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", h)
    return re.sub(r"[^\w\- ]", "", h).replace(" ", "-")


def anchors(path):
    out, seen, fence = set(), {}, False
    for line in open(path, encoding="utf-8"):
        if line.startswith("```"):
            fence = not fence
        if fence:
            continue
        m = re.match(r"#{1,6}\s+(.*)", line)
        if m:
            s = slug(m.group(1))
            n = seen.get(s, 0)
            out.add(s if n == 0 else f"{s}-{n}")
            seen[s] = n + 1
    return out


def md_files(root):
    for d, _, fs in os.walk(root):
        for f in sorted(fs):
            if f.endswith(".md"):
                yield os.path.join(d, f)


def table(path, first):
    """Rows of markdown tables whose first cell matches regex `first`."""
    rows = []
    for line in open(path, encoding="utf-8"):
        if line.startswith("|"):
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            if re.match(first, cells[0]):
                rows.append(cells)
    return rows


def expand(spec, known):
    """'K1a–K9', 'K6, K7', '—' -> list of slice IDs (ranges follow tracker order)."""
    out = []
    for part in re.split(r",\s*", spec):
        part = re.sub(r"\(.*?\)", "", part).strip()
        if part in ("", "—", "-", "none"):
            continue
        m = re.match(r"^(\S+)\s*[–-]\s*(\S+)$", part)
        if m and m.group(1) in known and m.group(2) in known:
            a, b = known.index(m.group(1)), known.index(m.group(2))
            out += known[a:b + 1]
        else:
            out.append(part)
    return out


def case_ids(spec):
    out = []
    for part in re.split(r",\s*", spec):
        m = re.match(r"^K-(\d{3})(?:[–-]K-(\d{3}))?$", part.strip().rstrip("."))
        if m:
            a = int(m.group(1)); b = int(m.group(2) or a)
            out += [f"K-{i:03d}" for i in range(a, b + 1)]
    return out


def field(text, name):
    m = re.search(r"\*\*%s:\*\*\s*(.*?)\.(?:\s\*\*|\s*$)" % re.escape(name), text, flags=re.M)
    return m.group(1).strip() if m else None


def load(root):
    """Parse tracker, gates and prompts into a model shared by the checks and the gate scenarios."""
    rows = [r for r in table(os.path.join(root, "TRACKER.md"), r"^(PLAN|K\d[a-c]?)$") if len(r) == 5]
    ids = [r[0] for r in rows]
    model = {"ids": ids, "req": {r[0]: expand(r[2], ids) for r in rows},
             "state": {r[0]: r[3] for r in rows}, "gates": {}, "prompts": {}}
    for r in table(os.path.join(root, "DECISIONS.md"), r"^OG-"):
        model["gates"][r[0]] = {"raised_by": r[1], "type": r[2] if len(r) > 2 else "", "row": r}
    pdir = os.path.join(root, "prompts")
    for f in sorted(os.listdir(pdir)):
        if f.endswith(".md"):
            t = open(os.path.join(pdir, f), encoding="utf-8").read()
            model["prompts"][f[:-3]] = {
                "text": t, "requires": field(t, "Requires"), "conditional": field(t, "Conditional"),
                "start": re.findall(r"OG-[A-Z0-9]+", field(t, "Start gates") or ""),
                "raises": re.findall(r"OG-[A-Z0-9]+", field(t, "Raises") or ""),
                "start_raw": field(t, "Start gates"), "raises_raw": field(t, "Raises"),
                "cases": set(case_ids(field(t, "Cases (primary)") or ""))}
    return model


def check(root, planning=False):
    errs = []
    E = errs.append

    # 1. links and anchors
    for f in md_files(root):
        rel_dir = os.path.relpath(os.path.dirname(f), root)
        text = re.sub(r"```.*?```", "", open(f, encoding="utf-8").read(), flags=re.S)
        for target in LINK.findall(text):
            if re.match(r"^[a-z]+:", target):
                continue
            path, _, frag = target.partition("#")
            if path:
                real = os.path.normpath(os.path.join(PACK, rel_dir, path))
                actual = (os.path.join(root, os.path.relpath(real, PACK))
                          if real == PACK or real.startswith(PACK + os.sep) else real)
            else:
                actual = f
            rel = os.path.relpath(f, root)
            if not os.path.exists(actual):
                E(f"{rel}: broken link {target}")
            elif frag and actual.endswith(".md") and frag not in anchors(actual):
                E(f"{rel}: missing anchor {target}")

    m = load(root)
    ids, req, state, gates, prompts = m["ids"], m["req"], m["state"], m["gates"], m["prompts"]

    # 2. tracker
    if len(set(ids)) != len(ids):
        E("TRACKER: duplicate slice IDs")
    for i, s in state.items():
        if s not in STATES:
            E(f"TRACKER: {i} has unknown state '{s}'")
        if s == "skipped" and i not in CONDITIONAL_SLICES:
            E(f"TRACKER: {i} is skipped but only K5/K6/K7 may be skipped")
    for i, deps in req.items():
        for d in deps:
            if d not in ids:
                E(f"TRACKER: {i} requires unknown slice {d}")
    done, stack = set(), set()

    def visit(n):
        if n in stack:
            E(f"TRACKER: dependency cycle through {n}"); return
        if n in done or n not in req:
            return
        stack.add(n)
        for d in req[n]:
            visit(d)
        stack.discard(n); done.add(n)
    for n in ids:
        visit(n)
    active = [i for i in ids if state.get(i) == "in-progress" and i != "PLAN"]
    if len(active) > 1:
        E(f"TRACKER: more than one slice in-progress: {active}")
    if planning:
        if state.get("PLAN") not in ("in-review", "in-progress"):
            E("planning: PLAN must be in-review (or in-progress during its repair)")
        for i in ids:
            if i != "PLAN" and state[i] != "queued":
                E(f"planning: {i} must be queued, is {state[i]}")

    # 3. gates
    for g, d in gates.items():
        r = d["row"]
        if len(r) != 6:
            E(f"DECISIONS: gate {g} has {len(r)} columns, expected 6"); continue
        if d["type"] not in GATE_TYPES:
            E(f"DECISIONS: gate {g} has unknown type '{d['type']}'")
        if not re.search(r"\b(K\d[a-c]?)\b|any slice", d["raised_by"]):
            E(f"DECISIONS: gate {g} has no raising slice")
        if not r[3] or not r[4]:
            E(f"DECISIONS: gate {g} lacks a decision or blocked item")
        for s in re.findall(r"\b(K\d[a-c]?)\b", d["raised_by"]):
            if s in prompts and g not in prompts[s]["raises"]:
                E(f"DECISIONS: gate {g} raised by {s} but prompts/{s} does not list it under Raises")

    # 4. prompts vs tracker
    slices = [i for i in ids if i != "PLAN"]
    for i in sorted(set(slices) ^ set(prompts)):
        E(f"prompts: {i} has a prompt or tracker row but not both")
    for i in sorted(set(prompts) & set(slices)):
        p = prompts[i]
        if p["requires"] is None:
            E(f"prompts/{i}: no **Requires:** line")
        elif sorted(expand(p["requires"], ids)) != sorted(req[i]):
            E(f"prompts/{i}: Requires {p['requires']!r} != tracker {req[i]}")
        if p["conditional"] not in ("yes", "no"):
            E(f"prompts/{i}: no **Conditional:** line")
        elif (p["conditional"] == "yes") != (i in CONDITIONAL_SLICES):
            E(f"prompts/{i}: Conditional flag disagrees with the conditional-slice set {sorted(CONDITIONAL_SLICES)}")
        if p["conditional"] == "yes":
            for h in ("## Execution criteria", "## Partial execution", "## Skip criteria"):
                if h not in p["text"]:
                    E(f"prompts/{i}: conditional slice lacks '{h}'")
        if p["start_raw"] is None or p["raises_raw"] is None:
            E(f"prompts/{i}: needs **Start gates:** and **Raises:** lines")
        for g in p["start"] + p["raises"]:
            if g not in gates:
                E(f"prompts/{i}: unknown owner gate {g}")
        for g in p["raises"]:
            if g in gates and i not in re.findall(r"\b(K\d[a-c]?)\b", gates[g]["raised_by"]):
                E(f"prompts/{i}: raises {g} but DECISIONS says it is raised by {gates[g]['raised_by']}")
        for g in p["start"]:
            if g in gates and gates[g]["type"] != "start":
                E(f"prompts/{i}: start gate {g} is typed '{gates[g]['type']}', not 'start'")
            if g in p["raises"]:
                E(f"prompts/{i}: {g} is both raised by the slice and required to start it (deadlock)")
        if "**Cases (primary):**" not in p["text"]:
            E(f"prompts/{i}: no **Cases (primary):** line")

    # 5. cases
    seen = set()
    for r in table(os.path.join(root, "CASES.md"), r"^K-\d{3}$"):
        cid = r[0]
        if len(r) != 10:
            E(f"CASES: {cid} has {len(r)} columns, expected 10"); continue
        if cid in seen:
            E(f"CASES: duplicate {cid}")
        seen.add(cid)
        primary, support, cls, dest = r[3], r[4], r[8], r[9]
        if primary not in slices:
            E(f"CASES: {cid} primary owner '{primary}' is not a slice")
        elif cid not in prompts.get(primary, {}).get("cases", set()):
            E(f"CASES: {cid} not listed in prompts/{primary} Cases (primary)")
        for s in expand(support, slices):
            if s not in slices:
                E(f"CASES: {cid} supporting '{s}' is not a slice")
        if not re.match(r"^(mandatory|conditional|deferred)\b", cls):
            E(f"CASES: {cid} class '{cls}' invalid")
        if cls.startswith("mandatory") and cls != "mandatory":
            E(f"CASES: {cid} mandatory with a condition; use a coverage gap (SPEC 9.1) or 'conditional'")
        if cls.startswith("conditional") and "(" not in cls:
            E(f"CASES: {cid} conditional without stated condition")
        if cls.startswith("deferred") and dest in ("", "—"):
            E(f"CASES: {cid} deferred without destination")
        if re.search(r"not[ -]applicable", r[1] + r[6]):
            E(f"CASES: {cid} uses 'not applicable'; a mandatory case is exercised or a coverage gap")
    for p, d in prompts.items():
        for cid in d["cases"] - seen:
            E(f"prompts/{p}: lists unknown case {cid}")
    return errs


# ---------- gate-timing model (SPEC 4.1) ----------

def can_promote(m, s, state, decided):
    """queued -> ready: planning accepted, prerequisites accepted/skipped, start gates decided."""
    if state.get(s) != "queued" or state.get("PLAN") != "accepted":
        return False
    if any(state.get(d) not in ("accepted", "skipped") for d in m["req"][s] if d != "PLAN"):
        return False
    return all(g in decided for g in m["prompts"][s]["start"])


def can_accept(m, s, raised, decided):
    """in-review -> accepted: every raised acceptance gate of the slice decided (partial/post-acceptance never block)."""
    return all(g in decided for g in m["prompts"][s]["raises"]
               if g in raised and m["gates"][g]["type"] == "acceptance")


def blocked_work(m, raised, decided):
    """Dependent work blocked by pending partial gates."""
    return sorted(g for g in raised if g not in decided and m["gates"][g]["type"] == "partial")


def scenarios(m):
    q = {i: "queued" for i in m["ids"]}
    acc = lambda *xs: {**q, "PLAN": "accepted", **{x: "accepted" for x in xs}}
    chain = ["K0", "K1a", "K1b", "K1c", "K2", "K3", "K4", "K5"]
    out = []
    t = lambda name, ok: out.append((name, bool(ok)))
    t("S1 PLAN accepted, OG-K0 never raised: K0 promotable", can_promote(m, "K0", acc(), set()))
    t("S1b PLAN still in review: K0 not promotable", not can_promote(m, "K0", q, set()))
    t("S2 K0 raised OG-K0: K0 acceptance waits; decided: acceptable",
      not can_accept(m, "K0", {"OG-K0"}, set()) and can_accept(m, "K0", {"OG-K0"}, {"OG-K0"}))
    t("S3 K1c accepted, no selection yet: K2 promotable (OG-K2 not needed to start)",
      can_promote(m, "K2", acc(*chain[:4]), set()))
    s4 = {**acc(*chain[:4]), "K2": "in-review"}
    t("S4 K2 prepared, OG-K2 pending: K2 not acceptable, K3 not promotable",
      not can_accept(m, "K2", {"OG-K2"}, set()) and not can_promote(m, "K3", s4, set()))
    t("S5 OG-K2 approved: K2 acceptable; once accepted K3 promotable",
      can_accept(m, "K2", {"OG-K2"}, {"OG-K2"}) and can_promote(m, "K3", acc(*chain[:5]), {"OG-K2"}))
    t("S6 OG-K2S raised and refused/pending: K2 still acceptable; only companion work blocked",
      can_accept(m, "K2", {"OG-K2", "OG-K2S"}, {"OG-K2"}) and blocked_work(m, {"OG-K2S"}, set()) == ["OG-K2S"])
    t("S7 OG-K3 pending: K3 acceptable and K4 promotable; companions blocked",
      can_accept(m, "K3", {"OG-K3"}, set()) and can_promote(m, "K4", acc(*chain[:6]), set())
      and blocked_work(m, {"OG-K3"}, set()) == ["OG-K3"])
    s8 = {**acc(*chain), "K6": "accepted", "K7": "skipped"}
    t("S8 K6 accepted and K7 skipped: K8 promotable", can_promote(m, "K8", s8, set()))
    s8b = {**acc(*chain[:-1]), "K5": "skipped"}
    t("S8b K5 skipped: K6 and K7 promotable (to request their skips)",
      can_promote(m, "K6", s8b, set()) and can_promote(m, "K7", s8b, set()))
    t("S9 K9 raised OG-K9 (pending): K9 acceptable", can_accept(m, "K9", {"OG-K9"}, set()))
    t("S10 no slice has a start gate it raises itself (no self-deadlock)",
      all(not (set(p["start"]) & set(p["raises"])) for p in m["prompts"].values()))
    return out


MUTATIONS = [
    ("broken link", "README.md", "(SPEC.md)", "(SPECX.md)"),
    ("broken anchor", "EXECUTE.md", "#9-repair-mode", "#9-repair-modes"),
    ("requires mismatch", "prompts/K3.md", "**Requires:** K2.", "**Requires:** K1c."),
    ("cycle", "TRACKER.md", "| K0 | [Close R9 decisions and establish the baseline](prompts/K0.md) | PLAN |",
     "| K0 | [Close R9 decisions and establish the baseline](prompts/K0.md) | PLAN, K9 |"),
    ("unknown state", "TRACKER.md", "(prompts/K5.md) | K4 | queued |", "(prompts/K5.md) | K4 | done |"),
    ("primary owner not a slice", "CASES.md", "| K-050 | All required conditions satisfied | assignment §6 K5 | K5 |",
     "| K-050 | All required conditions satisfied | assignment §6 K5 | K55 |"),
    ("case not in prompt", "prompts/K5.md", "**Cases (primary):** K-050–K-066.", "**Cases (primary):** K-051–K-066."),
    ("deferred without destination", "CASES.md", "| deferred | I7 |", "| deferred | — |"),
    ("conditional without skip criteria", "prompts/K7.md", "## Skip criteria", "## Skipping"),
    ("conditional without partial execution", "prompts/K6.md", "## Partial execution", "## Partially"),
    ("unknown gate", "prompts/K2.md", "OG-K2S (partial, conditional)", "OG-K2X (partial, conditional)"),
    ("missing prompt", "prompts/K8.md", None, None),
    ("gate typed start and required by its raiser (F1 deadlock)", "prompts/K2.md",
     "**Start gates:** none. **Raises:** OG-K2 (acceptance)", "**Start gates:** OG-K2. **Raises:** OG-K2 (acceptance)"),
    ("unknown gate type", "DECISIONS.md", "| OG-K9 | K9 (mandatory) | post-acceptance |", "| OG-K9 | K9 (mandatory) | later |"),
    ("raised gate missing from prompt", "prompts/K9.md", "**Raises:** OG-K9 (post-acceptance).", "**Raises:** none."),
    ("mandatory case with a condition (F3)", "CASES.md", "| K-081 |", None),
    ("not-applicable wording (F3)", "CASES.md", "| K-056 | New encounter within the same episode",
     "| K-056 | New encounter within the same episode, or not applicable"),
    ("non-conditional slice skipped", "TRACKER.md", "(prompts/K4.md) | K3 | queued |", "(prompts/K4.md) | K3 | skipped |"),
]


def mutate(dst, name, rel, old, new):
    p = os.path.join(dst, rel)
    if old is None:
        os.remove(p); return True
    t = open(p, encoding="utf-8").read()
    if old not in t:
        return False
    if new is None:  # mandatory-with-condition: rewrite the class cell of that row
        line = next(l for l in t.splitlines() if l.startswith(old))
        t = t.replace(line, line.replace("| mandatory |", "| mandatory (if two queries) |"))
    else:
        t = t.replace(old, new, 1)
    open(p, "w", encoding="utf-8").write(t)
    return True


def self_test():
    ok = True
    base = check(PACK)
    if base:
        print("FAIL: structural checks report errors on the pack:", base[:3]); return False
    for name, rel, old, new in MUTATIONS:
        tmp = tempfile.mkdtemp()
        try:
            dst = os.path.join(tmp, "pack")
            shutil.copytree(PACK, dst)
            if not mutate(dst, name, rel, old, new):
                print(f"FAIL: {name}: mutation anchor not found"); ok = False; continue
            errs = check(dst)
            print(("PASS" if errs else "FAIL") + f": mutation {name} -> {errs[:1]}")
            ok &= bool(errs)
        finally:
            shutil.rmtree(tmp)
    for name, res in scenarios(load(PACK)):
        print(("PASS" if res else "FAIL") + f": scenario {name}")
        ok &= res
    # post-promotion fixture: structural checks keep working; --planning is planning-only by design
    tmp = tempfile.mkdtemp()
    try:
        dst = os.path.join(tmp, "pack")
        shutil.copytree(PACK, dst)
        p = os.path.join(dst, "TRACKER.md")
        t = open(p, encoding="utf-8").read()
        t = re.sub(r"^\| PLAN \|(.*?)\| (in-review|in-progress|changes-requested) \|", r"| PLAN |\1| accepted |", t, flags=re.M)
        t = t.replace("(prompts/K0.md) | PLAN | queued |", "(prompts/K0.md) | PLAN | ready |")
        open(p, "w", encoding="utf-8").write(t)
        plain, plan = check(dst), check(dst, planning=True)
        res = not plain and bool(plan)
        print(("PASS" if res else "FAIL") + f": post-promotion fixture (PLAN accepted, K0 ready): structural {len(plain)} errors, --planning {len(plan)} (expected >0)")
        ok &= res
    finally:
        shutil.rmtree(tmp)
    print("self-test:", "all controls passed" if ok else "FAILED")
    return ok


if __name__ == "__main__":
    if "--self-test" in sys.argv:
        sys.exit(0 if self_test() else 1)
    errs = check(PACK, planning="--planning" in sys.argv)
    for e in errs:
        print("ERROR:", e)
    print(f"check-pack: {len(errs)} error(s)")
    sys.exit(1 if errs else 0)
