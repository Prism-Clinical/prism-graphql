#!/usr/bin/env python3
"""K1a identifier capacity amendment (D-K1b-4): boundary, negative and twin controls.

Usage:
  id-controls.py --expect BASELINE_CHECKER > expectations.json
  id-controls.py CHECKER id-expectations.json [--quiet]

Every control is a disposable synthetic document built from the checker's own
self-test fixtures (`_demo3_doc`, k1-records/3; `_demo_doc`, k1-records/2) and run
through the checker's command line in a subprocess, under the same Python flags as
this script (so `python3 -O id-controls.py ...` runs every checker under -O).

Expectations are produced from the ACCEPTED (baseline) checker, never from the
repaired one:
- basis "twin": the same scenario with old-width IDs (R0nn, G0n) is run through the
  baseline, and its diagnostics are mapped twin ID -> widened ID. Widening must not
  change any diagnostic except through that mapping.
- basis "format": a malformed spelling; expected exactly the existing format
  diagnostic(s) for that position (messages unchanged).
- basis "unchanged": a non-string value; expected exactly the baseline output.
Check mode compares exit status, RESULT line, absence of a traceback and the exact
multiset of (code, path, message) lines.
"""
import importlib.util
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

D3, D2 = "doc3.json", "doc.json"
P3, P2 = D3 + ".requirements", D2 + ".requirements"
LONG = "1" + "0" * 5000          # 5001 digits: beyond Python's default 4300-digit int() limit
LONG1 = "1" + "0" * 4999 + "1"   # LONG + 1, same width
MID = "1" + "0" * 59             # 60 digits


def load(checker):
    spec = importlib.util.spec_from_file_location("k1_checker_under_test", checker)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def remap(doc, m):
    """Replace every string value equal to a key of m (whole value only)."""
    def walk(v):
        if isinstance(v, dict):
            return {k: walk(x) for k, x in v.items()}
        if isinstance(v, list):
            return [walk(x) for x in v]
        return m.get(v, v) if isinstance(v, str) else v
    return walk(doc)


def rel(d, i, typ, tgt):
    d["requirements"][i]["relations"].append({"type": typ, "target": tgt})


def pat(d, i, p):
    d["requirements"][i]["patterns"] = sorted(set(d["requirements"][i]["patterns"]) | {p})


def set_rec(i, v):          # record id at position i (3: last record NEU-R027 is i=26)
    return lambda d: d["requirements"][i].__setitem__("id", v)


def set_decl(i, v):         # group declaration id only
    return lambda d: d["groups"][i].__setitem__("id", v)


R = lambda s: f"NEU-R{s}"
G = lambda s: f"NEU-G{s}"
FMT_R = lambda i=26: [["E-ID", f"{P3}[{i}].id", "expected NEU-Rnnn"]]
FMT_G = lambda v: [["E-GROUP", f"{D3}.groups[2].id", "expected NEU-Gnn"],
                   ["E-GROUP", f"{P3}[25].group", f"group {v!r} is not declared (or its declaration is invalid)"],
                   ["E-GROUP", f"{P3}[26].group", f"group {v!r} is not declared (or its declaration is invalid)"]]

BAD_R = ["0", "00", "000", "1", "01", "28", "0001", "0010", "0100", "0999", "01000", "-1000", "+1000", "-028",
         "\u0660\u0662\u0668", "0\u06628", "\u0661\u0660\u0660\u0660", "\uff11\uff10\uff10\uff10", "1\u0660\u0660\u0660", "10\u096600",
         "1000 ", "10 00", "\t1000", "1000\n", "", "1000.0", "1e3", "1E3", "1000a", "1000-", "0x3E8",
         "0" + "1" * 5000, LONG + "x"]
BAD_G = ["0", "00", "1", "001", "010", "099", "0100", "-100", "+100", "\u0661\u0660", "1\u0665", "\u0661\u0660\u0660",
         "\uff11\uff10\uff10", "1\u0660\u0660", "100 ", "1 00", "\t100", "100\n", "", "100.0", "1e2",
         "100a", "100-", "0" + "1" * 5000, LONG + "x"]


