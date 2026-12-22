# Repair 1's retry examples AC-2, AC-2b, AC-2c, AC-2d (repair-1/check-a4-r1.py run_checks) through Repair 2's account().
# Same reports and declared fingerprints as Repair 1 built them; each record gains attemptId/sequence/retryOf/actualResults.
# Run from the pack root: python3 -B artifacts/AV-A4/repair-2/repro/repair1-ac2.py
import copy, runpy
m = runpy.run_path('artifacts/AV-A4/repair-2/check-a4-r2.py')
r1, a3 = m['r1'], m['a3']
load = r1.load4
p01 = load('P-01'); keys = [(e['caseId'], e['targetId']) for e in p01['expectations']]
r01, r03 = load('R-01'), load('R-03')
r03b = copy.deepcopy(r03)
est = next(c for c in r03b['cases'] if c['caseId'] == 'established')
est['reasons'], est['verdict'] = ['MISMATCHED'], 'mismatch'
next(i for i in est['items'] if i['targetId'] == 'f.demo')['status'] = 'mismatched'
def att(i, seq, r, **kw):
    return dict(dict(attemptId=i, sequence=seq, report=r, execution=r['inputs']['execution'], actualResults=r['inputs']['actualResults'],
                     retryOf=None if i == 'a1' else 'a1'), **kw)
cases = {'AC-2': (att('a1', 0, r03), [att('a2', 1, r01)]), 'AC-2b': (att('a1', 0, r03b), [att('a2', 1, r01)]),
         'AC-2c': (att('a1', 0, r03), [att('a2', 1, r01, execution=load('AR-M')['execution']['fingerprint'])]),
         'AC-2d': (att('a1', 0, r01), [att('a2', 1, r01)])}
for k, (o, rs) in cases.items():
    res = m['account'](a3.fingerprint(p01), keys, o, rs)
    v = res['retry']
    print(k, 'original', res['original']['score'], res['original']['status'], '| refused', [(x['attemptId'], x['reasons']) for x in res['refused']],
          '| view', None if v is None else (v['measure']['score'], 'inconsistent', [x['key'] for x in v['inconsistent']]))
