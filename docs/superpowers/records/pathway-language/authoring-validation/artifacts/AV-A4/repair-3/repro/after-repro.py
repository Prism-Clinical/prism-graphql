"""AV-A4 Repair 3: the SAME inputs as reviewer-repro.py and extra-repro.py, run through repair-3/account3.py
(run from the pack root). Inputs are built with the unmodified Repair 2 helpers exactly as in the before scripts."""
import copy, json, runpy
m = runpy.run_path('artifacts/AV-A4/repair-2/check-a4-r2.py')
ac = runpy.run_path('artifacts/AV-A4/repair-3/account3.py')
build, ca, r1 = m['build_case'], m['ca'], m['r1']
account = ac['account']
base, keys, o, (r,) = build('R2-01')
keys = [list(k) for k in keys]
def item(v, key):
    return next(i for i in v['items'] if f"{i['caseId']}/{i['targetId']}" == key)
def run(label, original, retries):
    try:
        res = account(base, keys, original, retries)
    except Exception as e:
        print(f"{label}: UNCAUGHT {type(e).__name__}: {e}")
        return
    if res['outcome'] != 'ASSESSED':
        print(f"{label}: {res['outcome']} {res['diagnostics'][:3]}")
        return
    v = res['retry']
    print(f"{label}: original {res['original']['status']} score {res['original']['score']}; refused {[(x['attemptId'], x['reasons']) for x in res['refused']]}; "
          + ("no view" if v is None else f"view {v['measure']['status']} score {v['measure']['score']} diagnostic {v['measure']['diagnosticScore']} "
             f"withheld {v['measure']['withheld']} claimed {v['measure']['claimed']} attempts {[(a['attemptId'], a['supplied'], a['eligible']) for a in v['attempts']]} "
             f"missing/applicability {item(v, 'missing/applicability')['primary']} from {item(v, 'missing/applicability')['attempt']} "
             f"inconsistent {[(e['caseId'] + '/' + e['targetId'], e['observed']['attempt'], e['differences']) for e in v['inconsistent']]} "
             f"conflicts {[(e['caseId'] + '/' + e['targetId'], e['credited']['attempt'], e['observed']['attempt'], e['differences']) for e in v['conflicts']]}"))
sc, cs = r1.scenarios()
def with_report(rep, **kw):
    return dict(r, report=rep, execution=rep['inputs']['execution'], actualResults=rep['inputs']['actualResults'], **kw)
print('--- reviewer block (re-review 2), same inputs')
for name in ('ID-10b', 'ID-01'):
    b, p, d = sc[name]
    rep = ca.compare(b, p, d, None, cs)
    run(name, o, [with_report(rep), dict(r, attemptId='final', sequence=2)])
for name in ('R2-05', 'R2-06'):
    b_, k_, o_, rs_ = build(name)
    run(name, o_, rs_)
bad = copy.deepcopy(o); del bad['actualResults'], bad['report']['inputs']['actualResults']
run('original without actualResults (both sides)', bad, [r])
empty = copy.deepcopy(r); empty['actualResults'] = empty['report']['inputs']['actualResults'] = dict(scheme='', sha256='')
run('empty fingerprints (both sides)', o, [empty])
run('[r, r]', o, [r, r])
run('[r, deepcopy(r)]', o, [r, copy.deepcopy(r)])
print('--- extra reproductions, same inputs')
b, p, d = sc['ID-10b']
d = copy.deepcopy(d); d['run'] = {'status': 'refused', 'reasons': ['CONFIGURATION-INVALID']}
cfg = ca.compare(b, p, d, None, cs)
run('R3-x1 configuration refusal then valid retry', o, [with_report(cfg), dict(r, attemptId='final', sequence=2)])
rep01 = ca.compare(*sc['ID-01'], None, cs)
run('R3-x2 ID-01 alone', o, [with_report(rep01)])
rsx = m['report']('RSx')
rsx2 = copy.deepcopy(rsx)
it = next(i for c in rsx2['cases'] if c['caseId'] == 'missing' for i in c['items'] if i['targetId'] == 'f.demo')
it['fields'][0]['actual'] = 'Unknown' if it['fields'][0]['actual'] != 'Unknown' else 'True'
run('R4-x1 two mismatches, different values', o, [with_report(rsx, attemptId='a1'), with_report(rsx2, attemptId='a2', sequence=2)])
run('R5-x1 retryOf {}', o, [dict(r, retryOf={})])
run('R5-x2 retryOf []', o, [dict(r, retryOf=[])])
run('R5-x3 report "bad"', o, [dict(r, report='bad')])
run('R5-x4 report []', o, [dict(r, report=[])])
bad = copy.deepcopy(o); del bad['report']['inputs']['binding']
run('R5-x5 original without binding identity', bad, [r])
bad = copy.deepcopy(o); del bad['report']['policy']
run('R5-x6 original without policy', bad, [r])
x = copy.deepcopy(r); next(i for c in x['report']['cases'] if c['caseId'] == 'missing' for i in c['items'] if i['targetId'] == 'f.demo')['status'] = 'bogus'
run('R5-x7 item status bogus', o, [x])
x = copy.deepcopy(r); next(c for c in x['report']['cases'] if c['caseId'] == 'missing')['reasons'] = 'ENGINE-DEFECT'
run('R5-x8 case reasons a string', o, [x])
x = copy.deepcopy(r); x['attemptId'] = '   '
run('R5-x9 whitespace attemptId', o, [x])
x = copy.deepcopy(r)
for c in x['report']['cases']:
    for i in c['items']:
        i['fields'] = []
run('R5-x10 matched items with no field evidence', o, [x])
x = copy.deepcopy(r); x['execution'] = dict(scheme='ppl-av-binding/1', sha256=x['execution']['sha256']); x['report']['inputs']['execution'] = x['execution']
run('R5-x11 execution fingerprint with the binding scheme on both sides', o, [x])
x = copy.deepcopy(r); x['report']['cases'][0]['caseId'] = None
run('R5-x12 case without caseId', o, [x])
rt = json.loads(json.dumps([r, r]))
run('R6-x1 [r, r] shared', o, [r, r])
run('R6-x2 the same history after JSON round trip', o, rt)
run('R6-x3 [r, r, r] shared', o, [r, r, r])
NE = 'not-evaluated'
print('D-R3-1 Repair 3 primary of a case:execution item mismatched in an engine-defect case:', ac['primary_of']('mismatched', {ca.rank_of('ENGINE-DEFECT'), ca.rank_of('MISMATCHED')}))
print('D-R3-1 Repair 3 primary of a case:compile item matched in an engine-defect case:', ac['primary_of']('matched', {ca.rank_of('ENGINE-DEFECT')}))
