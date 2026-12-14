#!/usr/bin/env python3
"""Exercise merge-gate.sh against real Git objects in a disposable bare repository (M5a repair, F1/F4).

python3 merge-gate-check.py SOURCE_REPO CURRENT_HEAD [--offline] [--gate PATH]

CURRENT_HEAD must contain the two M5a procedure scripts (45fcc00 or later); case G3 requires the gate to pause
on exactly those two SCRIPT entries. --gate runs the cases against another copy of merge-gate.sh (mutation checks).

SOURCE_REPO must contain the PR #64 history. A bare copy is placed under a temporary
directory at .../Prism-Clinical/prism-graphql.git so the identity check applies, and the
synthetic commits are created only there. Nothing is pushed anywhere else. The CI cases read
public GitHub API data for 9eb14ef (skipped with --offline). Exit 0 only if every case gives
its expected exit status and message.
"""
import json, os, shutil, subprocess, sys, tempfile, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
GATE = os.path.abspath(sys.argv[sys.argv.index('--gate') + 1]) if '--gate' in sys.argv else os.path.join(HERE, 'merge-gate.sh')
MAIN = '16a2ffdc943d7c0566b4970ddba02b74435d77ba'
V = '9eb14efca9c1bf6a20a581497c8fc67d2c591b16'
DOCS = '5420f7d4c9bc6c991490bdf911421f9c1a445136'
DOCS2 = 'a48a20b64e59513da26608d80ba2461a5e6257e1'   # last head whose drift from V is documentation only
MRA = 'docs/superpowers/records/pathway-language/merge-readiness/artifacts/'
# Fixed list (not derived from gate output): the only scripts added after V, pending independent review of their blobs.
EXPECTED_SCRIPTS = sorted(['A\t' + MRA + 'M5a/merge-gate-check.py', 'A\t' + MRA + 'M5a/merge-gate.sh'])
BR = 'docs/pathway-language-direction'
HISTORY0 = '469463066a89de3f2df634ecdbdd11c1004a1e36'   # first historical commit the gate checks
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
for c in (MAIN, V, DOCS, DOCS2, cur):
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
    if head is None: git('update-ref', '-d', f'refs/heads/{BR}')   # simulated source-branch deletion (disposable copy only)
    else: git('update-ref', f'refs/heads/{BR}', head)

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
refs(MAIN, DOCS2)
case('G3a', 'documentation-only candidate a48a20b (historical control)', ['pre', work, MAIN, DOCS2, V], 0, 'RESULT pre: CONTINUE')

def exact_current(out, rc, B, H):
    """Problems with a pre-merge result for the current head; empty means exactly the expected pause."""
    T = git('merge-tree', '--write-tree', B, H)                       # computed here, not read from the gate
    inv = git('diff', '--shortstat', B, T)
    n = len(git('diff', '--name-only', B, T).splitlines())
    lines = out.splitlines()
    scripts = sorted(l.split('drift SCRIPT ', 1)[1].split(' (', 1)[0].replace(' ', '\t', 1) for l in lines if 'drift SCRIPT ' in l)
    other = [l for l in lines if (l.startswith(('PAUSE-ITEM', 'STOP-ITEM', 'STOP')) and 'drift SCRIPT ' not in l) or 'drift OTHER' in l]
    probs = []
    if rc != 2: probs.append(f'exit {rc}, expected 2')
    if 'RESULT pre: PAUSE' not in lines: probs.append('no RESULT pre: PAUSE')
    if scripts != EXPECTED_SCRIPTS: probs.append(f'SCRIPT entries {scripts} != {EXPECTED_SCRIPTS}')
    if other: probs.append(f'unexpected items {other}')
    for k, v in (('B', B), ('H', H), ('T', T)):
        if f'{k}={v}' not in lines: probs.append(f'{k} line missing or wrong (expected {v})')
    if f'inventory B..T: {n} paths;  {inv}' not in lines: probs.append(f'inventory line != {n} paths; {inv}')
    return probs, T

def exact_case(cid, desc, B, H, expect_problems):
    rc, out = gate('pre', work, B, H, V)
    probs, T = exact_current(out, rc, B, H)
    ok = bool(probs) == expect_problems
    results.append(ok)
    print(f"{'PASS' if ok else 'FAIL'} {cid}: {desc} -> exit {rc}; {'rejected: ' + '; '.join(probs) if probs else 'exact expected pause'}")
    if not ok: print('   ' + out.replace('\n', '\n   ')[-1500:])
    return T

