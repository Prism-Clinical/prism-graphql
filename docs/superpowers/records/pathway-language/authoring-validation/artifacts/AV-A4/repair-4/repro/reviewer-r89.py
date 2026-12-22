import runpy, copy, json
m = runpy.run_path('artifacts/AV-A4/repair-2/check-a4-r2.py')
account = runpy.run_path('artifacts/AV-A4/repair-3/account3.py')['account']
b,k,o,(r,) = m['build_case']('R2-01')
k = [list(x) for x in k]
for field in ('scope','from'):
    a,t = copy.deepcopy((o,r))
    for x in (a,t):
        x['report']['cases'][0]['items'][0][field] = '<absent>'
    print(account(b,k,a,[])['outcome'],account(b,k,a,[t])['retry']['measure']['score'])
a = copy.deepcopy(o)
a['report']['cases'][1]['class'] = '<absent>'
print(account(b,k,a,[r])['retry']['measure']['score'])
bad = copy.deepcopy(r)
bad.update(attemptId='bad',sequence=2)
bad['report']['cases'][0]['items'][0]['fields'][0].update(expected='\ud800',actual='\ud800')
account(b,k,o,json.loads(json.dumps([r,bad])))