def controls():
    """(id, category, doc '3'|'2', mutate(widened), twin mutate or None, basis, explicit expectation or None)."""
    C = []
    add = lambda *a: C.append(a)
    # --- record identifier acceptance (last record, i=26, renamed; twin = unchanged fixture) ---
    add("RA00", "record accept", "3", lambda d: None, None, "twin", [])   # fixture holds R001, R009, R010 ... R027
    for s in ["099", "100", "999", "1000", "1001", "9999", "10000", "100000", MID, LONG]:
        add(f"RA-{s[:12]}{'…' if len(s) > 12 else ''}({len(s)}d)", "record accept", "3", set_rec(26, R(s)),
            lambda d: None, "twin", None)
    # --- record identifier rejection (format) ---
    for k, s in enumerate(BAD_R):
        add(f"RR{k:02d} {s[:12]!r}{'…' if len(s) > 12 else ''}", "record reject", "3", set_rec(26, R(s)),
            None, "format", FMT_R())
    for k, v in enumerate(["GBS-R1000", "NE-R1000", "NEUX-R1000", "neu-R1000", "NEU1-R1000", "NEU-G1000",
                           "NEU-C1000", "NEU-r1000", "NEUR1000", "NEU--R1000", "NEU-R-1000", "-R1000", "NEU-R"]):
        add(f"RP{k:02d} {v!r}", "record prefix/kind", "3", set_rec(26, v), None, "format", FMT_R())
    for k, v in enumerate([None, True, 1000, ["NEU-R1000"], {"id": "NEU-R1000"}]):
        add(f"RT{k:02d} {type(v).__name__}", "record non-string", "3", set_rec(26, v), None, "unchanged", None)
    # --- group identifier acceptance (NEU-G03 renamed everywhere; twin = unchanged) ---
    add("GA00", "group accept", "3", lambda d: None, None, "twin", [])     # fixture holds G01, G02, G03
    for s in ["09", "10", "99", "100", "101", "999", "1000", "10000", MID, LONG]:
        add(f"GA-{s[:12]}{'…' if len(s) > 12 else ''}({len(s)}d)", "group accept", "3",
            (lambda s: lambda d: d.update(remap(d, {G("03"): G(s)})))(s), lambda d: None, "twin", None)
    # --- group identifier rejection (format; renamed everywhere) ---
    for k, s in enumerate(BAD_G):
        add(f"GR{k:02d} {s[:12]!r}{'…' if len(s) > 12 else ''}", "group reject", "3",
            (lambda s: lambda d: d.update(remap(d, {G("03"): G(s)})))(s), None, "format", FMT_G(G(s)))
    for k, v in enumerate(["GBS-G100", "NEUX-G100", "neu-G100", "NEU-R100", "NEU-g100", "NEUG100", "NEU-G"]):
        add(f"GP{k:02d} {v!r}", "group prefix/kind", "3",
            (lambda v: lambda d: d.update(remap(d, {G("03"): v})))(v), None, "format", FMT_G(v))
    for k, v in enumerate([None, True, 100, ["NEU-G100"], {"id": "NEU-G100"}]):
        add(f"GT{k:02d} {type(v).__name__} declaration", "group non-string", "3", set_decl(2, v), None,
            "unchanged", None)

    # --- twin scenarios (widened vs old width, same structure) ---
    def tw(name, cat, wmap, tmap, extra=lambda d, I: None):
        mk = lambda m: (lambda d: (d.update(remap(d, m)), extra(d, lambda x: m.get(x, x)))[0] and None)
        add(name, cat, "3", mk(wmap), mk(tmap), "twin", None)
    r24, r25, r26 = R("025"), R("026"), R("027")    # positions 24, 25, 26
    g1, g2, g3 = G("01"), G("02"), G("03")
    tw("X01 duplicate widened record id", "identity", {r25: R("1000"), r26: R("1000")}, {r25: r26, r26: r26})
    tw("X02 duplicate widened group id", "identity", {g3: G("100")}, {},
       lambda d, I: d["groups"].append({"id": I(g3), "shared": []}))
    tw("X03 order R998 < R999 < R1000", "ordering", {r24: R("998"), r25: R("999"), r26: R("1000")}, {})
    tw("X04 order R9999 < R10000", "ordering", {r25: R("9999"), r26: R("10000")}, {})
    tw("X05 lexical order hides wrong numeric order (R1000 then R999)", "ordering",
       {r25: R("1000"), r26: R("999")}, {r25: r26, r26: r25})
    tw("X06 lexical order would reject correct numeric order (R999 then R1000)", "ordering",
       {r25: R("999"), r26: R("1000")}, {})
    tw("X07 long ids in order (5001 digits)", "ordering", {r25: R(LONG), r26: R(LONG1)}, {})
    tw("X08 long ids out of order (5001 digits)", "ordering", {r25: R(LONG1), r26: R(LONG)}, {r25: r26, r26: r25})
    tw("X09 width beats lexical (R99999 then R100000)", "ordering", {r25: R("99999"), r26: R("100000")}, {})
    tw("X10 non-contiguous widened ids", "ordering",
       {R(f"{n:03d}"): R(str(1000 * n + (7 if n % 2 else 0))) for n in range(1, 28)},
       {R(f"{n:03d}"): R(f"{n:03d}") for n in range(1, 28)})
    tw("X11 group order G99 < G100 < G101", "group", {g1: G("99"), g2: G("100"), g3: G("101")}, {})
    tw("X12 groups G999, G1000 and unordered declarations", "group", {g1: G("1000"), g2: G("999"), g3: G("100")},
       {})
    tw("X13 refines across R999/R1000", "relation", {r25: R("999"), r26: R("1000")}, {},
       lambda d, I: rel(d, 26, "refines", I(r25)))
    tw("X14 alternative-to across R999/R1000 (participation patterns)", "relation",
       {r25: R("999"), r26: R("1000")}, {},
       lambda d, I: (rel(d, 26, "alternative-to", I(r25)), pat(d, 25, "alternative-recommendations"),
                     pat(d, 26, "alternative-recommendations")))
    tw("X15 depends-on across R999/R1000 (dependent-decisions)", "relation", {r25: R("999"), r26: R("1000")}, {},
       lambda d, I: (rel(d, 26, "depends-on", I(r25)), pat(d, 26, "dependent-decisions")))
    tw("X16 alternative-to without the participation pattern (widened)", "relation",
       {r25: R("999"), r26: R("1000")}, {}, lambda d, I: rel(d, 26, "alternative-to", I(r25)))
    tw("X17 unknown widened relation target", "relation", {r26: R("1000")}, {},
       lambda d, I: rel(d, 26, "refines", I(R("028")) if I(r26) == r26 else R("1001")))
    tw("X18 alias target NEU-R0999 is not NEU-R999 (no normalization)", "relation",
       {r25: R("999"), r26: R("1000")}, {},
       lambda d, I: rel(d, 26, "refines", R("0999") if I(r26) != r26 else R("0026")))
    tw("X19 groups across G99/G100", "group", {g2: G("99"), g3: G("100")}, {})
    tw("X20 member names an undeclared widened group", "group", {g3: G("100")}, {},
       lambda d, I: d["requirements"][26].__setitem__("group", G("101") if I(g3) != g3 else G("04")))
    tw("X21 member moved across G99/G100", "group", {g2: G("99"), g3: G("100")}, {},
       lambda d, I: d["requirements"][26].__setitem__("group", I(g2)))
    tw("X22 member names alias NEU-G0100 of declared NEU-G100", "group", {g3: G("100")}, {},
       lambda d, I: d["requirements"][26].__setitem__("group", G("0100") if I(g3) != g3 else G("003")))
    tw("X23 restates across R999/R1000 (same citation, same group)", "relation",
       {r25: R("999"), r26: R("1000")}, {},
       lambda d, I: (rel(d, 26, "restates", I(r25))))
    tw("X24 whole fixture widened (R1000+n, G100+m)", "equivalence",
       {**{R(f"{n:03d}"): R(str(999 + n)) for n in range(1, 28)}, g1: G("100"), g2: G("101"), g3: G("102")}, {})
    tw("X25 whole fixture widened with an injected relation error", "equivalence",
       {**{R(f"{n:03d}"): R(str(999 + n)) for n in range(1, 28)}, g1: G("100"), g2: G("101"), g3: G("102")}, {},
       lambda d, I: rel(d, 26, "alternative-to", I(R("026"))))

    # --- k1-records/2: one grammar for both formats ---
    def tw2(name, wmap, tmap, extra=lambda d, I: None, basis="twin", expect=None):
        mk = lambda m: (lambda d: (d.update(remap(d, m)), extra(d, lambda x: m.get(x, x)))[0] and None)
        C.append((name, "k1-records/2", "2", mk(wmap), mk(tmap) if basis == "twin" else None, basis, expect))
    tw2("L01 r2: last record DEMO-R016 -> DEMO-R1000", {"DEMO-R016": "DEMO-R1000"}, {})
    tw2("L02 r2: group DEMO-G03 -> DEMO-G100", {"DEMO-G03": "DEMO-G100"}, {})
    tw2("L03 r2: relation targets across R999/R1000 (R001 -> R999, rest +998)",
        {f"DEMO-R{n:03d}": f"DEMO-R{998 + n}" for n in range(1, 17)}, {})
    tw2("L04 r2: DEMO-R000 is not an identifier", {"DEMO-R016": "DEMO-R000"}, {}, basis="format",
        expect=[["E-ID", f"{P2}[15].id", "expected DEMO-Rnnn"]])
    tw2("L05 r2: non-ASCII digits are not an identifier", {"DEMO-R016": "DEMO-R\u0660\u0661\u0667"}, {},
        basis="format", expect=[["E-ID", f"{P2}[15].id", "expected DEMO-Rnnn"]])
    return C


