#!/usr/bin/env python3
"""K1a identifier capacity amendment: compatibility of every existing records file.

Usage: id-compat.py BASE_COMPOSITION NEW_COMPOSITION

Each argument is a composition directory (e.g. a `git archive` of the accepted base,
and the working tree). For each records file:
  1. bytes: SHA-256 identical in base and new trees;
  2. inventory, computed from the JSON alone (no checker): record, distinct, condition,
     group, ambiguity, omission, relation and pattern counts plus digests of the ID
     list, relation inventory and group memberships;
  3. validation: base and new checkers give byte-identical stdout and the same exit;
  4. equivalence: a disposable copy with every record ID R(n) -> R(n+1000) and group ID
     G(m) -> G(m+100) applied to every reference gives, under the new checker, exactly
     the original output; under the base checker the same copy fails (the old limit).
Exit 0 only if every comparison holds.
"""
import hashlib
import json
import re
import subprocess
import sys
import tempfile
from collections import Counter
from pathlib import Path


def dig(v):
    return hashlib.sha256(json.dumps(v, sort_keys=True, ensure_ascii=True).encode()).hexdigest()[:16]


def inventory(d):
    recs = d["requirements"]
    pats, dep, rels = Counter(), Counter(), Counter()
    for r in recs:
        pats.update(r["patterns"])
        dep.update(r.get("readingDependentPatterns", []))
        rels.update(x["type"] for x in r["relations"])
    ambs = [a for r in recs for a in r.get("ambiguities", [])]
    return {
        "schema": d["schema"], "records": len(recs),
        "distinct": sum(1 for r in recs if not any(x["type"] == "restates" for x in r["relations"])),
        "conditions": sum(len(r["conditions"]) for r in recs), "groups": len(d["groups"]),
        "ambiguities": len(ambs),
        "structural": sum(1 for a in ambs if any(k in x for x in a["readings"]
                                                 for k in ("logic", "absent", "unconditional"))),
        "absent": sum(1 for r in recs if any(x.get("absent") is True for a in r.get("ambiguities", [])
                                             for x in a["readings"])),
        "omissions": sum(1 for r in recs if any(x["type"] == "about" for x in r["relations"])),
        "relations": dict(sorted(rels.items())), "patterns": sum(pats.values()),
        "reading-dependent": sum(dep.values()),
        "first/last id": [recs[0]["id"], recs[-1]["id"]],
        "ids": dig([r["id"] for r in recs]), "group ids": dig([g["id"] for g in d["groups"]]),
        "relation inventory": dig(sorted([r["id"], x["type"], x["target"]] for r in recs for x in r["relations"])),
        "memberships": dig(sorted([r["id"], r["group"]] for r in recs if "group" in r)),
    }


def widen(d):
    pre = d["idPrefix"]
    m = {}
    for r in d["requirements"]:
        n = re.fullmatch(rf"{pre}-R([0-9]{{3}})", r["id"])
        m[r["id"]] = f"{pre}-R{int(n.group(1)) + 1000}"
    for g in d["groups"]:
        n = re.fullmatch(rf"{pre}-G([0-9]{{2}})", g["id"])
        m[g["id"]] = f"{pre}-G{int(n.group(1)) + 100}"

    def walk(v):
        if isinstance(v, dict):
            return {k: walk(x) for k, x in v.items()}
        if isinstance(v, list):
            return [walk(x) for x in v]
        return m.get(v, v) if isinstance(v, str) else v
    return walk(d), m


def run(checker, path):
    flags = ["-I"] + (["-O"] * sys.flags.optimize)
    p = subprocess.run([sys.executable, *flags, str(checker), str(path)], capture_output=True, text=True)
    # the summary line prints the path given; compare trees by file name
    return p.returncode, p.stdout.replace(str(path), Path(path).name), "Traceback" in p.stderr


def main(base, new):
    base, new = Path(base), Path(new)
    bck, nck = base / "artifacts/K1/check-records.py", new / "artifacts/K1/check-records.py"
    files = sorted((new / "artifacts/K1/records").glob("*.json"))
    bad = 0
    for f in files:
        bf = base / "artifacts/K1/records" / f.name
        nb, bb = f.read_bytes(), bf.read_bytes()
        d = json.loads(nb)
        sha_ok = nb == bb
        be, bo, bt = run(bck, bf)
        ne, no, nt = run(nck, f)
        same = (be, bo) == (ne, no) and not bt and not nt
        wd, m = widen(d)
        with tempfile.TemporaryDirectory() as t:
            wp = Path(t) / f.name
            wp.write_text(json.dumps(wd, ensure_ascii=False, indent=1), encoding="utf-8")
            we, wo, wt = run(nck, wp)
            xe, xo, xt = run(bck, wp)
        # output mentions IDs only inside diagnostics; map them for the comparison
        mapped = no
        for k in sorted(m, key=len, reverse=True):
            mapped = re.sub(rf"{re.escape(k)}(?![0-9])", m[k], mapped)
        equiv = (we, wo) == (ne, mapped) and not wt
        old_fails = xe == 1 and not xt and "E-ID" in xo
        ok = sha_ok and same and equiv and old_fails
        bad += not ok
        res = [ln for ln in no.splitlines() if ln.startswith(("RESULT", "E-"))]
        print(("PASS" if ok else "FAIL"), f.name)
        print(f"  bytes identical: {sha_ok} (sha256 {hashlib.sha256(nb).hexdigest()})")
        print(f"  inventory: {json.dumps(inventory(d), ensure_ascii=False)}")
        print(f"  base vs new checker: exit {be}/{ne}, stdout identical: {bo == no}; {' | '.join(res)}")
        print(f"  widened copy ({len(m)} ids mapped): new checker output identical after mapping: {equiv}; "
              f"base checker on the copy: exit {xe}, "
              f"{len(re.findall(r'^E-ID ', xo, re.M))} E-ID, {len(re.findall(r'^E-GROUP ', xo, re.M))} E-GROUP")
    print(f"id-compat: {len(files) - bad}/{len(files)} files compatible")
    return 1 if bad else 0


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print(__doc__, file=sys.stderr)
        sys.exit(2)
    sys.exit(main(sys.argv[1], sys.argv[2]))
