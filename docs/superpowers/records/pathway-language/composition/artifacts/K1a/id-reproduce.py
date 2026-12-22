"""K1a identifier capacity amendment: reproduction of the fixed-width limit (disposable copies only).

Usage: id-reproduce.py CHECKER RECORDS.json
Renames the last record, the last group and a relation-target tail of an accepted
records file (every reference remapped) and prints each checker verdict.
"""
import json, subprocess, sys, tempfile, os
CK, REC = sys.argv[1], sys.argv[2]      # checker path, accepted records file
CORPUS = sys.argv[3] if len(sys.argv) > 3 else None
doc0 = json.load(open(REC, encoding="utf-8"))

def remap(doc, m):
    def walk(v):
        if isinstance(v, dict): return {k: walk(x) for k, x in v.items()}
        if isinstance(v, list): return [walk(x) for x in v]
        return m.get(v, v) if isinstance(v, str) else v
    return walk(doc)

def run(doc, label):
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as f:
        json.dump(doc, f, ensure_ascii=False, indent=1)
    cmd = [sys.executable, "-I", CK] + (["--corpus", CORPUS] if CORPUS else []) + [f.name]
    p = subprocess.run(cmd, capture_output=True, text=True); os.unlink(f.name)
    errs = [l for l in p.stdout.splitlines() if l[:2] == "E-"]
    print(f"{label:58} exit {p.returncode}  {len(errs)} error(s)")
    for e in errs[:8]: print("    ", e[:150])

P = doc0["idPrefix"]; recs = doc0["requirements"]; ids = [r["id"] for r in recs]
last = ids[-1]; groups = [g["id"] for g in doc0["groups"]]
targets = {rel["target"] for r in recs for rel in r.get("relations", [])}
tgt = next(i for i in reversed(ids) if i in targets)   # latest record that is a relation target
g = groups[-1]
run(doc0, "baseline (accepted file)")
run(remap(doc0, {last: f"{P}-R999"}), f"1. last record {last} -> R999")
run(remap(doc0, {last: f"{P}-R1000"}), f"2. last record {last} -> R1000")
run(remap(doc0, {g: f"{P}-G99"}), f"3. last group {g} -> G99 (every member reference)")
run(remap(doc0, {g: f"{P}-G100"}), f"4. last group {g} -> G100 (every member reference)")
# 5: tail renumbering so a relation target sits at R1000 and its referrer stays consistent
tail = ids[ids.index(tgt):]
m5 = {x: f"{P}-R{1000 + k}" for k, x in enumerate(tail)}
run(remap(doc0, m5), f"5. {tgt}.. tail -> R1000.. (relation targets remapped)")
