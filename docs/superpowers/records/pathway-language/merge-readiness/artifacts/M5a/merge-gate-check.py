#!/usr/bin/env python3
"""Exercise merge-gate.sh against real Git objects in a disposable bare repository (M5a repair, F1/F4).

python3 merge-gate-check.py SOURCE_REPO CURRENT_HEAD [--offline]

SOURCE_REPO must contain the PR #64 history. A bare copy is placed under a temporary
directory at .../Prism-Clinical/prism-graphql.git so the identity check applies, and the
synthetic commits are created only there. Nothing is pushed anywhere else. The CI cases read
public GitHub API data for 9eb14ef (skipped with --offline). Exit 0 only if every case gives
its expected exit status and message.
"""
import json, os, subprocess, sys, tempfile, urllib.request

GATE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'merge-gate.sh')
MAIN = '16a2ffdc943d7c0566b4970ddba02b74435d77ba'
V = '9eb14efca9c1bf6a20a581497c8fc67d2c591b16'
DOCS = '5420f7d4c9bc6c991490bdf911421f9c1a445136'
BR = 'docs/pathway-language-direction'
API = 'https://api.github.com/repos/Prism-Clinical/prism-graphql'

src, cur = sys.argv[1], sys.argv[2]
offline = '--offline' in sys.argv
tmp = tempfile.mkdtemp(prefix='m5a-gate-')
if os.path.realpath(tmp).startswith(os.path.realpath(src) + os.sep):
    sys.exit('refusing: temporary directory is inside the source repository')
bare = os.path.join(tmp, 'Prism-Clinical', 'prism-graphql.git')
work = os.path.join(tmp, 'work')

def git(*a, gd=bare, env=None, inp=None):
    return subprocess.run(['git', '--git-dir', gd, *a], check=True, capture_output=True, text=True,
                          env={**os.environ, **(env or {})}, input=inp).stdout.strip()

subprocess.run(['git', 'clone', '-q', '--bare', src, bare], check=True)
cur = git('rev-parse', cur)
for c in (MAIN, V, DOCS, cur):
    git('cat-file', '-e', c + '^{commit}')
subprocess.run(['git', 'clone', '-q', bare, work], check=True)
ENV = {'GIT_AUTHOR_NAME': 'sim', 'GIT_AUTHOR_EMAIL': 'sim@example.invalid',
       'GIT_COMMITTER_NAME': 'sim', 'GIT_COMMITTER_EMAIL': 'sim@example.invalid'}

def mk(parent, files, msg='sim'):
    """Commit on top of `parent` with the given {path: content} changes (bare repo, temporary index)."""
    idx = {'GIT_INDEX_FILE': os.path.join(tmp, 'index'), **ENV}
    git('read-tree', parent, env=idx)
    for p, content in files.items():
        blob = git('hash-object', '-w', '--stdin', inp=content)
        git('update-index', '--add', '--cacheinfo', f'100644,{blob},{p}', env=idx)
    return git('commit-tree', git('write-tree', env=idx), '-p', parent, '-m', msg, env=ENV)

def refs(main, head):
    git('update-ref', 'refs/heads/main', main)
    git('update-ref', f'refs/heads/{BR}', head)

def gate(*a):
    r = subprocess.run(['bash', GATE, *a], capture_output=True, text=True)
    return r.returncode, r.stdout + r.stderr

def tree_of(out):
    return next((l[2:] for l in out.splitlines() if l.startswith('T=')), None)

results = []
def case(cid, desc, args, exp, needle):
    rc, out = gate(*args)
    ok = rc == exp and needle in out
    results.append(ok)
    print(f"{'PASS' if ok else 'FAIL'} {cid}: {desc} -> exit {rc} (expected {exp}, '{needle}')")
    if not ok:
        print('   ' + out.replace('\n', '\n   ')[-1500:])
    return out

# ---- pre: merge identity -------------------------------------------------------------------------
refs(MAIN, V)
o = case('G1', 'original candidate 9eb14ef, main unchanged', ['pre', work, MAIN, V, V], 0, 'RESULT pre: CONTINUE')
assert tree_of(o) == git('rev-parse', V + '^{tree}')
refs(MAIN, DOCS)
o = case('G2', 'reviewed documentation-updated candidate 5420f7d (static-tree rule would fail here)',
         ['pre', work, MAIN, DOCS, V], 0, 'drift DOC')
