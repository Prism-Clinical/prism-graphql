#!/usr/bin/env python3
"""Regression checks for the R6 protected-input guard (M4-F1). EXPERIMENTAL, NONCLINICAL.

Runs the real R6/trial.js, end to end, in disposable clones of a commit of this repository (default: HEAD).
Each case perturbs one clone and checks the trial's exit status and its PROBLEM lines. Nothing in the
developer's checkout is written: clones, the dependency install and all hooks live in a fresh temporary
directory outside the repository (refused otherwise), and the source repository is only read.

usage: guard-check.py <node-bin-dir> [--commit REV] [--trial PATH] [--mutations] [--jobs N]
  --trial PATH   trial.js under test, copied over R6/trial.js in every clone (default: the commit's own)
  --mutations    also run each deliberate fault (a copy of trial.js with one safeguard removed); every
                 fault must make at least one case fail
Exit 0 if every case (and, with --mutations, every fault) behaves as required."""
import os, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
args = sys.argv[1:]
NB = os.path.abspath(args[0])
opt = lambda k, d=None: args[args.index(k) + 1] if k in args else d
JOBS = int(opt('--jobs', '6'))
REPO = subprocess.run(['git', '-C', HERE, 'rev-parse', '--show-toplevel'], capture_output=True, text=True, check=True).stdout.strip()
COMMIT = subprocess.run(['git', '-C', REPO, 'rev-parse', opt('--commit', 'HEAD')], capture_output=True, text=True, check=True).stdout.strip()
L = 'docs/superpowers/records/pathway-language'
A = f'{L}/provider-assessment-loop/artifacts'
TRIAL = f'{A}/R6/trial.js'
REAL_GIT = shutil.which('git')

def outside_repo(d):
    d = os.path.realpath(d)
    if d == os.path.realpath(REPO) or d.startswith(os.path.realpath(REPO) + os.sep):
        sys.exit(f'refusing to operate inside the working repository: {d}')
    return d

B = 'PROBLEM before: protected inputs differ from 0473d49'
AF = 'PROBLEM after: protected inputs differ from 0473d49'
PRE = 'differ from the pre-execution commit a7c484a'
OK = 'R6: 52 runner calls; 8 prediction mismatches (0 unexplained); 0 stale explanations; 0 problems.'

def edit(p, s='x'): return ('append', p, s)
CORPUS_README, TRY_README = f'{L}/corpus/README.md', 'libs/pathway-language/try/README.md'
PROG = f'{L}/programs/examples/PPL-01.json'
# name, [steps], env-kind, expected exit, must contain, must not contain
CASES = [
    ('P1 unmodified checkout', [], None, 0, [OK], [B, AF]),
    ('P2 corpus/README.md edited', [edit(CORPUS_README)], None, 0, [OK], [B, AF]),
    ('P3 try/README.md edited', [edit(TRY_README)], None, 0, [OK], [B, AF]),
    ('P4 both permitted READMEs edited', [edit(CORPUS_README), edit(TRY_README)], None, 0, [OK], [B, AF]),
    ('N1 corpus document, one byte', [edit(f'{L}/corpus/GERD-Pregnancy-Care-Pathway.txt')], None, 1, [B, AF], []),
    ('N2 program changed', [edit(PROG)], None, 1, [B, AF], []),
    ('N3 protected try scenario changed', [edit('libs/pathway-language/try/gerd/scenarios/affirmed.json', ' ')], None, 1, [B, AF], []),
    ('N4 R6 scenario changed (pre-execution set)', [edit(f'{A}/R6/scenarios/gerd/affirmed.json', ' ')], None, 1, ['PROBLEM before: predictions/companions/scenarios/mapping ' + PRE], [B, AF]),
    ('N5 R1 input changed', [edit(f'{A}/R1/check.js', '\n')], None, 1, [B, AF], []),
    ('N6 A1 input changed', [edit(f'{A}/A1/uti-synthetic.ppl.json', ' ')], None, 1, [B, AF], []),
    ('N7 other protected README (programs/)', [edit(f'{L}/programs/README.md')], None, 1, [B, AF], []),
    ('N8 other protected README (try/assess/)', [edit('libs/pathway-language/try/assess/README.md')], None, 1, [B, AF], []),
    ('N9 untracked file in protected dir', [('write', f'{L}/programs/stray.json', '{}\n')], None, 1, [B, AF], []),
    ('N10 newly tracked file in protected dir', [('write', 'libs/pathway-language/try/new-input.json', '{}\n'), ('git', 'add', 'libs/pathway-language/try/new-input.json')], None, 1, [B, AF], []),
    ('N11 protected input deleted', [('delete', f'{L}/programs/examples/PPL-02.json')], None, 1, [B, AF], []),
    ('N12 protected input renamed', [('git', 'mv', f'{A}/A1/uti-synthetic.ppl.json', f'{A}/A1/renamed.ppl.json')], None, 1, [B, AF], []),
    ('N13 permitted README + prohibited edit', [edit(CORPUS_README), edit(TRY_README), edit(PROG)], None, 1, [B, AF], []),
    ('N14 baseline commit unavailable (shallow)', [], 'shallow', 1, [B, AF], []),
    ('N15 git not executable', [], 'nogit', 1, [B, AF], []),
    ('N16 untracked-file listing fails', [], 'lsfail', 1, [B, AF], []),
    ('N17 protected input modified during execution', [], 'midrun', 1, [AF], [B]),
    # M4-F1 review F1: names are compared exactly, so a permitted README replaced by a directory is rejected
    ('N18 corpus/README.md replaced by a directory with a tracked file', [('todir', CORPUS_README, 'new.json')], None, 1, [B, AF], []),
    ('N19 try/README.md replaced by a directory with a tracked file', [('todir', TRY_README, 'new.json')], None, 1, [B, AF], []),
    ('N20 tracked file whose name begins with README.md', [('write', CORPUS_README + '.bak', 'x\n'), ('git', 'add', '--', CORPUS_README + '.bak')], None, 1, [B, AF], []),
    ('N21 nested tracked descendant under a replacement README directory', [('todir', TRY_README, 'sub/deep/new.json')], None, 1, [B, AF], []),
    ('N22 tracked name with a trailing space (README.md )', [('write', CORPUS_README + ' ', 'x\n'), ('git', 'add', '--', CORPUS_README + ' ')], None, 1, [B, AF], []),
    ('N23 tracked name ending in a newline (README.md\\n)', [('write', CORPUS_README + '\n', 'x\n'), ('git', 'add', '--', CORPUS_README + '\n')], None, 1, [B, AF], []),
    ('N24 permitted README edit + tracked descendant of the other README', [edit(CORPUS_README), ('todir', TRY_README, 'new.json')], None, 1, [B, AF], []),
]

