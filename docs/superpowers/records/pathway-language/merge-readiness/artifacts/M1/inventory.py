#!/usr/bin/env python3
"""M1 — reproducible inventory of the files a branch adds over its merge base.

Usage (from the repository root):
    python3 docs/superpowers/records/pathway-language/merge-readiness/artifacts/M1/inventory.py [BASE [HEAD]]
Defaults: BASE = merge-base(origin/main, HEAD), HEAD = HEAD.  M1 used BASE=16a2ffd HEAD=07c8dee.

Prints (1) the per-category table, (2) the reconciliation against `git diff --shortstat`, and
(3) hygiene scans that report locations and pattern names only, never matched values.
Exit 1 if any file is uncategorized or counted twice, or the totals do not reconcile.
Reads Git only; writes nothing.
"""
import re
import subprocess
import sys

def git(*a):
    return subprocess.run(['git', *a], check=True, capture_output=True, text=True).stdout

D = 'docs/superpowers/records/pathway-language/'
PA = D + 'provider-assessment-loop/'
L = 'libs/pathway-language/'
# (key, label, evidence kind, disposition, pattern) — first match wins; order matters.
RULES = [
    ('ppl-api', 'Public API entry point', 'implementation', 'KEEP', L + r'src/index\.ts$'),
    ('ppl-compiler', 'Compiler (compile/)', 'implementation', 'KEEP', L + r'src/compile/'),
    ('ppl-runner', 'Developer CLI runners (src/try/)', 'implementation', 'KEEP', L + r'src/try/'),
    ('ppl-test-support', 'Test support and fixture runners', 'test support', 'KEEP', L + r'src/__tests__/support/'),
    ('ppl-tests', 'Automated tests', 'tests', 'KEEP', L + r'src/__tests__/'),
    ('ppl-assessment', 'Provider-assessment boundaries (B4–B7)', 'implementation', 'KEEP', L + r'src/assessment[^/]*\.ts$'),
    ('ppl-evaluator', 'Evaluator S1–S7, Needs, identity, preview, recommendation', 'implementation', 'KEEP', L + r'src/'),
    ('ppl-try-inputs', 'Runner example programs and scenarios (try/)', 'executable test inputs', 'KEEP', L + r'try/'),
    ('ppl-package', 'Package configuration, lockfile, README', 'configuration', 'KEEP', L + r'[^/]+$'),
    ('conf-fixtures', 'Conformance fixtures, index and shared query', 'independently authored expected values', 'KEEP — REORGANIZE LATER', D + r'conformance/explicit-assertion-v0/(fixtures/|index\.json$|query/)'),
    ('conf-tooling', 'Conformance validators and canonicalization notes', 'reproduction scripts + spec', 'KEEP — REORGANIZE LATER', D + r'conformance/'),
    ('programs', 'Executable example programs (PPL-01..08) and checker', 'executable test inputs + expected values', 'KEEP — REORGANIZE LATER', D + r'programs/'),
    ('corpus-manifest', 'Corpus manifest and README', 'source manifest', 'OWNER DECISION', D + r'corpus/(manifest\.json|README\.md)$'),
    ('corpus-sources', 'Clinical source care plans (text)', 'clinical source material', 'OWNER DECISION', D + r'corpus/'),
    ('specs', 'RFC, Stage A and story specifications', 'specification', 'KEEP', r'docs/superpowers/specs/'),
    ('wp-governance', 'Work-pack rules (SPEC, EXECUTE, REVIEW, README, template)', 'process specification', 'KEEP', PA + r'(SPEC|EXECUTE|REVIEW|README|ARTIFACT-TEMPLATE)\.md$|' + PA + r'artifacts/README\.md$'),
    ('wp-tracker', 'Work-pack tracker', 'decision and status history', 'KEEP', PA + r'TRACKER\.md$'),
    ('wp-prompts', 'Agent slice prompts', 'execution instructions (acceptance criteria reviews judged against)', 'KEEP', PA + r'prompts/'),
    ('wp-reviews', 'Independent reviews', 'review and decision evidence', 'KEEP', PA + r'reviews/'),
    ('trial-predictions', 'Predictions committed before execution', 'predictions', 'KEEP', PA + r'artifacts/(R6/predictions\.json|C2/predictions\.js)$'),
    ('trial-deviations', 'Accepted explanations of prediction discrepancies', 'accepted explanations', 'KEEP', PA + r'artifacts/R6/deviations\.json$'),
    ('trial-observed', 'Observed results and transcripts', 'observed results', 'KEEP (regenerable; evidence of accepted runs)', PA + r'artifacts/(C1/(results\.(json|md)|lower-level\.txt)|C2/results\.(json|md)|R6/results\.(json|md)|R7/[^/]+\.json|C3/facilitator/dry-run-output\.txt)$'),
    ('trial-scripts', 'Reproduction and verification scripts', 'reproduction scripts', 'KEEP', PA + r'artifacts/.*\.(js|cjs)$'),
    ('trial-programs', 'Trial and sketch programs (A1, C2 edits, R1, R6)', 'executable test inputs', 'KEEP', PA + r'artifacts/.*\.ppl\.json$'),
    ('trial-inputs', 'Trial scenarios and chart snapshots', 'executable test inputs', 'KEEP', PA + r'artifacts/.*\.json$'),
    ('session-materials', 'C3 human-session materials and R6 walkthrough/mapping', 'human-session and trial documentation', 'KEEP', PA + r'artifacts/(C3/|R6/)'),
    ('slice-reports', 'Slice artifacts (A0..R7, PLAN-repair)', 'execution reports + decision records', 'KEEP — REORGANIZE LATER', PA + r'artifacts/[^/]+\.md$'),
    ('decision-records', 'Direction, contracts, proposals, drafts and reviews', 'authoritative contracts + decision records', 'KEEP', D + r'[^/]+\.md$'),
]
COMPILED = [(k, lab, ev, disp, re.compile('^(' + pat + ')')) for k, lab, ev, disp, pat in RULES]

