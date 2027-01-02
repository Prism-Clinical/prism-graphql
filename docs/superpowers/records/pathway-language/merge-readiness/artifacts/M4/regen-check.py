#!/usr/bin/env python3
"""Regression checks for regen.py (M4 repair, review F1). EXPERIMENTAL, NONCLINICAL.

Self-contained: builds a synthetic git repository in a fresh temporary directory, with tiny synthetic
stand-ins for the nine retained outputs and C1/lower-level.txt, and controlled stub generators at the six
generator paths. No retained artifact is read or written; every target directory is checked to be
outside the repository containing this script.

usage: regen-check.py <node-bin-dir> [--regen PATH] [--mutations]
  --regen PATH   verifier under test (default: regen.py next to this file)
  --mutations    also run each deliberate fault: a copy of the verifier with one safeguard removed must
                 make at least one regression case fail
Exit 0 if every case (and, with --mutations, every fault) behaves as required."""
import json, os, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
args = sys.argv[1:]
NB = args[0]
REGEN = args[args.index('--regen') + 1] if '--regen' in args else os.path.join(HERE, 'regen.py')
A = 'docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts'
DOC = 'npm run -s try:ppl --'
DIST = {'C1': 'node dist/try/try-ppl.js (after one build)', 'C2': 'node dist/try/try-ppl.js (after one successful build)'}
REPO = subprocess.run(['git', '-C', HERE, 'rev-parse', '--show-toplevel'], capture_output=True, text=True).stdout.strip()

def outside_repo(d):
    d = os.path.realpath(d)
    if REPO and (d == os.path.realpath(REPO) or d.startswith(os.path.realpath(REPO) + os.sep)):
        sys.exit(f'refusing to operate inside the working repository: {d}')
    return d

# Synthetic committed outputs: only the members the M1 §R3 rules read, plus a payload line.
FILES = {
    'C1/results.json': json.dumps({'summary': {'runner': DOC, 'total': 120}, 'payload': 'c1'}, indent=2),
    'C1/results.md': '# C1\n\nsynthetic\n',
    'C2/results.json': json.dumps({'summary': {'runner': DOC, 'total': 186}, 'payload': 'c2'}, indent=2),
    'C2/results.md': '# C2\n\nsynthetic\n\n',
    'R6/results.json': json.dumps({'trial': 'R6', 'node': 'v20.20.0', 'problems': []}, indent=2) + '\n',
    'R6/results.md': '# R6\n\nNode v20.20.0; 52 runner calls; synthetic.\n\nProblems: none\n',
    'R7/baseline.json': json.dumps({'node': 'v20.20.0', 'b': 1}, indent=2) + '\n',
    'R7/repair-checks.json': json.dumps({'node': 'v20.20.0', 'r': 1}, indent=2) + '\n',
    'C3/facilitator/dry-run-output.txt': 'synthetic transcript\n',
}
HIST = 'C1/lower-level.txt'
GENS = {'C1/verify.js': ['C1/results.json', 'C1/results.md'], 'C2/verify.js': ['C2/results.json', 'C2/results.md'],
        'R6/trial.js': ['R6/results.json', 'R6/results.md'], 'R7/baseline.js': ['R7/baseline.json'],
        'R7/repair-checks.js': ['R7/repair-checks.json'], 'C3/facilitator/dry-run.js': ['C3/facilitator/dry-run-output.txt']}

