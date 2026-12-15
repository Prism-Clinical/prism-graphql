#!/usr/bin/env python3
"""Planning consistency checks for the Composition work pack (stdlib only).

usage: check-pack.py [--planning] [--self-test]
  --planning   also assert the planning-stage state (PLAN in-review, every slice queued)
  --self-test  run negative controls: each mutation of a disposable copy must be caught
"""
import os, re, shutil, sys, tempfile

PACK = os.path.dirname(os.path.abspath(__file__))
STATES = {"queued", "ready", "in-progress", "in-review", "changes-requested",
          "awaiting-decision", "awaiting-human-review", "accepted", "skipped"}
LINK = re.compile(r"(?<!!)\[[^\]]*\]\(([^)\s]+)\)")
SLICE = re.compile(r"^(PLAN|K\d[a-c]?)$")


def slug(h):
    h = re.sub(r"[`*_]", "", h.strip().lower())
    h = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", h)
    return re.sub(r"[^\w\- ]", "", h).replace(" ", "-")


def anchors(path):
    out, seen = set(), {}
    fence = False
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
        if part in ("", "—", "-"):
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


def check(root, planning=False):
    errs = []
    E = errs.append

    # 1. links and anchors
    for f in md_files(root):
        rel_dir = os.path.relpath(os.path.dirname(f), root)
        text = open(f, encoding="utf-8").read()
        text = re.sub(r"```.*?```", "", text, flags=re.S)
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

    # 2. tracker
    trk = os.path.join(root, "TRACKER.md")
    rows = [r for r in table(trk, r"^(PLAN|K\d[a-c]?)$") if len(r) == 5]
    ids = [r[0] for r in rows]
    if len(set(ids)) != len(ids):
        E("TRACKER: duplicate slice IDs")
    req = {r[0]: expand(r[2], ids) for r in rows}
    state = {r[0]: r[3] for r in rows}
    for i, s in state.items():
        if s not in STATES:
            E(f"TRACKER: {i} has unknown state '{s}'")
    for i, deps in req.items():
        for d in deps:
            if d not in ids:
                E(f"TRACKER: {i} requires unknown slice {d}")
    # acyclic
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
    if planning:
        if state.get("PLAN") != "in-review":
            E("planning: PLAN must be in-review")
        for i in ids:
            if i != "PLAN" and state[i] != "queued":
                E(f"planning: {i} must be queued, is {state[i]}")

    # 3. prompts vs tracker
    pdir = os.path.join(root, "prompts")
    prompts = {f[:-3] for f in os.listdir(pdir) if f.endswith(".md")}
    slices = [i for i in ids if i != "PLAN"]
    for i in sorted(set(slices) ^ prompts):
        E(f"prompts: {i} has a prompt or tracker row but not both")
    gates_doc = open(os.path.join(root, "DECISIONS.md"), encoding="utf-8").read()
    gate_rows = table(os.path.join(root, "DECISIONS.md"), r"^OG-")
    gates = {r[0] for r in gate_rows}
    for r in gate_rows:
        if not re.search(r"\b(K\d[a-c]?)\b|any slice", r[1]):
            E(f"DECISIONS: gate {r[0]} has no raising slice")
        if len(r) < 5 or not r[2].strip() or not r[3].strip():
            E(f"DECISIONS: gate {r[0]} lacks a decision or blocked item")
    prompt_cases = {}
    for i in sorted(prompts & set(slices)):
        t = open(os.path.join(pdir, i + ".md"), encoding="utf-8").read()
        m = re.search(r"\*\*Requires:\*\*\s*([^.]*)\.", t)
        if not m:
            E(f"prompts/{i}: no **Requires:** line"); continue
        if sorted(expand(m.group(1), ids)) != sorted(req[i]):
            E(f"prompts/{i}: Requires {m.group(1)!r} != tracker {req[i]}")
        cond = re.search(r"\*\*Conditional:\*\*\s*(yes|no)", t)
        if not cond:
            E(f"prompts/{i}: no **Conditional:** line")
        elif cond.group(1) == "yes":
            for h in ("## Execution criteria", "## Skip criteria"):
                if h not in t:
                    E(f"prompts/{i}: conditional slice lacks '{h}'")
        g = re.search(r"\*\*Owner gate:\*\*\s*([^\n]*?)\.\s\*\*", t)
        for name in re.findall(r"OG-[A-Z0-9]+", g.group(1) if g else ""):
            if name not in gates:
                E(f"prompts/{i}: unknown owner gate {name}")
        c = re.search(r"\*\*Cases \(primary\):\*\*\s*([^\n]*)", t)
        prompt_cases[i] = set(case_ids(c.group(1))) if c else set()
        if not c:
            E(f"prompts/{i}: no **Cases (primary):** line")

    # 4. cases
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
        elif cid not in prompt_cases.get(primary, set()):
            E(f"CASES: {cid} not listed in prompts/{primary} Cases (primary)")
        for s in expand(support, slices):
            if s not in slices:
                E(f"CASES: {cid} supporting '{s}' is not a slice")
        if not re.match(r"^(mandatory|conditional|deferred)\b", cls):
            E(f"CASES: {cid} class '{cls}' invalid")
        if cls.startswith("conditional") and "(" not in cls:
            E(f"CASES: {cid} conditional without stated condition")
        if cls.startswith("deferred") and dest in ("", "—"):
            E(f"CASES: {cid} deferred without destination")
    for p, cs in prompt_cases.items():
        for cid in cs - seen:
            E(f"prompts/{p}: lists unknown case {cid}")
    return errs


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
    ("unknown gate", "prompts/K2.md", "OG-K2S (conditional)", "OG-K2X (conditional)"),
    ("missing prompt", "prompts/K8.md", None, None),
]


def self_test():
    ok = True
    if check(PACK, planning=True):
        print("FAIL: baseline pack has errors"); return False
    for name, rel, old, new in MUTATIONS:
        tmp = tempfile.mkdtemp()
        try:
            dst = os.path.join(tmp, "pack")
            shutil.copytree(PACK, dst)
            p = os.path.join(dst, rel)
            if old is None:
                os.remove(p)
            else:
                t = open(p, encoding="utf-8").read()
                if old not in t:
                    print(f"FAIL: {name}: mutation anchor not found"); ok = False; continue
                else:
                    t = t.replace(old, new, 1)
                open(p, "w", encoding="utf-8").write(t)
            errs = check(dst, planning=True)
            print(("PASS" if errs else "FAIL") + f": {name} -> {errs[:1]}")
            ok &= bool(errs)
        finally:
            shutil.rmtree(tmp)
    return ok


if __name__ == "__main__":
    if "--self-test" in sys.argv:
        sys.exit(0 if self_test() else 1)
    errs = check(PACK, planning="--planning" in sys.argv)
    for e in errs:
        print("ERROR:", e)
    print(f"check-pack: {len(errs)} error(s)")
    sys.exit(1 if errs else 0)
