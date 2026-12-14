#!/usr/bin/env python3
"""M4 §9: regenerate the nine D-M1-3 result files in a disposable clone and compare under M1 Repair §R3.
usage: regen.py <clone> <node-bin> <mode: dist|doc>
Only these substitutions are permitted (M1 §R3); everything else must be byte-identical.

Exit 0 only if every generator started and exited 0, every retained output was re-created and satisfies
its comparison rule, and C1/lower-level.txt equals its HEAD content before and after regeneration.
Any other outcome exits 1 and ends with a "RESULT: FAIL" line listing every problem (M4 repair, review F1)."""
import hashlib, json, os, subprocess, sys
C, NB, MODE = sys.argv[1:4]
A = 'docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts'
env = dict(os.environ, PATH=NB + ':/usr/bin:/bin')
sha = lambda b: hashlib.sha256(b).hexdigest()
FAILURES = []
def fail(msg):
    FAILURES.append(msg)
    print(f'   FAIL: {msg}')
try:
    NODE = subprocess.run(['node', '--version'], env=env, capture_output=True, text=True).stdout.strip() or None
except OSError:
    NODE = None
def blob(p): return subprocess.run(['git', '-C', C, 'show', 'HEAD:' + p], capture_output=True, check=True).stdout
DIST = {'C1': 'node dist/try/try-ppl.js (after one build)', 'C2': 'node dist/try/try-ppl.js (after one successful build)'}
DOC = 'npm run -s try:ppl --'
def runner_rule(trial):
    def f(orig, new):
        o, n = json.loads(orig), json.loads(new)
        assert o['summary']['runner'] == DOC, 'committed runner is not the documented value'
        want = DIST[trial] if MODE == 'dist' else DOC
        assert n['summary']['runner'] == want, f"regenerated runner {n['summary']['runner']!r} != {want!r}"
        a, b = f'"runner": {json.dumps(want)}'.encode(), f'"runner": {json.dumps(DOC)}'.encode()
        assert new.count(a) == 1, 'runner literal not unique'
        return new.replace(a, b), f'summary.runner = {want!r}' if MODE == 'dist' else 'none'
    return f
def node_json(orig, new):
    o, n = json.loads(orig), json.loads(new)
    assert o['node'] == 'v20.20.0' and n['node'] == NODE, (o['node'], n['node'])
    a = f'"node": "{NODE}"'.encode()
    assert new.count(a) == 1
    return new.replace(a, b'"node": "v20.20.0"'), f'.node = {NODE}'
def node_md(orig, new):
    ol, nl = orig.split(b'\n'), new.split(b'\n')
    p_new, p_old = f'Node {NODE};'.encode(), b'Node v20.20.0;'
    assert ol[2].startswith(p_old) and nl[2].startswith(p_new), (ol[2][:40], nl[2][:40])
    nl[2] = p_old + nl[2][len(p_new):]
    return b'\n'.join(nl), f'line 3 prefix Node {NODE};'
def exact(orig, new): return new, 'none'
D = '--dist' if MODE == 'dist' else None
GROUPS = [  # (generator, args, [(file, rule)])
    ('C1/verify.js', [D], [('C1/results.json', runner_rule('C1')), ('C1/results.md', exact)]),
    ('C2/verify.js', [D], [('C2/results.json', runner_rule('C2')), ('C2/results.md', exact)]),
    ('R6/trial.js', [], [('R6/results.json', node_json), ('R6/results.md', node_md)]),
    ('R7/baseline.js', [], [('R7/baseline.json', node_json)]),
    ('R7/repair-checks.js', [], [('R7/repair-checks.json', node_json)]),
    ('C3/facilitator/dry-run.js', [], [('C3/facilitator/dry-run-output.txt', exact)]),
]
hist = f'{A}/C1/lower-level.txt'
def hist_check(when):
    """C1/lower-level.txt (historical evidence, never regenerated) must equal its HEAD blob."""
    try:
        head = blob(hist)
    except subprocess.CalledProcessError:
        fail(f'C1/lower-level.txt {when}: not in HEAD'); return
    try:
        work = open(os.path.join(C, hist), 'rb').read()
    except OSError as e:
        fail(f'C1/lower-level.txt {when}: missing or unreadable ({e.__class__.__name__})'); return
    ok = work == head
    print(f'C1/lower-level.txt {when}: HEAD {sha(head)[:16]} work {sha(work)[:16]} equal={ok}')
    if not ok: fail(f'C1/lower-level.txt {when}: differs from HEAD')
print(f'node {NODE} mode {MODE}')
if NODE is None: fail(f'node not runnable from {NB}')
hist_check('before')
for gen, args, files in GROUPS:
    for f, _ in files:
        try: os.unlink(os.path.join(C, A, f))
        except FileNotFoundError: pass
    argv = ['node', os.path.join(C, A, gen)] + [a for a in args if a]
    try:
        r = subprocess.run(argv, env=env, capture_output=True, text=True, cwd=os.path.join(C, A, os.path.dirname(gen)))
    except OSError as e:
        print(f'== {gen} could not start ({e.__class__.__name__}: {e})')
        fail(f'{gen}: generator could not start')
    else:
        tail = (r.stdout.strip().splitlines() or [''])[-1][:150]
        print(f'== {gen} {" ".join(a for a in args if a)} exit={r.returncode} | {tail}')
        if r.returncode != 0: fail(f'{gen}: ' + (f'terminated by signal {-r.returncode}' if r.returncode < 0 else f'exit {r.returncode}'))
    for f, rule in files:
        p = os.path.join(C, A, f); orig = blob(f'{A}/{f}')
        if not os.path.exists(p):
            print(f'   {f}: NOT RECREATED'); fail(f'{f}: not re-created'); continue
        new = open(p, 'rb').read()
        try:
            norm, note = rule(orig, new); ok = norm == orig
        except AssertionError as e: ok, note = False, f'rule failed: {e}'
        print(f'   {f}: orig {sha(orig)[:16]} regen {sha(new)[:16]} byte-identical={new == orig} | permitted diff: {note} | verdict {"MATCH" if ok else "DIFFERENT"}')
        if not ok: fail(f'{f}: differs beyond the M1 §R3 rule')
hist_check('after')
st = subprocess.run(['git', '-C', C, 'status', '--porcelain'], capture_output=True, text=True).stdout
print('git status after:', st.strip() or 'clean')
print('RESULT: PASS' if not FAILURES else f'RESULT: FAIL ({len(FAILURES)}): ' + '; '.join(FAILURES))
sys.exit(1 if FAILURES else 0)
