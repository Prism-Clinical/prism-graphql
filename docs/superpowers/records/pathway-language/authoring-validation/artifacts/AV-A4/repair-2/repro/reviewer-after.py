# Re-review 1 (36254975) reproduction, adapted to the Repair 2 attempt record. Run from the pack root:
#   python3 -B artifacts/AV-A4/repair-2/repro/reviewer-after.py
# Differences from reviewer-repro.py, and nothing else: account() is Repair 2's (check-a4-r2.py), which takes the
# baseline fingerprint and the original explicitly; att() adds the record's `attemptId`, `sequence` (its position)
# and `actualResults` (from the report); the last line prints the view's provenance instead of a single label.
import runpy
m = runpy.run_path('artifacts/AV-A4/repair-2/check-a4-r2.py')
load = m['r1'].load4
b, p = load('B-01'), load('P-01')
next(e for e in p['expectations'] if e['caseId']=='missing' and e['targetId']=='applicability')['expected']['decision']['value']='False'
b['tracks']['original']['baseline'] = m['a3'].fingerprint(p)
keys = [(e['caseId'],e['targetId']) for e in p['expectations']]
def report(d):
    return m['ca'].compare(b,p,load(d),None,None)
def att(i,r,seq):
    return dict(attemptId=i,sequence=seq,report=r,execution=r['inputs']['execution'],actualResults=r['inputs']['actualResults'],retryOf='orig' if i!='orig' else None)
account = lambda keys, attempts: m['account'](m['a3'].fingerprint(p), keys, attempts[0], attempts[1:])
o = att('orig',report('AR-F'),0)
for r in (report('AR-S'),load('R-01')):
    res = account(keys,[o,att('next',r,1)])
    print(res['retry']['measure']['score'] if res['retry'] else f"no retry view; refused {res['refused']}")
res = account(keys,[o,att('retry-1',report('AR-F'),1),att('retry-2',report('AR-S'),2)])
v = res['retry']
print('admitted', v['admitted'], 'contributing', v['contributing'], 'score', v['measure']['score'])
print({k: i['attempt'] for k, i in v['items'].items() if i['recovered']})