# Each fault removes exactly one safeguard from trial.js (pattern must occur exactly once).
MUTATIONS = [
    # the eight original intents (patterns updated for the exact-name comparison)
    ('restore original broad guard', [('changed.every((f) => allowed.has(f))', 'changed.length === 0')]),
    ('ignore all README files', [('allowed.has(f)', "/(^|\\/)README\\.md$/.test(f)")]),
    ('disable tracked-input checking', [('return changed !== null && changed.every((f) => allowed.has(f)) && u.status', 'return true && u.status')]),
    ('disable untracked-file checking', [("u.stdout.trim() === ''; // any", "true; // any")]),
    ('disable post-execution check', [("\ncheckProtected('after');", '\n')]),
    ('disable pre-execution check', [("\ncheckProtected('before');", '\n')]),
    ('treat failed git comparison as success', [("r.stdout.split('\\0').slice(0, -1) : null", "r.stdout.split('\\0').slice(0, -1) : []")]),
    ('ignore untracked-listing failure', [('u.status === 0 && u.stdout', 'u.stdout')]),
    # review F1 faults
    ('restore exclusion-pathspec implementation (590d67b)', [(
        "  const allowed = new Set(exempt);\n  const r = spawnSync('git', ['-C', REPO, 'diff', '--no-renames', '--name-only', '-z', commit, '--', ...paths], { encoding: 'utf8' });\n  const changed = r.status === 0 ? r.stdout.split('\\0').slice(0, -1) : null;\n",
        "  const r = spawnSync('git', ['-C', REPO, 'diff', '--quiet', commit, '--', ...paths, ...exempt.map((p) => `:(top,literal,exclude)${p}`)]);\n"),
        ('return changed !== null && changed.every((f) => allowed.has(f)) && u.status', 'return r.status === 0 && u.status')]),
    ('prefix matching instead of equality', [('allowed.has(f)', 'exempt.some((e) => f.startsWith(e))')]),
    ('names split on whitespace and trimmed', [("r.stdout.split('\\0').slice(0, -1)", "r.stdout.split(/[\\0\\s]+/).map((f) => f.trim()).filter(Boolean)")]),
]


HOOK = r"""
const cp = require('child_process'), fs = require('fs'); const orig = cp.spawnSync;
cp.spawnSync = function (file, ...rest) { const r = orig.call(this, file, ...rest);
  const t = process.env.GUARD_CHECK_TARGET;
  if (t && String(file).endsWith('/tsc')) { fs.appendFileSync(t, 'x'); delete process.env.GUARD_CHECK_TARGET; }
  return r; };
"""

def sh(*a, **k): return subprocess.run(a, check=True, capture_output=True, text=True, **k)

def clone(src, dst, shallow=False):
    if shallow: sh('git', 'clone', '-q', '--depth', '1', f'file://{src}', dst)
    else: sh('git', 'clone', '-q', '--shared', '--no-checkout', src, dst); sh('git', '-C', dst, 'checkout', '-q', '--detach', COMMIT)
    return dst