# One stub per generator. It re-creates its outputs from HEAD (with the running Node's version where the
# real generator records it; runner value per STUB_RUNNER), then applies STUB_ACTIONS for its own key:
# exit17 | signal | touchhist | skip:<file> | corrupt:<file> | node:<file> (write a wrong .node).
STUB = r"""
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const KEY = %(key)s, OUTS = %(outs)s, A = %(A)s, DIST = %(dist)s;
const AROOT = path.resolve(__dirname, %(up)s);
const acts = (process.env.STUB_ACTIONS || '').split(',').filter((x) => x.startsWith(KEY + '=')).map((x) => x.slice(KEY.length + 1));
for (const f of OUTS) {
  if (acts.includes('skip:' + f)) continue;
  let s = execFileSync('git', ['-C', AROOT, 'show', 'HEAD:' + A + '/' + f]).toString();
  if (/^R[67]\/.*\.json$/.test(f)) s = s.replace('"node": "v20.20.0"', '"node": "' + (acts.includes('node:' + f) ? 'v0.0.0' : process.version) + '"');
  if (f === 'R6/results.md') s = s.replace('Node v20.20.0;', 'Node ' + process.version + ';');
  const t = f.slice(0, 2);
  if (process.env.STUB_RUNNER === 'dist' && DIST[t] && f.endsWith('.json')) s = s.replace('"runner": "npm run -s try:ppl --"', '"runner": ' + JSON.stringify(DIST[t]));
  if (acts.includes('corrupt:' + f)) s += 'x';
  fs.writeFileSync(path.join(AROOT, f), s);
}
if (acts.includes('touchhist')) fs.appendFileSync(path.join(AROOT, 'C1/lower-level.txt'), 'x');
if (acts.includes('signal')) process.kill(process.pid, 'SIGKILL');
if (acts.includes('exit17')) process.exit(17);
"""

def git(d, *a): subprocess.run(['git', '-C', d, *a], check=True, capture_output=True)

def make_template(root):
    t = outside_repo(os.path.join(root, 'template'))
    for f, body in {**FILES, HIST: 'historical transcript\nTests: 336 passed, 336 total\n'}.items():
        p = os.path.join(t, A, f); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w').write(body)
    for g, outs in GENS.items():
        up = json.dumps('/'.join(['..'] * g.count('/')) or '.')
        open(os.path.join(t, A, g), 'w').write(STUB % {'key': json.dumps(g), 'outs': json.dumps(outs), 'A': json.dumps(A), 'dist': json.dumps(DIST), 'up': up})
    git(t, 'init', '-q'); git(t, 'add', '-A')
    git(t, '-c', 'user.name=m4-check', '-c', 'user.email=m4-check@localhost', 'commit', '-q', '-m', 'synthetic')
    return t

# name, mode, STUB_RUNNER, STUB_ACTIONS, pre-run tweak, expected exit, required output substrings
CASES = [
    ('success, matching outputs (doc; Node-version rules)', 'doc', '', '', None, 0, ['RESULT: PASS', '.node = v', 'line 3 prefix Node v']),
    ('success, permitted runner field (dist)', 'dist', 'dist', '', None, 0, ['RESULT: PASS', "summary.runner = 'node dist/try/try-ppl.js (after one build)'"]),
    ('matching outputs, then exit 17', 'doc', '', 'R7/baseline.js=exit17', None, 1, ['FAIL: R7/baseline.js: exit 17', 'RESULT: FAIL (1)']),
    ('matching outputs, then SIGKILL', 'doc', '', 'R7/baseline.js=signal', None, 1, ['FAIL: R7/baseline.js: terminated by signal 9', 'RESULT: FAIL (1)']),
    ('generator cannot start (directory absent)', 'doc', '', '', 'rmgen', 1, ['could not start', 'FAIL: C3/facilitator/dry-run.js: generator could not start', 'FAIL: C3/facilitator/dry-run-output.txt: not re-created', 'RESULT: FAIL (2)']),
    ('historical transcript modified during run', 'doc', '', 'R7/baseline.js=touchhist', None, 1, ['FAIL: C1/lower-level.txt after: differs from HEAD', 'RESULT: FAIL (1)']),
    ('historical transcript already different', 'doc', '', '', 'edithist', 1, ['FAIL: C1/lower-level.txt before: differs from HEAD', 'FAIL: C1/lower-level.txt after: differs from HEAD', 'RESULT: FAIL (2)']),
    ('historical transcript missing', 'doc', '', '', 'rmhist', 1, ['FAIL: C1/lower-level.txt before: missing or unreadable', 'FAIL: C1/lower-level.txt after: missing or unreadable', 'RESULT: FAIL (2)']),
    ('expected output missing', 'doc', '', 'C2/verify.js=skip:C2/results.md', None, 1, ['FAIL: C2/results.md: not re-created', 'RESULT: FAIL (1)']),
    ('unexpected output content', 'doc', '', 'C3/facilitator/dry-run.js=corrupt:C3/facilitator/dry-run-output.txt', None, 1, ['FAIL: C3/facilitator/dry-run-output.txt: differs beyond the M1 §R3 rule', 'RESULT: FAIL (1)']),
    ('runner field not permitted in doc mode', 'doc', 'dist', '', None, 1, ['FAIL: C1/results.json: differs', 'FAIL: C2/results.json: differs', 'RESULT: FAIL (2)']),
    ('wrong .node value', 'doc', '', 'R7/repair-checks.js=node:R7/repair-checks.json', None, 1, ['FAIL: R7/repair-checks.json: differs', 'RESULT: FAIL (1)']),
    ('multiple independent failures', 'doc', '', 'R6/trial.js=exit17,C3/facilitator/dry-run.js=corrupt:C3/facilitator/dry-run-output.txt,R7/baseline.js=touchhist', None, 1,
     ['FAIL: R6/trial.js: exit 17', 'FAIL: C3/facilitator/dry-run-output.txt: differs', 'FAIL: C1/lower-level.txt after: differs', 'RESULT: FAIL (3)']),
]

