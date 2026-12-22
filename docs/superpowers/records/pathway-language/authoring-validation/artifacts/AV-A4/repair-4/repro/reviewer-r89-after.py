# reviewer-r89.py with two changes: the accounting module is repair-4/account4.py, and each call prints the outcome
# and the retry score (or "no view") instead of indexing the retry view, which the repaired accounting no longer
# produces for an invalid original (the verbatim script stops with TypeError at its first print: reviewer-r89-after-verbatim.txt).
import runpy, copy, json
m = runpy.run_path('artifacts/AV-A4/repair-2/check-a4-r2.py')
account = runpy.run_path('artifacts/AV-A4/repair-4/account4.py')['account']
show = lambda res: (res['outcome'], res['retry']['measure']['score'] if res['retry'] else 'no view', [(e['attemptId'], e['reasons']) for e in res['refused']])
b,k,o,(r,) = m['build_case']('R2-01')
k = [list(x) for x in k]
for field in ('scope','from'):
    a,t = copy.deepcopy((o,r))
    for x in (a,t):
        x['report']['cases'][0]['items'][0][field] = '<absent>'
    print(field, show(account(b,k,a,[])), show(account(b,k,a,[t])))
a = copy.deepcopy(o)
a['report']['cases'][1]['class'] = '<absent>'
print('class', show(account(b,k,a,[r])))
bad = copy.deepcopy(r)
bad.update(attemptId='bad',sequence=2)
bad['report']['cases'][0]['items'][0]['fields'][0].update(expected='\ud800',actual='\ud800')
res = account(b,k,o,json.loads(json.dumps([r,bad])))
print('surrogate', show(res), [d.encode('utf-8') and d for e in res['refused'] for d in e['diagnostics']])
