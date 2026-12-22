"""AV-A4 Repair 4: every named Repair 4 case run through Repair 4's account4.py (named-before.py with the module changed) (run from the pack folder).
Prints, per case, whether Repair 3 already gives the Repair 4 expectation, and what it gives otherwise."""
import json, runpy
c = runpy.run_path('artifacts/AV-A4/repair-4/cases4.py')
ac = runpy.run_path('artifacts/AV-A4/repair-4/account4.py')
E = json.load(open('artifacts/AV-A4/repair-4/expected.json', encoding='utf-8'))
same = 0
for cid, want in E['cases'].items():
    try:
        got = json.loads(json.dumps(ac['project'](ac['account'](*c['named4'](cid)))))
    except Exception as e:
        print(f"{cid}: DIFFERS: raised {type(e).__name__}")
        continue
    if got == want:
        same += 1
        print(f"{cid}: as expected")
        continue
    v = got['retry']
    print(f"{cid}: DIFFERS: {got['outcome']}; refused {[(ascii(e[0]), e[2]) for e in got['refused']]}; "
          + ("no view" if v is None else f"score {v['measure']['score']} withheld {v['measure']['withheld']} conflicts {[x[3] for x in v['conflicts']]} inconsistent {[x[2] for x in v['inconsistent']]}"))
print(f"named-after: {same}/{len(E['cases'])} already as expected under Repair 4")