def run_checker(checker, root, doc, name):
    path = Path(root) / name
    path.write_text(json.dumps(doc, ensure_ascii=False), encoding="utf-8")
    flags = ["-I"] + (["-O"] * sys.flags.optimize)
    p = subprocess.run([sys.executable, *flags, str(checker), "--corpus", str(root),
                        "--classification", str(Path(root) / "class.json"), str(path)],
                       capture_output=True, text=True, encoding="utf-8")
    lines = sorted([m.group(1), m.group(2), m.group(3)] for m in
                   (re.match(r"^(E-[A-Z-]+) (.+?): (.*)$", ln) for ln in p.stdout.splitlines()) if m)
    return p, lines


def build(mod, root, which, mutate):
    sha = mod._demo_corpus(Path(root))
    d = mod._demo3_doc(sha) if which == "3" else mod._demo_doc(sha)
    mutate(d)
    return d


def mapping_of(widened, twin):
    """twin string -> widened string for every record/group id that differs (by position)."""
    m = {}
    for a, b in ((twin, widened),):
        for x, y in zip(a["requirements"], b["requirements"]):
            if isinstance(x.get("id"), str) and x["id"] != y.get("id"):
                m[x["id"]] = y["id"]
        for x, y in zip(a["groups"], b["groups"]):
            if isinstance(x.get("id"), str) and x["id"] != y.get("id"):
                m[x["id"]] = y["id"]
        for x, y in zip(a["requirements"], b["requirements"]):
            for f in ("group",):
                if isinstance(x.get(f), str) and x.get(f) != y.get(f):
                    m[x[f]] = y[f]
            for rx, ry in zip(x.get("relations", []), y.get("relations", [])):
                if rx["target"] != ry["target"]:
                    m[rx["target"]] = ry["target"]
    return m


