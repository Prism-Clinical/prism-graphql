#!/usr/bin/env python3
"""K1a method repair: compatibility of the four existing record sets.

  python3 -I compat.py BASE_CHECKER [CHECKER]

BASE_CHECKER is the r2 checker at the repair base, for example
`git show 33036ef:<pack>/artifacts/K1/check-records.py > /tmp/base.py`.
For each record file, as committed (never modified), the script reports:

1. the base and revised checker outputs, which must be byte-identical
   (r2 documents keep r2 rules);
2. the revised checker on a temporary copy whose only change is `schema` set
   to k1-records/3 (the /3 dry run);
3. semantic migration candidates: a negated exclusion in a record whose own
   excerpt states a necessity qualifier ("only", "reserve") before a negation
   ("no", "not", "without"). Such a condition may be an r3 negated
   prerequisite. The search is lexical, and a reviewer decides.

Standard library only.
"""
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
BASE = Path(sys.argv[1]).resolve()
CHECKER = Path(sys.argv[2]).resolve() if len(sys.argv) > 2 else HERE.parent / "K1" / "check-records.py"
RECORDS = sorted((HERE.parent / "K1" / "records").glob("*.json"))
NECESSITY_NEG = re.compile(r"\b(only|reserve[sd]?)\b[^.;]{0,40}?\b(no|not|without)\b", re.I)

CORPUS = HERE.parents[2] / "corpus"
CLASSIFICATION = HERE.parent / "K1" / "corpus-classification.json"


def run(checker, path):
    o = subprocess.run([sys.executable, "-I", str(checker), "--corpus", str(CORPUS), "--classification",
                        str(CLASSIFICATION), str(path)], capture_output=True, text=True)
    return o.returncode, o.stdout


def negated_ids(expr):
    return set(re.findall(r"\bnot\s+(c\d+)\b", expr or ""))


def main():
    ok = True
    print(f"base checker: {BASE}\nrevised checker: {CHECKER}\n")
    for f in RECORDS:
        doc = json.loads(f.read_text("utf-8"))
        b_code, b_out = run(BASE, f)
        r_code, r_out = run(CHECKER, f)
        same = (b_code, b_out) == (r_code, r_out)
        ok &= same and r_code == 0
        print(f"## {f.name} (schema {doc['schema']}, {len(doc['requirements'])} records)")
        print(f"- base r2 checker: exit {b_code}; revised checker: exit {r_code}; output byte-identical: {same}")
        for line in r_out.splitlines():
            print("    " + line.replace(str(f), f.name))
        with tempfile.TemporaryDirectory() as tmp:
            d3 = dict(doc, schema="k1-records/3")
            p = Path(tmp) / f.name
            p.write_text(json.dumps(d3, ensure_ascii=False))
            c3, o3 = run(CHECKER, p)
        errs = [l for l in o3.splitlines() if l.startswith("E-")]
        print(f"- /3 dry run (schema field only): exit {c3}; {len(errs)} problem(s)")
        for l in errs:
            print("    " + l.replace(str(p), f.name))
        cands = []
        for r in doc["requirements"]:
            if not NECESSITY_NEG.search(r["source"]["excerpt"]):
                continue
            lgs = [r.get("logic")] + [x.get("logic") for a in r.get("ambiguities", []) for x in a["readings"]]
            neg = set().union(*(negated_ids(x) for x in lgs))
            for c in r["conditions"]:
                if c["id"] in neg and c["role"] == "exclusion":
                    cands.append(f"{r['id']} {c['id']} ({c['text']!r} cites {c['source']['excerpt']!r}; "
                                 f"modality {r['modality']})")
        print(f"- semantic migration candidates (lexical): {len(cands)}")
        for c in cands:
            print("    " + c)
        print()
    print("RESULT:", "pass" if ok else "fail")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
