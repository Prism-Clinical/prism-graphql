import runpy, copy
m = runpy.run_path('artifacts/AV-A4/repair-2/check-a4-r2.py')
build, account = m['build_case'], m['account']
base, keys, o, (r,) = build('R2-01')
def show(original, retries):
    result = account(base, keys, original, retries)
    v = result['retry']
    print(result['refused'], v and (v['measure']['score'], v['contributing'], v['items']['missing/applicability']['primary']))
scenarios, cs = m['r1'].scenarios()
for name in ('ID-10b','ID-01'):
    b,p,d = scenarios[name]
    rep = m['ca'].compare(b,p,d,None,cs)
    bad = dict(r, report=rep, execution=rep['inputs']['execution'], actualResults=rep['inputs']['actualResults'])
    show(o,[bad, dict(r,attemptId='final',sequence=2)])
for name in ('R2-05','R2-06'):
    v = account(*build(name))['retry']
    print(name,v['measure'],len(v['conflicts']),len(v['inconsistent']))
bad = copy.deepcopy(o)
del bad['actualResults'], bad['report']['inputs']['actualResults']
show(bad,[r])
empty = copy.deepcopy(r)
empty['actualResults'] = empty['report']['inputs']['actualResults'] = dict(scheme='',sha256='')
show(o,[empty])
show(o,[r,r])
show(o,[r,copy.deepcopy(r)])