def run_cases(regen, root, template, quiet=False):
    results = []
    for i, (name, mode, runner, actions, tweak, want_exit, needles) in enumerate(CASES):
        c = outside_repo(os.path.join(root, f'case{i:02d}'))
        subprocess.run(['git', 'clone', '-q', template, c], check=True)
        if tweak == 'rmgen': shutil.rmtree(os.path.join(c, A, 'C3/facilitator'))
        if tweak == 'edithist': open(os.path.join(c, A, HIST), 'a').write('edited\n')
        if tweak == 'rmhist': os.unlink(os.path.join(c, A, HIST))
        env = dict(os.environ, STUB_ACTIONS=actions, STUB_RUNNER=runner)
        r = subprocess.run([sys.executable, regen, c, NB, mode], capture_output=True, text=True, env=env)
        out = r.stdout + r.stderr
        missing = [n for n in needles if n not in out]
        ok = r.returncode == want_exit and not missing and 'Traceback' not in out
        results.append(ok)
        if not quiet:
            print(f"{'PASS' if ok else 'FAIL'}  {name}: exit {r.returncode} (want {want_exit})" + (f'; missing {missing}' if missing else '') + ('; TRACEBACK' if 'Traceback' in out else ''))
        shutil.rmtree(c)
    return results

# Each deliberate fault removes one safeguard from a copy of the verifier.
MUTATIONS = [
    ('generator exit/signal check', "        if r.returncode != 0: fail(", "        if False: fail("),
    ('startup failure handling', "    except OSError as e:\n        print(f'== {gen} could not start", "    except ZeroDivisionError as e:\n        print(f'== {gen} could not start"),
    ('historical check before', "hist_check('before')\n", "\n"),
    ('historical check after', "hist_check('after')\n", "\n"),
    ('historical missing/unreadable handling', "    except OSError as e:\n        fail(f'C1/lower-level.txt", "    except ZeroDivisionError as e:\n        fail(f'C1/lower-level.txt"),
    ('overall exit status', "sys.exit(1 if FAILURES else 0)", "sys.exit(0)"),
]

def main():
    outside_repo(tempfile.gettempdir())  # refuse before creating anything
    root = outside_repo(tempfile.mkdtemp(prefix='m4-regen-check-'))
    try:
        template = make_template(root)
        print(f'verifier under test: {REGEN}')
        res = run_cases(REGEN, root, template)
        print(f'cases: {sum(res)}/{len(res)} as required')
        bad = not all(res)
        if '--mutations' in args:
            src = open(REGEN).read()
            for name, a, b in MUTATIONS:
                if src.count(a) != 1: print(f'FAULT {name}: pattern not found exactly once'); bad = True; continue
                m = os.path.join(root, 'mutant.py'); open(m, 'w').write(src.replace(a, b))
                r = run_cases(m, root, template, quiet=True)
                failed = [CASES[i][0] for i, ok in enumerate(r) if not ok]
                print(f"{'DETECTED' if failed else 'NOT DETECTED'}  fault '{name}': failing cases {failed}")
                bad = bad or not failed
        print('OVERALL: PASS' if not bad else 'OVERALL: FAIL')
        return 1 if bad else 0
    finally:
        shutil.rmtree(root, ignore_errors=True)

if __name__ == '__main__':
    sys.exit(main())