T_DOCS = tree_of(o)
assert T_DOCS == 'c13b1456241875e063847b5d5ac9f37bf359dbb9' != '132645716a605472a520b6cc240706a458caa17e'
refs(MAIN, cur)
o = case('G3', f'current candidate {cur[:7]}', ['pre', work, MAIN, cur, V], 0, 'RESULT pre: CONTINUE')
T_CUR = tree_of(o)
adv = mk(MAIN, {'apps/zz-unrelated.txt': 'unrelated main change\n'}, 'unrelated main change')
refs(adv, cur)
o = case('G4', 'main advanced with an unrelated change', ['pre', work, adv, cur, V], 2, 'PAUSE-ITEM main advanced')
assert tree_of(o) not in (None, T_CUR)
moved = mk(cur, {'docs/superpowers/records/pathway-language/merge-readiness/TRACKER.md': 'x\n'}, 'unexpected')
refs(MAIN, moved)
case('G5', 'PR head moved after authorization (old H supplied)', ['pre', work, MAIN, cur, V], 1, 'the head moved')
script = mk(cur, {'docs/superpowers/records/pathway-language/merge-readiness/artifacts/M4/regen.py': 'print(1)\n'}, 'verifier')
refs(MAIN, script)
case('G6', 'changed verification script under merge-readiness/', ['pre', work, MAIN, script, V], 2, 'drift SCRIPT')
impl = mk(cur, {'libs/pathway-language/src/index.ts': 'export {};\n'}, 'impl')
refs(MAIN, impl)
case('G7', 'unreviewed implementation change', ['pre', work, MAIN, impl, V], 1, 'drift OTHER')
both = mk(script, {'libs/pathway-language/src/index.ts': 'export {};\n'}, 'impl after script')
refs(MAIN, both)
case('G8', 'script then implementation change (stop is not downgraded to pause)', ['pre', work, MAIN, both, V], 1, 'RESULT pre: STOP')
conflict = mk(MAIN, {'libs/pathway-language/README.md': 'conflicting main content\n'}, 'conflict')
refs(conflict, cur)
case('G9', 'main adds a conflicting file: merge-tree fails', ['pre', work, conflict, cur, V], 1, 'merge-tree --write-tree B H failed')
refs(adv, cur)
case('G10', 'stale B: main moved after B was recorded', ['pre', work, MAIN, cur, V], 1, 'main moved since B')
case('G11', 'abbreviated SHA rejected', ['pre', work, MAIN[:7], cur, V], 1, 'full 40-hex')
refs(MAIN, cur)
subprocess.run(['git', '-C', work, 'remote', 'set-url', 'origin', os.path.join(tmp, 'other', 'fork.git')], check=True)
case('G12', 'wrong repository identity', ['pre', work, MAIN, cur, V], 1, 'not Prism-Clinical/prism-graphql')
subprocess.run(['git', '-C', work, 'remote', 'set-url', 'origin', bare], check=True)

# ---- post: the actual merge commit ---------------------------------------------------------------
M = git('commit-tree', T_CUR, '-p', MAIN, '-p', cur, '-m', 'Merge pull request #64', env=ENV)
refs(M, cur)
case('P1', 'correct merge commit', ['post', work, MAIN, cur, T_CUR, M], 0, 'RESULT post: CONTINUE')
later = mk(M, {'apps/zz-later.txt': 'later\n'}, 'later unrelated main commit')
refs(later, cur)
case('P2', 'later main commit after the correct merge', ['post', work, MAIN, cur, T_CUR, M], 0, 'later commits on main after M (informational, not checked against T): 1')
bad_tree = git('commit-tree', git('rev-parse', cur + '^{tree}') if T_CUR != git('rev-parse', cur + '^{tree}') else T_DOCS,
               '-p', MAIN, '-p', cur, '-m', 'wrong tree', env=ENV)
refs(bad_tree, cur)
case('P3', 'merge commit with an incorrect tree', ['post', work, MAIN, cur, T_CUR, bad_tree], 1, "M's tree is")
squash = git('commit-tree', T_CUR, '-p', MAIN, '-m', 'squash', env=ENV)
refs(squash, cur)
case('P4', 'squash (single parent) instead of a merge commit', ['post', work, MAIN, cur, T_CUR, squash], 1, 'expected exactly B H')
swapped = git('commit-tree', T_CUR, '-p', cur, '-p', MAIN, '-m', 'swapped', env=ENV)
refs(swapped, cur)
case('P5', 'merge commit with swapped parents', ['post', work, MAIN, cur, T_CUR, swapped], 1, 'expected exactly B H')
other = git('commit-tree', git('rev-parse', moved + '^{tree}'), '-p', MAIN, '-p', moved, '-m', 'merged a different head', env=ENV)
refs(other, moved)
case('P6', 'GitHub merged a different head', ['post', work, MAIN, cur, T_CUR, other], 1, 'expected exactly B H')
refs(MAIN, cur)
case('P7', 'M not on main', ['post', work, MAIN, cur, T_CUR, M], 1, 'is not on origin/main')

# ---- rollback: the documented revert commands (rollback.md §4), without clone, push or PR ------
block = open(os.path.join(os.path.dirname(GATE), 'rollback.md')).read().split('```bash\n', 1)[1].split('```', 1)[0]
lines, skip = [], False
for l in block.splitlines():
    if skip: skip = l.endswith('\\'); continue
    if l.startswith(('git clone', 'git -C "$R" push', 'gh pr create')): skip = l.endswith('\\'); continue
    lines.append(l)
