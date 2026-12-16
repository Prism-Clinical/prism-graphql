#!/usr/bin/env node
/**
 * Composition K0 — protected-input guard (SPEC 8.1 H-08, 8.2 verification control). Node stdlib only.
 *
 * A GUARD, not a behavioral assertion: it reports changed, missing or added files under the protected
 * roots with reason `protected`. It never judges behavior.
 *
 *   node check-protected.js                 check the repository against protected.json (exit 0 / 1)
 *   node check-protected.js --root <dir>    check another tree (a disposable copy) against protected.json
 *   node check-protected.js --generate      (re)write protected.json from the repository tree (K0 only)
 *   node check-protected.js --self-test     controls in a disposable copy (exit 0 iff every control behaves)
 *
 * Exit: 0 no problems; 1 protected problems (reason `protected`); 2 usage or harness error.
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const MANIFEST = path.join(__dirname, 'protected.json');
const REPO = path.resolve(__dirname, '../../../../../../..');
const D = 'docs/superpowers/records/pathway-language';
const ROOTS = [
  `${D}/corpus`,
  `${D}/conformance`,
  `${D}/programs`,
  `${D}/provider-assessment-loop/artifacts`,
  `${D}/provider-assessment-loop/reviews`,
  `${D}/provider-assessment-loop/prompts/C3.md`,
  'libs/pathway-language/src',
];
// Build and tool products that are gitignored; never part of a protected input.
const SKIP = new Set(['node_modules', 'dist', '__pycache__', '.DS_Store']);

function walk(root, rel, out) {
  const abs = path.join(root, rel);
  if (!fs.existsSync(abs)) return;
  const st = fs.lstatSync(abs);
  if (st.isDirectory()) {
    for (const n of fs.readdirSync(abs).sort()) if (!SKIP.has(n)) walk(root, `${rel}/${n}`, out);
  } else {
    out[rel] = crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex');
  }
}

function hashTree(root) {
  const out = {};
  for (const r of ROOTS) walk(root, r, out);
  return out;
}

function check(root) {
  const m = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
  const now = hashTree(root);
  const problems = [];
  for (const [f, h] of Object.entries(m.files)) {
    if (!(f in now)) problems.push({ reason: 'protected', kind: 'missing', file: f });
    else if (now[f] !== h) problems.push({ reason: 'protected', kind: 'changed', file: f });
  }
  for (const f of Object.keys(now)) if (!(f in m.files)) problems.push({ reason: 'protected', kind: 'added', file: f });
  return { files: Object.keys(m.files).length, problems };
}

function report(r) {
  for (const p of r.problems) console.log(`PROBLEM (${p.reason}) ${p.kind}: ${p.file}`);
  console.log(`check-protected: ${r.files} protected files; ${r.problems.length} problem(s)`);
  return r.problems.length ? 1 : 0;
}

function selfTest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'k0-protected-'));
  const results = [];
  const expect = (name, kind, r, want) => {
    const ok = want(r);
    results.push(ok);
    console.log(`${ok ? 'OK  ' : 'FAIL'} [${kind}] ${name}: ${r.problems.length} problem(s) ${JSON.stringify(r.problems.map((p) => `${p.reason}:${p.kind}:${p.file}`))}`);
  };
  try {
    for (const r of [...ROOTS, `${D}/evidence-query-to-predicate-contract.md`, 'libs/pathway-language/README.md']) {
      fs.cpSync(path.join(REPO, r), path.join(tmp, r), { recursive: true, filter: (s) => !SKIP.has(path.basename(s)) });
    }
    expect('unchanged copy', 'positive control', check(tmp), (r) => r.problems.length === 0);

    // K0's authorized status-text corrections live outside the manifest: changing them must pass.
    for (const f of ['libs/pathway-language/README.md', `${D}/evidence-query-to-predicate-contract.md`]) {
      fs.appendFileSync(path.join(tmp, f), '\nstatus-text control\n');
    }
    expect('status-text change (README, contract)', 'positive control', check(tmp), (r) => r.problems.length === 0);

    const src = path.join(tmp, 'libs/pathway-language/src/identity.ts');
    const orig = fs.readFileSync(src);
    fs.writeFileSync(src, Buffer.concat([orig, Buffer.from(' ')]));
    expect('one-byte src change', 'verification control', check(tmp),
      (r) => r.problems.length === 1 && r.problems[0].reason === 'protected' && r.problems[0].kind === 'changed'
        && r.problems[0].file === 'libs/pathway-language/src/identity.ts');
    fs.writeFileSync(src, orig);

    const fx = `${D}/provider-assessment-loop/reviews/R9.md`;
    const fxOrig = fs.readFileSync(path.join(tmp, fx));
    fs.rmSync(path.join(tmp, fx));
    expect('deleted accepted review', 'verification control', check(tmp),
      (r) => r.problems.length === 1 && r.problems[0].kind === 'missing' && r.problems[0].file === fx);
    fs.writeFileSync(path.join(tmp, fx), fxOrig);

    const added = `${D}/programs/k0-control.ppl.json`;
    fs.writeFileSync(path.join(tmp, added), '{}\n');
    expect('added program file', 'verification control', check(tmp),
      (r) => r.problems.length === 1 && r.problems[0].kind === 'added' && r.problems[0].file === added);
    fs.rmSync(path.join(tmp, added));

    expect('restored copy', 'positive control', check(tmp), (r) => r.problems.length === 0);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  const ok = results.every(Boolean);
  console.log(`check-protected self-test: ${results.filter(Boolean).length}/${results.length} controls behaved as intended`);
  return ok ? 0 : 1;
}

const argv = process.argv.slice(2);
try {
  if (argv[0] === '--generate') {
    const files = hashTree(REPO);
    fs.writeFileSync(MANIFEST, JSON.stringify({
      description: 'Composition K0 protected inputs: SHA-256 per file, generated after the K0 status-text corrections. Guard only (SPEC 8.2).',
      roots: ROOTS, count: Object.keys(files).length, files,
    }, null, 2) + '\n');
    console.log(`protected.json: ${Object.keys(files).length} files`);
    process.exit(0);
  }
  if (argv[0] === '--self-test') process.exit(selfTest());
  if (argv[0] === '--root' && argv[1]) process.exit(report(check(path.resolve(argv[1]))));
  if (argv.length === 0) process.exit(report(check(REPO)));
  console.error('usage: check-protected.js [--root <dir> | --generate | --self-test]');
  process.exit(2);
} catch (e) {
  console.error(`check-protected: harness error: ${e && e.message}`);
  process.exit(2);
}
