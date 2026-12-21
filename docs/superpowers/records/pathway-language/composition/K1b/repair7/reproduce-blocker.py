"""PLAN repair 7, X1: reproduce the K1b.7b ledger-capacity blocker from the immutable expectations (0fadafb9) and the
accepted K1b.7a records (d1893cf1), without the withdrawn draft. Run from the repository root: python3 -I <this file>."""
import json, re, subprocess, sys, collections
K = "docs/superpowers/records/pathway-language/composition"
art = subprocess.run(["git", "show", f"0fadafb9:{K}/artifacts/K1b/K1b.7b.md"], capture_output=True, text=True, check=True).stdout
recs = json.loads(subprocess.run(["git", "show", f"d1893cf1:{K}/artifacts/K1/records/hypertensive-disorders-pregnancy-care-pathway.json"], capture_output=True, text=True, check=True).stdout)
ids7a = {r["id"] for r in recs["requirements"]}
block = lambda name: re.search(rf"```text {name}\n(.*?)\n```", art, re.S).group(1).splitlines()
trip = []
for ln in block("k1b7b-relations"):
    o, t, tg = ln.split("|")
    for a in o.split():
        for b in tg.split():
            if b.startswith("HDP-R"):
                trip.append((a, t, b))
c = collections.Counter(t for _, t, _ in trip)
print("cross-part triples", len(trip), "distinct", len(set(trip)), dict(c))
print("targets missing from 7a:", sorted({b for *_, b in trip} - ids7a))
led = [l.split("|") for l in block("k1b7b-ledger")]
inh = [(x, s, o, t, g) for x, s, o, t, g in led]
rec_inh = [(o, t, g) for x, s, o, t, g in inh if s == "recorded"]
print("inherited rows in block", len(inh), "recorded", len(rec_inh), "all in set:", all(r in set(trip) for r in rec_inh))
new_rec = len(set(trip)) - len(set(rec_inh))
print("new recorded rows", new_rec)
recblk = block("k1b7b-records")
ad = [l.split("|")[0] for l in recblk if l.split("|")[7] in ("A3", "D1")]
rd = len(ad) * 2 + 3 + 1          # A3/D1 x {R003,R120}; E507 x {R095,R123,R124}; E432d x R120
uns = 2 + 2                        # E443d/E444d -> R120; E403/E418 -> R109
opn = len(re.findall(r"^   - .*$", art.split("4. **Open, gated to K1b.7d**")[1].split("That is 17 rows.")[0], re.M))
opn_rows = 12 + 5                  # 12 single bullets + the 5 pairs in the last bullet
print("A3/D1 records", len(ad), ad)
print("reading-dependent", rd, "unsupported", uns, "open bullets", opn, "open rows", opn_rows)
tot_new = new_rec + rd + uns + opn_rows
print("new rows", tot_new, "cumulative", 31 + tot_new)
print("new IDs beyond 99:", max(0, tot_new - 99), "-> XD-7b-100..XD-7b-%d" % tot_new)
