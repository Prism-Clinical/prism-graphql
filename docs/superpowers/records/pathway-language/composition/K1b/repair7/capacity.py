"""PLAN repair 7, X9: record-, group- and ledger-ID capacity for K1b.7a-7e (analytical; changes nothing).
Measured: the parts ledger, every committed version of the HDP records file (git history), the accepted records files.
Simulated: the repair cost model below. Projected: K1b.7c-7e record counts at three densities.
usage (repository root): python3 -I capacity.py"""
import glob, json, math, os, re, subprocess

K = "docs/superpowers/records/pathway-language/composition"
HDP = f"{K}/artifacts/K1/records/hypertensive-disorders-pregnancy-care-pathway.json"
git = lambda *a: subprocess.run(["git", *a], capture_output=True, text=True, check=True).stdout
num = lambda s, c: int(re.search(rf"{c}(\d+)$", s).group(1))

# ---- parts ledger (measured)
T = open(f"{K}/K1b/TRACKER.md", encoding="utf-8").read()
blocks = {m[0]: (int(m[1]), int(m[2]), int(m[3]), int(m[4])) for m in re.findall(
    r"^\| (K1b\.7[a-e]) \| (\d+)–(\d+) \| `HDP-R(\d{3})–HDP-R(\d{3})` \|", T, re.M)}
print("== Parts ledger (measured, K1b/TRACKER.md)")
for p, (a, b, lo, hi) in blocks.items():
    print(f"  {p}: lines {a}-{b}  block R{lo:03d}-R{hi:03d}  slots {hi - lo + 1}")

# ---- K1b.7a history (measured): every committed version of the cumulative file
print("\n== K1b.7a record and group IDs over every committed version (measured)")
consumed, gconsumed = set(), set()
for c in reversed(git("log", "--format=%H", "--", HDP).split()):
    d = json.loads(git("show", f"{c}:{HDP}"))
    ids = {num(r["id"], "R") for r in d["requirements"]}
    gs = {num(g["id"], "G") for g in d["groups"]}
    consumed |= ids
    gconsumed |= gs
    print(f"  {c[:10]}: {len(ids)} records, R{min(ids):03d}-R{max(ids):03d}; {len(gs)} groups, max G{max(gs):02d}")
d = json.load(open(HDP, encoding="utf-8"))
active = {num(r["id"], "R") for r in d["requirements"]}
gactive = {num(g["id"], "G") for g in d["groups"]}
lo, hi = blocks["K1b.7a"][2:]
hw = max(consumed)
retired = sorted(consumed - active)
interior = [i for i in range(lo, hw + 1) if i not in consumed]
print(f"  active {len(active)}; consumed historically {len(consumed)}; retired {len(retired)} "
      f"(R{retired[0]:03d}-R{retired[-1]:03d}); high-water R{hw:03d}")
print(f"  never-assigned interior positions {len(interior)}: {', '.join(f'R{i:03d}' for i in interior)} "
      "(usable only for an insertion at exactly that point)")
print(f"  available above the high-water mark: R{hw + 1:03d}-R{hi:03d} = {hi - hw}")
print(f"  groups: active {len(gactive)}, consumed {len(gconsumed)}, retired "
      f"{sorted(gconsumed - gactive)}, high-water G{max(gconsumed):02d}")

# ---- accepted files (measured): renumbering and group density
print("\n== Accepted records files (measured)")
dens = []
for f in sorted(glob.glob(f"{K}/artifacts/K1/records/*.json")):
    x = json.load(open(f, encoding="utf-8"))
    ids = [num(r["id"], "R") for r in x["requirements"]]
    g = len(x["groups"])
    dens.append(g / len(ids))
    print(f"  {os.path.basename(f)[:44]:44} records {len(ids):3}  max R{max(ids):03d}  max/active "
          f"{max(ids) / len(ids):.2f}  groups {g:2}  groups/record {g / len(ids):.2f}")
print(f"  group density: min {min(dens):.2f}, median {sorted(dens)[len(dens) // 2]:.2f}, max {max(dens):.2f}")

# ---- projections (labelled): D-K1b-2 assessment 'other content' lines; three densities
OTHER = {"K1b.7a": 247, "K1b.7b": 113, "K1b.7c": 296, "K1b.7d": 349, "K1b.7e": 66}
DRAFT7B, DRAFT7B_GROUPS = 108, 21              # K1b.7b expectations at 0fadafb9 (draft, not accepted)
RATE = {"low": 0.50, "mid": 0.65, "high": round(DRAFT7B / OTHER["K1b.7b"], 3)}
GD = {"low": 0.15, "mid": 0.19, "high": 0.23}
print(f"\n== Record projections (projection; records per 'other content' line: {RATE})")
print(f"  K1b.7a actual {len(active)} / {OTHER['K1b.7a']} = {len(active) / OTHER['K1b.7a']:.2f}; "
      f"K1b.7b draft {DRAFT7B} / {OTHER['K1b.7b']} = {RATE['high']}")
