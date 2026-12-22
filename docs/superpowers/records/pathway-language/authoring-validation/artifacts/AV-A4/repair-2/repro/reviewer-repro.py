# Re-review 1 (36254975) reproduction, verbatim. Run from the pack root: python3 -B artifacts/AV-A4/repair-2/repro/reviewer-repro.py
import runpy
m = runpy.run_path('artifacts/AV-A4/repair-1/check-a4-r1.py')
load = m['load4']
b, p = load('B-01'), load('P-01')
next(e for e in p['expectations'] if e['caseId']=='missing' and e['targetId']=='applicability')['expected']['decision']['value']='False'
b['tracks']['original']['baseline'] = m['a3'].fingerprint(p)
keys = [(e['caseId'],e['targetId']) for e in p['expectations']]
def report(d):
    return m['ca'].compare(b,p,load(d),None,None)
def att(i,r):
    return dict(id=i,report=r,execution=r['inputs']['execution'],retryOf='orig' if i!='orig' else None)
account = m['account']
o = att('orig',report('AR-F'))
for r in (report('AR-S'),load('R-01')):
    print(account(keys,[o,att('next',r)])['retry']['measure']['score'])
print(account(keys,[o,att('retry-1',report('AR-F')),att('retry-2',report('AR-S'))])['retry']['attempt'])
