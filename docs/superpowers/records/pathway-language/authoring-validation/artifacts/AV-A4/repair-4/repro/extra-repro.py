"""AV-A4 Repair 4: independently constructed variants of R7-R9 (run from the pack folder).

  python3 -B artifacts/AV-A4/repair-4/repro/extra-repro.py [path of the accounting module]

The default module is Repair 3's account3.py (the "before" run). The same inputs are built for every module; the
script prints one line per variant and catches every exception so that later variants still run.
"""
import copy, json, runpy, sys
mod = sys.argv[1] if len(sys.argv) > 1 else 'artifacts/AV-A4/repair-3/account3.py'
account = runpy.run_path(mod)['account']
w = runpy.run_path('artifacts/AV-A4/repair-3/world.py')
named, r2 = w['named'], w['r2']


def enc(s):
    try:
        s.encode('utf-8')
        return True
    except UnicodeEncodeError:
        return False


def show(label, b, k, o, rs):
    try:
        res = account(b, k, o, rs)
    except Exception as e:
        print(f"{label}: raised {type(e).__name__}")
        return
    v = res['retry']
    diags = res['diagnostics'] + [d for e in res['refused'] for d in e['diagnostics']]
    bad = sum(1 for d in diags if not enc(d))
    head = f"{label}: {res['outcome']}; refused {[(e['attemptId'] if isinstance(e['attemptId'], str) and enc(e['attemptId']) else ascii(e['attemptId']), e['reasons']) for e in res['refused']]}"
    if v is None:
        print(f"{head}; no view; non-encodable diagnostics {bad}")
        return
    m = v['measure']
    print(f"{head}; score {m['score']} withheld {m['withheld']} conflicts {[(c['caseId'] + '/' + c['targetId'], c['differences']) for c in v['conflicts']]} "
          f"inconsistent {[(c['caseId'] + '/' + c['targetId'], c['differences']) for c in v['inconsistent']]}; non-encodable diagnostics {bad}")


def y(edit_o=None, edits=()):
    """World Y (R4-07): y0 with c2 failed; one retry per entry of edits (each a function editing that report)."""
    b, k, o, rs = named('R4-07')
    rs = [rs[0]] + [dict(copy.deepcopy(rs[0]), attemptId=f'y{i + 2}', sequence=i + 2) for i in range(len(edits) - 1)]
    if edit_o:
        edit_o(o['report'])
    for r, e in zip(rs, edits):
        e(r['report'])
    return b, k, o, rs


def fld(rep, cid, tid, path):
    c = next(c for c in rep['cases'] if c['caseId'] == cid)
    i = next(i for i in c['items'] if i['targetId'] == tid)
    return next(f for f in i['fields'] if f['path'] == path)


def both(cid, tid, path, v):
    def e(rep):
        fld(rep, cid, tid, path).update(expected=copy.deepcopy(v), actual=copy.deepcopy(v))
    return e


def unt(cid, tid, v):
    def e(rep):
        fld(rep, cid, tid, '/urgency')['actual'] = copy.deepcopy(v)
    return e


# ---- R7 variants (JSON type equality)
show('X7a matched /status/value 1 vs true', *y(edits=[both('c2', 'f', '/status/value', 1), both('c2', 'f', '/status/value', True)]))
show('X7b multiset /evidence/causes [1] vs [true]', *y(edits=[both('c2', 'q', '/evidence/causes', [1]), both('c2', 'q', '/evidence/causes', [True])]))
show('X7c original /urgency true vs retry 1', *y(edit_o=unt('c1', 'f', True), edits=[unt('c1', 'f', 1)]))
show('X7d nested {"a":[0]} vs {"a":[false]}', *y(edits=[unt('c2', 'f', {'a': [0]}), unt('c2', 'f', {'a': [False]})]))


def mism(rep):
    f = fld(rep, 'c2', 'f', '/status/value')
    f.update(**{'class': 'mismatched', 'actual': 'False'})
    c = next(c for c in rep['cases'] if c['caseId'] == 'c2')
    next(i for i in c['items'] if i['targetId'] == 'f')['status'] = 'mismatched'
    c['reasons'].append('MISMATCHED')
    w['finalize'](rep)
    fld(rep, 'c2', 'f', '/urgency')['actual'] = 1


show('X7e conflict on /status/value plus a type-only /urgency difference', *y(edits=[unt('c2', 'f', True), mism]))

# ---- R8 variants (sentinel collisions), world R2-01
b, k, o, (r,) = r2.build_case('R2-01')
k = [list(x) for x in k]


def item(rec, ci, ii):
    return rec['report']['cases'][ci]['items'][ii]


def badr(edit, aid='bad', seq=2):
    x = copy.deepcopy(r)
    x.update(attemptId=aid, sequence=seq)
    edit(x)
    return x


a = copy.deepcopy(o)
item(a, 0, 0)['declarationId'] = '<absent>'
t = copy.deepcopy(r)
item(t, 0, 0)['declarationId'] = '<absent>'
show('X8a declarationId "<absent>" on both', b, k, a, [t])
show('X8b declarationId "<absent>" on the retry only, valid sibling', b, k, o, [r, badr(lambda x: item(x, 0, 0).update(declarationId='<absent>'))])
a = copy.deepcopy(o)
item(a, 0, 0)['scope'] = '<absent>'
show('X8c scope "<absent>" on the original only, no retry', b, k, a, [])
show('X8d from "<absent>" on the retry only, valid sibling', b, k, o, [r, badr(lambda x: item(x, 0, 0).update({'from': '<absent>'}))])
show('X8e class "<absent>" on the retry missing case, valid sibling', b, k, o, [r, badr(lambda x: x['report']['cases'][1].update({'class': '<absent>'}))])
a = copy.deepcopy(o)
item(a, 1, 0)['declarationId'] = '<absent>'
show('X8f declarationId "<absent>" on an unevaluated original item', b, k, a, [r])

# ---- R9 variants (malformed Unicode), world R2-01
show('X9a lone low surrogate in a recovered item, valid sibling first', b, k, o,
     json.loads(json.dumps([r, badr(lambda x: item(x, 1, 0)['fields'][0].update(expected='\udc00', actual='\udc00'))])))
show('X9b lone surrogate in the retry label only', b, k, o, [dict(copy.deepcopy(r), label='\ud800')])
show('X9c lone surrogate in a nested member name, valid sibling', b, k, o,
     [r, badr(lambda x: item(x, 1, 0)['fields'][0].update(expected={'\ud800': 1}, actual={'\ud800': 1}))])
show('X9d lone surrogate as an unknown envelope member name, valid sibling', b, k, o, [r, badr(lambda x: x.update({'\udfff': 0}))])
a = copy.deepcopy(o)
item(a, 0, 0)['fields'][0].update(expected='\ud800', actual='\ud800')
show('X9e lone surrogate in the original, no retry', b, k, a, [])
show('X9f lone surrogate in the original, with the valid retry', b, k, a, [r])