def apply_map(s, m):
    # quoted and unquoted forms; longest keys first so NEU-R0027 is not hit by NEU-R002 ...
    for k in sorted(m, key=len, reverse=True):
        s = re.sub(rf"(?<![A-Za-z0-9-]){re.escape(k)}(?![0-9])", lambda _: m[k], s)
    return s


def expect(baseline):
    mod = load(baseline)
    out = []
    with tempfile.TemporaryDirectory() as root:
        for cid, cat, which, mut, twin, basis, explicit in controls():
            name = D3 if which == "3" else D2
            p_before, before = run_checker(baseline, root, build(mod, root, which, mut), name)
            if explicit is not None:
                exp = sorted(explicit)
            elif basis == "twin":
                wd = build(mod, root, which, mut)
                td = build(mod, root, which, twin or (lambda d: None))
                p_t, tl = run_checker(baseline, root, td, name)
                if "Traceback" in p_t.stderr:
                    raise SystemExit(f"{cid}: twin crashed on the baseline")
                m = mapping_of(wd, td)
                exp = sorted([c, apply_map(pth, m), apply_map(msg, m)] for c, pth, msg in tl)
            else:  # unchanged
                exp = before
            out.append({"id": cid, "category": cat, "format": f"k1-records/{which}", "basis": basis,
                        "expected": exp, "baseline_exit": p_before.returncode,
                        "baseline_traceback": "Traceback" in p_before.stderr,
                        "baseline": before, "changed": before != exp or "Traceback" in p_before.stderr})
    return out


def check(checker, md, quiet=False):
    exp = {e["id"]: e for e in json.loads(Path(md).read_text(encoding="utf-8"))}
    mod = load(checker)
    fails, n = [], 0
    with tempfile.TemporaryDirectory() as root:
        ids = [c[0] for c in controls()]
        if sorted(ids) != sorted(exp):
            fails.append(f"control set differs from expectations: {sorted(set(ids) ^ set(exp))}")
        for cid, cat, which, mut, *_ in controls():
            if cid not in exp:
                continue
            n += 1
            p, got = run_checker(checker, root, build(mod, root, which, mut), D3 if which == "3" else D2)
            want = exp[cid]["expected"]
            ok = ("Traceback" not in p.stderr and p.returncode == (1 if want else 0)
                  and ("RESULT: fail" if want else "RESULT: pass") in p.stdout and got == want)
            if not ok:
                fails.append(cid)
            if not quiet or not ok:
                print(("PASS" if ok else "FAIL"), f"{cid} [{cat}]",
                      "" if ok else f"exit {p.returncode}; got {got}; want {want}"
                      + (" TRACEBACK" if "Traceback" in p.stderr else ""))
    print(f"id-controls: {n - len([f for f in fails if f in exp])}/{n} controls as expected"
          + (f"; {fails[0]}" if fails and fails[0] not in exp else ""))
    return 1 if fails else 0


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) == 2 and a[0] == "--expect":
        json.dump([{k: x[k] for k in ("id", "category", "format", "basis", "expected", "changed")}
                   for x in expect(a[1])], sys.stdout, ensure_ascii=True, indent=None)
        print()
        sys.exit(0)
    if len(a) in (2, 3) and (len(a) == 2 or a[2] == "--quiet"):
        sys.exit(check(a[0], a[1], len(a) == 3))
    print(__doc__, file=sys.stderr)
    sys.exit(2)
