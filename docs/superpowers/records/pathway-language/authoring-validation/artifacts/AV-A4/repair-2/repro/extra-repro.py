"""Additional reproductions of re-review 1 R1 and R2 against the submitted Repair 1 account() (66f0a625), unmodified."""
import copy, runpy
m = runpy.run_path('artifacts/AV-A4/repair-1/check-a4-r1.py')
load, account, ca, a3 = m['load4'], m['account'], m['ca'], m['a3']
b, p = load('B-01'), load('P-01')
keys = [(e['caseId'], e['targetId']) for e in p['expectations']]
r03, r01 = load('R-03'), load('R-01')
def att(i, r, execution=None, retryOf='a1'):
    return dict(id=i, report=r, execution=execution or r['inputs']['execution'], retryOf=retryOf)
o = att('a1', r03, retryOf=None)
print('R1-x1 retry report relabelled track=revised, policy=/2:')
r = copy.deepcopy(r01); r['track'] = 'revised'; r['policy'] = 'ppl-av-comparison-policy/2'
res = account(keys, [o, att('a2', r)])
print('  admitted:', res['retry'] is not None, 'score', res['retry'] and res['retry']['measure']['score'], 'refused', res['refusedRetries'])
print('R1-x2 attempt declares the original execution fingerprint, but its report is of another execution (AR-M, B-02/P-02 report R-02 inputs):')
r = copy.deepcopy(r01); r['inputs']['execution'] = load('R-02')['inputs']['execution']
res = account(keys, [o, att('a2', r, execution=r03['inputs']['execution'])])
print('  report execution', r['inputs']['execution']['sha256'][:12], 'declared', r03['inputs']['execution']['sha256'][:12],
      '-> admitted:', res['retry'] is not None, 'score', res['retry'] and res['retry']['measure']['score'])
print('R2-x1 three retries: a2 fails, a3 fails, a4 succeeds:')
res = account(keys, [o, att('a2', r03), att('a3', r03), att('a4', r01)])
print('  view attempt label:', res['retry']['attempt'], 'score', res['retry']['measure']['score'], '(a4 supplied every recovered item)')
print('R2-x2 retryOf ignored: retryOf names an unknown attempt / itself / missing:')
for ro in ('no-such-attempt', 'a2', None):
    res = account(keys, [o, att('a2', r01, retryOf=ro)])
    print(f'  retryOf={ro!r}: admitted', res['retry'] is not None, 'refused', res['refusedRetries'])
print('R2-x3 duplicate attempt IDs admitted:')
res = account(keys, [o, att('a2', r03), att('a2', r01)])
print('  view attempt', res['retry']['attempt'], 'score', res['retry']['measure']['score'], 'refused', res['refusedRetries'])
print('R2-x4 input order decides recovery: two retries disagree on missing/f.demo (second observation constructed):')
rx = copy.deepcopy(r01)
it = next(i for c in rx['cases'] if c['caseId'] == 'missing' for i in c['items'] if i['targetId'] == 'f.demo')
it['status'] = 'mismatched'
next(c for c in rx['cases'] if c['caseId'] == 'missing')['reasons'] = ['MISMATCHED']
for order in (('a2', r01, 'a3', rx), ('a3', rx, 'a2', r01)):
    res = account(keys, [o, att(order[0], order[1]), att(order[2], order[3])])
    print(f'  order {order[0]},{order[2]}: score {res["retry"]["measure"]["score"]} label {res["retry"]["attempt"]} missing/f.demo {res["retry"]["items"]["missing/f.demo"]}')