proj = {p: {s: (DRAFT7B if p == "K1b.7b" else math.ceil(OTHER[p] * r)) for s, r in RATE.items()}
        for p in ("K1b.7b", "K1b.7c", "K1b.7d", "K1b.7e")}
for p, v in proj.items():
    slots = blocks[p][3] - blocks[p][2] + 1
    print(f"  {p}: " + "  ".join(f"{s} {n} ({'OVERFLOW by ' + str(n - slots) if n > slots else str(slots - n) + ' spare'})"
                                 for s, n in v.items()) + f"  [block {slots}]")
print(f"  K1b.7b-7e initial demand: " + ", ".join(f"{s} {sum(proj[p][s] for p in proj)}" for s in RATE)
      + f" of {blocks['K1b.7e'][3] - blocks['K1b.7b'][2] + 1} IDs (R230-R999)")


# ---- repair simulations (simulation): IDs increase in file order (E-ID), fresh IDs only, no reuse
def fresh(n, k, m):
    """Inserting m records after position k of n consecutively numbered records renumbers the n-k later records."""
    return (n - k) + m


SCEN = [("original extraction", lambda n: 0),
        ("+1 record at the end", lambda n: fresh(n, n, 1)),
        ("+1 record in the middle", lambda n: fresh(n, n // 2, 1)),
        ("+3 records, first at 20%", lambda n: fresh(n, n // 5, 3)),
        ("early insertion after record 3 (K1b.7a pattern)", lambda n: fresh(n, 3, 1)),
        ("K1b.7a-scale repair (91 fresh for 93 initial = 0.98 n)", lambda n: math.ceil(n * 91 / 93))]
print("\n== Repair simulations (simulation on measured or projected counts; spare = block end - high-water)")
for p in ("K1b.7b", "K1b.7c", "K1b.7d", "K1b.7e"):
    slots = blocks[p][3] - blocks[p][2] + 1
    for s in (("draft",) if p == "K1b.7b" else ("low", "mid", "high")):
        n = proj[p]["high" if s == "draft" else s]
        cells = []
        for name, f in SCEN:
            need = n + f(n)
            cells.append(f"{name}: {'fits, ' + str(slots - need) + ' left' if need <= slots else 'OVERFLOW +' + str(need - slots)}")
        print(f"  {p} {s} n={n} block {slots}:\n    " + "\n    ".join(cells))

# ---- groups (projection)
print("\n== Group IDs (measured high-water, projected demand; HDP-G99 limit)")
hwg = max(gconsumed) + DRAFT7B_GROUPS
print(f"  after K1b.7a G{max(gconsumed):02d}; after the K1b.7b draft G{hwg:02d} (draft)")
for s in ("low", "mid", "high"):
    cum, where, line = hwg, None, []
    for p in ("K1b.7c", "K1b.7d", "K1b.7e"):
        g = math.ceil(proj[p][s] * GD[s])
        if where is None and cum + g > 99:
            frac = (99 - cum) / g
            a, b = blocks[p][:2]
            where = f"G100 needed about {frac:.0%} through {p} (near line {round(a + frac * (b - a))})"
        cum += g
        line.append(f"{p} +{g} -> G{cum}")
    rep = math.ceil((cum - hwg) * 16 / 14) + hwg
    print(f"  {s} (records {s}, {GD[s]} groups/record): {'; '.join(line)}; "
          f"{where or 'no exhaustion before repairs'}; with K1b.7a's repair consumption (16/14): G{rep}")

# ---- ledger (projection): the grammar has no ceiling
rows_per_record = 197 / DRAFT7B
print(f"\n== Ledger rows (projection, {rows_per_record:.2f} new rows per record as in the K1b.7b draft)")
cum = 31 + 197
for p in ("K1b.7c", "K1b.7d", "K1b.7e"):
    lo_, hi_ = (math.ceil(proj[p][s] * rows_per_record) for s in ("low", "high"))
    cum += hi_
    print(f"  {p}: {lo_}-{hi_} new rows; cumulative (high) {cum}")
print("  every XD-7x suffix is unbounded after repair 7; scale observations: K1b/repair7/scale.txt")
