# Re-review 4 block; only the module path differs from reviewer-r4.py (run from the pack folder).
import copy, json, runpy
m = runpy.run_path('artifacts/AV-A4/repair-2/check-a4-r2.py')
account = runpy.run_path('artifacts/AV-A4/repair-5/account5.py')['account']
b,k,o,(r,) = m['build_case']('R2-01')
k = [list(x) for x in k]
def exercise(rs):
    try:
        x = account(b,k,o,rs)
        print([a['reasons'] for a in x['refused']], (x['retry'] or {}).get('measure',{}).get('score'))
    except Exception as e:
        print(type(e).__name__, str(e)[:90])
def nested(n):
    v = 0
    for _ in range(n):
        v = [v]
    return v
for n in (56,57,63,64):
    t = copy.deepcopy(r)
    v = nested(n)
    t['report']['cases'][0]['items'][0]['fields'][0].update(expected=v, actual=v)
    exercise([t,t])
    exercise([t,dict(reversed(t.items()))])
for v in (nested(5000),10**5000):
    t = copy.deepcopy(r)
    t.update(attemptId='bad',sequence=2)
    t['report']['cases'][0]['items'][0]['fields'][0]['actual'] = v
    exercise([r,t])
for name in ('other','report/abc','report:foo'):
    t = dict(r,attemptId='bad',sequence=2)
    t[name] = '\ud800'
    exercise([r,t])
# Python 3.10.5 near its default parser limit. Exact cutoff varies with stack depth.
t = dict(r, sequence=2, extra='deep')
data = json.loads(json.dumps([r,t]).replace('"deep"','['*991+'0'+']'*991))
exercise(data)