refs(MAIN, cur)
T_CUR = exact_case('G3', f'current candidate {cur[:7]}: exactly the two expected SCRIPT pauses, independent T and inventory', MAIN, cur, False)
extra = mk(cur, {MRA + 'M5a/extra-check.sh': 'echo extra\n'}, 'additional unreviewed script')
refs(MAIN, extra)
exact_case('G13', 'harness rejects an additional unreviewed script', MAIN, extra, True)
implc = mk(cur, {'libs/pathway-language/src/index.ts': 'export {};\n'}, 'impl')
refs(MAIN, implc)
exact_case('G14', 'harness rejects an unexpected implementation change', MAIN, implc, True)
refs(MAIN, cur)
rc_, out_ = gate('pre', work, MAIN, cur, V)
bad = out_.replace('T=' + T_CUR, 'T=' + '0' * 40)
ok_ = bool(exact_current(bad, rc_, MAIN, cur)[0]); results.append(ok_)
print(f"{'PASS' if ok_ else 'FAIL'} G15: harness rejects a mismatched merge tree in the gate output")
refs(MAIN, None)
case('G16', 'source branch missing before merging', ['pre', work, MAIN, cur, V], 1, 'STOP [unavailable]: could not fetch the source branch')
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
case('P1', 'correct merge commit, source branch retained', ['post', work, MAIN, cur, T_CUR, M], 0, 'RESULT post: CONTINUE')
refs(M, None)
case('P8', 'correct merge, source branch deleted', ['post', work, MAIN, cur, T_CUR, M], 0, 'RESULT post: CONTINUE')
refs(M, mk(cur, {MRA + 'M5a/after.md': 'after\n'}, 'branch advanced after merge'))
case('P10', 'correct merge, source branch advanced after merging', ['post', work, MAIN, cur, T_CUR, M], 0, 'RESULT post: CONTINUE')
refs(M, cur)
later = mk(M, {'apps/zz-later.txt': 'later\n'}, 'later unrelated main commit')
refs(later, cur)
case('P2', 'later main commit after the correct merge', ['post', work, MAIN, cur, T_CUR, M], 0, 'later commits on main after M (informational, not checked against T): 1')
refs(later, None)
case('P9', 'correct merge, source branch deleted, later unrelated main commit', ['post', work, MAIN, cur, T_CUR, M], 0, 'later commits on main after M (informational, not checked against T): 1')
bad_tree = git('commit-tree', git('rev-parse', cur + '^{tree}') if T_CUR != git('rev-parse', cur + '^{tree}') else T_DOCS,
               '-p', MAIN, '-p', cur, '-m', 'wrong tree', env=ENV)
refs(bad_tree, cur)
case('P3', 'merge commit with an incorrect tree', ['post', work, MAIN, cur, T_CUR, bad_tree], 1, "STOP [incorrect merge]: M's tree is")
refs(bad_tree, None)
case('P11', 'source branch deleted, incorrect merge tree', ['post', work, MAIN, cur, T_CUR, bad_tree], 1, "STOP [incorrect merge]: M's tree is")
squash = git('commit-tree', T_CUR, '-p', MAIN, '-m', 'squash', env=ENV)
refs(squash, cur)
case('P4', 'squash (single parent) instead of a merge commit', ['post', work, MAIN, cur, T_CUR, squash], 1, 'expected exactly B H')
swapped = git('commit-tree', T_CUR, '-p', cur, '-p', MAIN, '-m', 'swapped', env=ENV)
refs(swapped, cur)
case('P5', 'merge commit with swapped parents', ['post', work, MAIN, cur, T_CUR, swapped], 1, 'STOP [incorrect merge]: M\'s parents')
refs(swapped, None)
case('P12', 'source branch deleted, incorrect merge parents', ['post', work, MAIN, cur, T_CUR, swapped], 1, 'STOP [incorrect merge]: M\'s parents')
other = git('commit-tree', git('rev-parse', moved + '^{tree}'), '-p', MAIN, '-p', moved, '-m', 'merged a different head', env=ENV)
refs(other, moved)
case('P6', 'GitHub merged a different head', ['post', work, MAIN, cur, T_CUR, other], 1, 'expected exactly B H')
refs(MAIN, cur)
case('P7', 'M not on main', ['post', work, MAIN, cur, T_CUR, M], 1, 'not reachable from the fetched origin/main')
refs(MAIN, None)
case('P13', 'source branch deleted, M absent from main', ['post', work, MAIN, cur, T_CUR, M], 1, 'STOP [unavailable]: M=')
refs(M, cur)
gone = os.path.join(tmp, 'gone', 'Prism-Clinical', 'prism-graphql.git')   # matches the identity rule, does not exist
subprocess.run(['git', '-C', work, 'remote', 'set-url', 'origin', gone], check=True)
case('P14', 'main cannot be fetched (post)', ['post', work, MAIN, cur, T_CUR, M], 1, 'STOP [unavailable]: could not fetch main')
case('G17', 'main cannot be fetched (pre)', ['pre', work, MAIN, cur, V], 1, 'STOP [unavailable]: could not fetch main')
subprocess.run(['git', '-C', work, 'remote', 'set-url', 'origin', bare], check=True)