def run_case(case, root, template, trial_src, label):
    name, steps, kind, want, has, hasnt = case
    c = outside_repo(os.path.join(root, f'{label}-{name.split()[0]}'))
    clone(template, c, shallow=(kind == 'shallow'))
    os.symlink(os.path.join(template, 'libs/pathway-language/node_modules'), os.path.join(c, 'libs/pathway-language/node_modules'))
    if trial_src: shutil.copyfile(trial_src, os.path.join(c, TRIAL))
    for st in steps:
        p = os.path.join(c, st[1]) if st[0] != 'git' else None
        if st[0] in ('append', 'delete', 'todir') and not os.path.isfile(p): raise SystemExit(f'{name}: {st[1]} does not exist')
        if st[0] == 'append': open(p, 'a').write(st[2])
        elif st[0] == 'write': open(p, 'w').write(st[2])
        elif st[0] == 'delete': os.unlink(p)
        elif st[0] == 'todir':
            body = open(p, 'rb').read(); os.unlink(p); q = os.path.join(p, st[2])
            os.makedirs(os.path.dirname(q)); open(q, 'wb').write(body); sh('git', '-C', c, 'add', '--', st[1])
        elif st[0] == 'git': sh('git', '-C', c, *st[1:])
    env = dict(os.environ, PATH=f'{NB}:/usr/bin:/bin')
    if kind == 'nogit': env['PATH'] = NB  # node for tsc's shebang; no git
    if kind == 'lsfail': env['PATH'] = f"{os.path.join(root, 'lsfail')}:{env['PATH']}"
    if kind == 'midrun': env.update(NODE_OPTIONS=f"--require={os.path.join(root, 'hook.cjs')}", GUARD_CHECK_TARGET=os.path.join(c, PROG))
    r = subprocess.run([os.path.join(NB, 'node'), os.path.join(c, TRIAL)], capture_output=True, text=True, env=env, timeout=600)
    out = r.stdout + r.stderr
    miss = [h for h in has if h not in out]; extra = [h for h in hasnt if h in out]
    ok = r.returncode == want and not miss and not extra
    crash = '\n    at ' in out or 'SyntaxError' in out  # an uncaught exception is not a guard verdict
    shutil.rmtree(c)
    return ok, crash, f"{'PASS' if ok else 'FAIL'}  {name}: exit {r.returncode} (want {want})" + (f'; missing {miss}' if miss else '') + (f'; unexpected {extra}' if extra else '') + ('; CRASHED' if crash else '')

def run_all(root, template, trial_src, label, quiet=False):
    with ThreadPoolExecutor(JOBS) as ex:
        res = list(ex.map(lambda c: run_case(c, root, template, trial_src, label), CASES))
    for _, _, line in res:
        if not quiet or line.startswith('FAIL'): print(('      ' if quiet else '') + line)
    return [(ok, crash) for ok, crash, _ in res]

def main():
    outside_repo(tempfile.gettempdir())
    root = outside_repo(tempfile.mkdtemp(prefix='m4f1-guard-check-'))
    try:
        template = clone(REPO, os.path.join(root, 'template'))
        env = dict(os.environ, PATH=f'{NB}:/usr/bin:/bin', npm_config_cache=os.path.join(root, 'npm-cache'))
        sh('npm', 'ci', '--prefix', os.path.join(template, 'libs/pathway-language'), '--no-audit', '--no-fund', env=env)
        open(os.path.join(root, 'hook.cjs'), 'w').write(HOOK)
        os.makedirs(os.path.join(root, 'lsfail'))
        g = os.path.join(root, 'lsfail', 'git')
        open(g, 'w').write(f'#!/bin/sh\nfor a in "$@"; do [ "$a" = ls-files ] && exit 128; done\nexec {REAL_GIT} "$@"\n'); os.chmod(g, 0o755)
        trial = os.path.abspath(opt('--trial')) if '--trial' in args else None
        print(f'commit {COMMIT}; node {sh(os.path.join(NB, "node"), "--version").stdout.strip()}; trial under test: {trial or "the commit" + chr(39) + "s R6/trial.js"}')
        res = [ok and not crash for ok, crash in run_all(root, template, trial, 'case')]
        print(f'cases: {sum(res)}/{len(res)} as required')
        bad = not all(res)
        if '--mutations' in args:
            src = open(trial or os.path.join(template, TRIAL)).read()
            for i, (name, subs) in enumerate(MUTATIONS):
                m = src
                if any(m.count(a) != 1 for a, _ in subs):
                    print(f'FAULT {name}: pattern not found exactly once'); bad = True; continue
                for a, b in subs: m = m.replace(a, b)
                mp = os.path.join(root, f'mutant{i}.js'); open(mp, 'w').write(m)
                r = run_all(root, template, mp, f'm{i}', quiet=True)
                # only a non-crashing failure counts as detection
                failed = [CASES[j][0].split()[0] for j, (ok, crash) in enumerate(r) if not ok and not crash]
                crashed = [CASES[j][0].split()[0] for j, (ok, crash) in enumerate(r) if crash]
                print(f"{'DETECTED' if failed else 'NOT DETECTED'}  fault '{name}': failing cases {failed}" + (f'; crashed (not counted) {crashed}' if crashed else ''))
                bad = bad or not failed
        print('OVERALL: PASS' if not bad else 'OVERALL: FAIL')
        return 1 if bad else 0
    finally:
        shutil.rmtree(root, ignore_errors=True)

if __name__ == '__main__':
    sys.exit(main())