def rollback(cid, desc, main_tip, exp_ok, needle=''):
    rwork = os.path.join(tmp, 'rb-' + cid)
    subprocess.run(['git', 'clone', '-q', bare, rwork], check=True)
    refs(main_tip, cur)
    script = '\n'.join(lines).replace('R="$HOME/rollback/prism-graphql"', f'R="{rwork}"').replace('M=""', f'M="{M}"', 1)
    r = subprocess.run(['bash', '-c', script], capture_output=True, text=True, env={**os.environ, **ENV})
    out = r.stdout + r.stderr
    ok = (r.returncode == 0) == exp_ok and needle in out
    if ok and exp_ok:   # the revert commit removes exactly the merged files and keeps the later change
        top = subprocess.run(['git', '-C', rwork, 'rev-parse', 'HEAD^{tree}'], capture_output=True, text=True).stdout.strip()
        want = subprocess.run(['git', '-C', rwork, 'rev-parse', main_tip + '^{tree}'], capture_output=True, text=True).stdout.strip()
        files = subprocess.run(['git', '-C', rwork, 'ls-tree', '-r', '--name-only', 'HEAD'], capture_output=True, text=True).stdout
        ok = 'apps/zz-later.txt' in files and 'libs/pathway-language/package.json' not in files and top != want
    results.append(ok)
    print(f"{'PASS' if ok else 'FAIL'} {cid}: {desc} -> exit {r.returncode}")
    if not ok: print('   ' + out[-1500:].replace('\n', '\n   '))
rollback('R1', 'revert after a later unrelated main commit (later change kept, PPL files removed)', later, True)
ppl_later = mk(M, {'libs/pathway-language/package.json': '{}\n'}, 'later commit edits a PPL file')
rollback('R2', 'revert conflicts with a later PPL edit: procedure stops', ppl_later, False, 'CONFLICT')

# ---- ci: check evaluation on public data for 9eb14ef ---------------------------------------------
if not offline:
    def get(u):
        with urllib.request.urlopen(urllib.request.Request(API + u, headers={'User-Agent': 'm5a-gate-check'})) as r:
            return json.load(r)
    runs = get(f'/commits/{V}/check-runs?per_page=100')
    gen = get('/actions/runs/49342870338/jobs')      # CI - Pull Request at 9eb14ef
    ref = get('/actions/runs/36431549099/jobs')      # CI - Pull Request at main 16a2ffd
    def ci(cid, desc, runs_, gen_, exp, needle):
        d = os.path.join(tmp, cid); os.makedirs(d)
        for n, v in (('runs', runs_), ('gen', gen_), ('ref', ref)):
            json.dump(v, open(os.path.join(d, n + '.json'), 'w'))
        case(cid, desc, ['ci', V, *(os.path.join(d, n + '.json') for n in ('runs', 'gen', 'ref'))], exp, needle)
    def edit(fn):
        r = json.loads(json.dumps(runs)); fn(r['check_runs']); return r
    def setc(name, **kv):
        return lambda cr: [c.update(kv) for c in cr if c['name'] == name]
    ci('C1', 'all PPL success; general CI fails at the same job/step as main', runs, gen, 2, 'same job/step as the main reference run')
    ci('C2', 'PPL gate missing', edit(lambda cr: cr.__setitem__(slice(None), [c for c in cr if c['name'] != 'PPL gate'])), gen, 1, "missing required PPL check 'PPL gate'")
    ci('C3', 'PPL package (Node 22) failed', edit(setc('PPL package (Node 22)', conclusion='failure')), gen, 1, 'PPL check')
    ci('C4', 'PPL conformance pending', edit(setc('PPL conformance, programs and whitespace', status='in_progress', conclusion=None)), gen, 1, 'in_progress')
    ci('C5', 'stale check run for another SHA', edit(setc('PPL gate', head_sha=MAIN)), gen, 1, 'not H')
    g2 = json.loads(json.dumps(gen))
    for j in g2['jobs']:
        if j['name'] == 'build':
            for s in j['steps']:
                if s['name'] == 'Build all services': s['conclusion'] = 'success'
                if s['name'] == 'Run health checks': s['conclusion'] = 'failure'
    ci('C6', 'new failure in the same general build job (different step)', runs, g2, 1, 'new or changed failure')
    ci('C7', 'lint now fails', edit(setc('lint', conclusion='failure')), gen, 1, "general CI 'lint'")
    ci('C8', 'PPL gate skipped', edit(setc('PPL gate', conclusion='skipped')), gen, 1, 'completed/skipped')
    g3 = json.loads(json.dumps(gen))
    for j in g3['jobs']:
        if j['name'] in ('build', 'ci-complete'):
            j['conclusion'] = 'success'; [s.update(conclusion='success') for s in j['steps'] if s['conclusion'] == 'failure']
    ci('C9', 'all checks succeed', edit(lambda cr: [c.update(conclusion='success') for c in cr]), g3, 0, 'RESULT ci: CONTINUE')

print(f"{sum(results)}/{len(results)} cases as expected; temporary directory {tmp}")
sys.exit(0 if all(results) else 1)