# Git command failures (re-review 2): a wrapper first on PATH fails one exact git invocation and
# delegates everything else to the real git. Each case checks the fault fired at that invocation.
wbin = os.path.join(tmp, 'wrapbin'); os.makedirs(wbin)
flog = os.path.join(tmp, 'fault.log')
with open(os.path.join(wbin, 'git'), 'w') as f:
    f.write('#!/bin/bash\nif [ -n "${FAULT:-}" ] && [[ " $* " == *" $FAULT "* ]]; then echo "$*" >> "$FAULT_LOG"; exit "${FAULT_EXIT:-128}"; fi\n'
            f'exec {shutil.which("git")} "$@"\n')
os.chmod(os.path.join(wbin, 'git'), 0o755)

def fault_case(cid, desc, args, fault, fault_exit=128, exp=1, needle='STOP [unavailable]: git '):
    open(flog, 'w').close()
    env = {**os.environ, 'PATH': wbin + os.pathsep + os.environ['PATH'], 'FAULT': fault, 'FAULT_LOG': flog, 'FAULT_EXIT': str(fault_exit)}
    r = subprocess.run(['bash', GATE, *args], capture_output=True, text=True, env=env)
    out, rc = r.stdout + r.stderr, r.returncode
    fired = open(flog).read().splitlines()
    probs = []
    if fault and len(fired) != 1: probs.append(f'fault fired {len(fired)} times, expected once')
    if not fault and fired: probs.append('fault fired with injection disabled')
    if rc != exp: probs.append(f'exit {rc}, expected {exp}')
    if needle not in out: probs.append(f'missing {needle!r}')
    if needle.startswith('STOP [unavailable]'):
        line = out.split('STOP [unavailable]', 1)[-1].split('\n')[0]
        if ' '.join(fault.split()[:2]) not in line: probs.append('stop does not name the failed operation')
        verdicts = '\n'.join(l for l in out.splitlines() if l.startswith(('STOP', 'RESULT'))).lower()   # not drift paths such as rollback.md
        for bad in ('STOP [incorrect merge]', 'RESULT pre: CONTINUE', 'RESULT post: CONTINUE', 'rollback', 'roll back'):
            if bad.lower() in verdicts: probs.append(f'verdict contains {bad!r}')
    results.append(not probs)
    print(f"{'PASS' if not probs else 'FAIL'} {cid}: {desc} -> exit {rc}, fault fired {len(fired)}x{'; ' + '; '.join(probs) if probs else ''}")
    if probs: print('   ' + out.replace('\n', '\n   ')[-1200:])

POST = ['post', work, MAIN, cur, T_CUR, M]
refs(M, None)
fault_case('E0', 'post control: wrapper on PATH, injection disabled', POST, '', exp=0, needle='RESULT post: CONTINUE')
fault_case('E1', 'post: historical ancestry command exits 128', POST, f'merge-base --is-ancestor {HISTORY0} {M}')
fault_case('E2', 'post: historical ancestry genuinely negative (git exits 1)', POST, f'merge-base --is-ancestor {HISTORY0} {M}',
           fault_exit=1, needle=f'STOP [incorrect merge]: historical commit {HISTORY0} is not reachable from M')
fault_case('E3', 'post: git diff --shortstat B M exits 128', POST, f'diff --shortstat {MAIN} {M}')
fault_case('E4', 'post: changed-file count (git diff --name-only B M) exits 128', POST, f'diff --name-only {MAIN} {M}')
fault_case('E5', 'post: informational revision count exits 128', POST, f'rev-list --count {M}..origin/main')
fault_case('E6', 'post: M-on-main ancestry command exits 128', POST, f'merge-base --is-ancestor {M} origin/main')
PRE = ['pre', work, MAIN, cur, V]
refs(MAIN, cur)
fault_case('E7', 'pre control: wrapper on PATH, injection disabled', PRE, '', exp=2, needle='RESULT pre: PAUSE')
fault_case('E8', 'pre: git diff --shortstat B T exits 128', PRE, f'diff --shortstat {MAIN} {T_CUR}')
fault_case('E9', 'pre: ancestry command V..H exits 128', PRE, f'merge-base --is-ancestor {V} {cur}')
fault_case('E10', 'pre: ancestry V..H genuinely negative (git exits 1) still stops', PRE, f'merge-base --is-ancestor {V} {cur}',
           fault_exit=1, needle=f'STOP: V={V} (verified head) is not an ancestor of H')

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