def main():
    base = sys.argv[1] if len(sys.argv) > 1 else git('merge-base', 'origin/main', 'HEAD').strip()
    head = sys.argv[2] if len(sys.argv) > 2 else 'HEAD'
    status = {}
    for line in git('diff', '--name-status', '--no-renames', base, head).splitlines():
        s, p = line.split('\t', 1)
        status[p] = s
    lines = {}
    for line in git('diff', '--numstat', '--no-renames', base, head).splitlines():
        a, d, p = line.split('\t')
        lines[p] = (0 if a == '-' else int(a), 0 if d == '-' else int(d))
    tree = {}
    for line in git('ls-tree', '-r', '-l', head).splitlines():
        meta, p = line.split('\t', 1)
        mode, _, _, size = meta.split()
        tree[p] = (mode, int(size))
    cats, assigned, problems = {}, {}, []
    for p in sorted(status):
        hit = [c for c in COMPILED if c[4].match(p)]
        if not hit:
            problems.append(f'uncategorized: {p}')
            continue
        k = hit[0][0]
        assigned[p] = k
        c = cats.setdefault(k, {'files': 0, 'added': 0, 'deleted': 0, 'bytes': 0})
        c['files'] += 1
        c['added'] += lines[p][0]
        c['deleted'] += lines[p][1]
        c['bytes'] += tree.get(p, ('', 0))[1]
    print(f'Base {base}  Head {git("rev-parse", "--short", head).strip()}\n')
    print('| Category | Evidence kind | Files | Added lines | Bytes | Disposition |')
    print('|---|---|---:|---:|---:|---|')
    tot = {'files': 0, 'added': 0, 'deleted': 0, 'bytes': 0}
    for k, lab, ev, disp, _ in COMPILED:
        if k in cats:
            c = cats[k]
            print(f'| {lab} (`{k}`) | {ev} | {c["files"]} | {c["added"]} | {c["bytes"]} | {disp} |')
            for t in tot:
                tot[t] += c[t]
    print(f'| **Total** | | **{tot["files"]}** | **{tot["added"]}** | **{tot["bytes"]}** | |')
    short = git('diff', '--shortstat', base, head).strip()
    m = re.match(r'(\d+) files? changed(?:, (\d+) insertions?\(\+\))?(?:, (\d+) deletions?\(-\))?', short)
    gf, ga, gd = (int(m.group(i) or 0) for i in (1, 2, 3))
    kinds = sorted(set(status.values()))
    print(f'\nReconciliation: git `{short}`; status kinds {kinds}; inventory {tot["files"]} files, +{tot["added"]} -{tot["deleted"]}.')
    if (gf, ga, gd) != (tot['files'], tot['added'], tot['deleted']) or len(assigned) != len(status):
        problems.append('totals do not reconcile with git diff')
    # Hygiene: locations and pattern names only.
    print('\nHygiene (pattern names and locations only):')
    execs = [p for p in status if tree.get(p, ('',))[0] == '100755']
    print(f'- executable mode: {len(execs)} {sorted(execs)}')
    big = sorted((tree[p][1], p) for p in status if tree[p][1] > 100_000)
    print(f'- files over 100 kB: {[(p, s) for s, p in big]}')
    pats = {
        'private-key': re.compile(r'-----BEGIN [A-Z ]*PRIVATE KEY-----'),
        'aws-key': re.compile(r'AKIA[0-9A-Z]{16}'),
        'github-token': re.compile(r'gh[pousr]_[A-Za-z0-9]{30,}'),
        'slack-token': re.compile(r'xox[abpr]-[A-Za-z0-9-]{10,}'),
        'jwt': re.compile(r'eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}'),
        'assigned-secret': re.compile(r'(?i)\b(password|passwd|secret|api[_-]?key|token)\s*[:=]\s*["\'][^"\'\s]{8,}'),
        'home-path': re.compile(r'/(home|Users)/[A-Za-z0-9._-]+/'),
        'email': re.compile(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}'),
    }
    hits = {}
    for p in status:
        try:
            text = git('show', f'{head}:{p}')
        except subprocess.CalledProcessError:
            continue
        for n, rx in pats.items():
            for i, ln in enumerate(text.splitlines(), 1):
                if rx.search(ln):
                    hits.setdefault(n, []).append(f'{p}:{i}')
    for n in pats:
        h = hits.get(n, [])
        print(f'- {n}: {len(h)}' + (f' at {h[:12]}{" …" if len(h) > 12 else ""}' if h else ''))
    for pr in problems:
        print('PROBLEM:', pr)
    sys.exit(1 if problems else 0)

if __name__ == '__main__':
    main()
