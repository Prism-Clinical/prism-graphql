"""AV-A4 Repair 3: additional reproductions of R3-R6 against the unmodified Repair 2 account() (run from the pack root)."""
import copy, json, runpy, traceback
m = runpy.run_path('artifacts/AV-A4/repair-2/check-a4-r2.py')
build, account, ca, r1 = m['build_case'], m['account'], m['ca'], m['r1']
base, keys, o, (r,) = build('R2-01')
def run(label, original, retries, k=None):
    try:
        res = account(base, k or keys, original, retries)
    except Exception as e:
        print(f"{label}: {type(e).__name__}: {e}")
        return
    v = res['retry']
    print(f"{label}: refused {[(x['attemptId'], x['reasons']) for x in res['refused']]}; "
          + ("no view" if v is None else f"view {v['measure']['status']} score {v['measure']['score']} claimed {v['measure']['claimed']} contributing {v['contributing']} "
             f"missing/applicability {v['items']['missing/applicability']['primary'] if 'missing/applicability' in v['items'] else '-'} "
             f"inconsistent {[(e['key'], e['attempt'], e['observed']) for e in v['inconsistent']]} conflicts {[(e['key'], e['attempt']) for e in v['conflicts']]}"))
sc, cs = r1.scenarios()
def with_report(rep, **kw):
    return dict(r, report=rep, execution=rep['inputs']['execution'], actualResults=rep['inputs']['actualResults'], **kw)
# R3 extra: a configuration refusal (rank 3, run refused CONFIGURATION-INVALID), same execution and comparison identity
b, p, d = sc['ID-10b']
d = copy.deepcopy(d); d['run'] = {'status': 'refused', 'reasons': ['CONFIGURATION-INVALID']}
cfg = ca.compare(b, p, d, None, cs)
run('R3-x1 configuration refusal then valid retry', o, [with_report(cfg), dict(r, attemptId='final', sequence=2)])
rep01 = ca.compare(*sc['ID-01'], None, cs)
run('R3-x2 ID-01 alone: inconsistencies invented from unevaluated items', o, [with_report(rep01)])
# R4 extra: two mismatches with different observed values, and a conflict on a matched item outside the compared fields
rsx = m['report']('RSx')
rsx2 = copy.deepcopy(rsx)
it = next(i for c in rsx2['cases'] if c['caseId'] == 'missing' for i in c['items'] if i['targetId'] == 'f.demo')
print('R4-x RSx missing/f.demo fields', it['status'], it['fields'])
it['fields'][0]['actual'] = 'Unknown' if it['fields'][0]['actual'] != 'Unknown' else 'True'
run('R4-x1 two mismatches, different values', o, [with_report(rsx, attemptId='a1'), with_report(rsx2, attemptId='a2', sequence=2)])
# R5 extra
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
# R6 extra
rt = json.loads(json.dumps([r, r]))
run('R6-x1 [r, r] shared', o, [r, r])
run('R6-x2 the same history after JSON round trip', o, rt)
run('R6-x3 [r, r, r] shared', o, [r, r, r])
# D-R3-1: a case-level item in an engine-defect case
print('D-R3-1 primary of a case:execution item mismatched in an engine-defect case:', r1.record('mismatched', ['ENGINE-DEFECT', 'MISMATCHED']))
print('D-R3-1 primary of a case:compile item matched in an engine-defect case:', r1.record('matched', ['ENGINE-DEFECT']))
