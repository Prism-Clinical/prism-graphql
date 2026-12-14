#!/usr/bin/env node
/**
 * M1 repair (F2) — run conformance/explicit-assertion-v0/check-canonical.cjs against the documented
 * verification library `canonicalize@5.1.0`, never the engine's runtime `canonicalize@2.1.0`.
 *
 * 1. Node must satisfy the checker's documented minimum (>= 20.19, require() of an ES module) and the
 *    installed package's own `engines.node`, if it declares one.
 * 2. Install canonicalize@<version> with npm into a fresh temporary directory (no save, no lockfile,
 *    no scripts). No repository package.json or lockfile is touched.
 * 3. Verify the installed package.json version exactly.
 * 4. Run the checker in a child process from an empty working directory, with NODE_PATH set to the
 *    temporary install and a --require guard. The guard intercepts every resolution of
 *    'canonicalize' and exits 3 unless the resolved file is inside the temporary install and that
 *    package reports exactly <version>. The child must also print the checker's OK line.
 * 5. Negative control: the same guarded run with NODE_PATH pointing at the runtime dependency
 *    (libs/pathway-language/node_modules) must be rejected by the guard (exit 3).
 *
 * Usage (repository root or anywhere): node canonical-crosscheck.cjs [--version 5.1.0] [--no-negative-control]
 * Exit 0 only if every step passes and the negative control is detected; otherwise non-zero.
 */
'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const Module = require('node:module');
const { spawnSync } = require('node:child_process');

// ---------- guard mode (loaded with --require inside the checker's process)
if (process.env.M1_CANON_GUARD === '1') {
  const dir = fs.realpathSync(process.env.M1_CANON_EXPECT_DIR);
  const want = process.env.M1_CANON_EXPECT_VERSION;
  let seen = 0;
  const orig = Module._resolveFilename;
  Module._resolveFilename = function (request, parent, ...rest) {
    const file = orig.call(this, request, parent, ...rest);
    if (request === 'canonicalize') {
      seen++;
      const real = fs.realpathSync(file);
      const pkgDir = path.join(dir, 'canonicalize');
      const version = real.startsWith(pkgDir + path.sep) ? JSON.parse(fs.readFileSync(path.join(pkgDir, 'package.json'), 'utf8')).version : null;
      if (version !== want) {
        process.stderr.write(`GUARD: canonicalize resolved to ${real} (version ${version ?? 'outside the verification install'}); expected ${want} under ${pkgDir}\n`);
        process.exit(3);
      }
      process.stderr.write(`GUARD: canonicalize ${version} resolved to ${real}\n`);
    }
    return file;
  };
  process.on('exit', (code) => {
    if (code === 0 && seen === 0) {
      process.stderr.write('GUARD: the checker never resolved canonicalize\n');
      process.exitCode = 4;
    }
  });
  return;
}

// ---------- driver
const args = process.argv.slice(2);
const WANT = args.includes('--version') ? args[args.indexOf('--version') + 1] : '5.1.0';
const NEGATIVE = !args.includes('--no-negative-control');
const REPO = path.resolve(__dirname, '../../../../../../..');
const CHECKER = path.join(REPO, 'docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/check-canonical.cjs');
const RUNTIME = path.join(REPO, 'libs/pathway-language/node_modules');
const die = (code, m) => { console.error(`FAIL: ${m}`); process.exit(code); };
const atLeast = (v, min) => { const a = v.split('.').map(Number); const b = min.split('.').map(Number); for (let i = 0; i < 3; i++) { if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0); } return true; };

if (!fs.existsSync(CHECKER)) die(2, `checker not found at ${CHECKER}`);
if (!atLeast(process.versions.node, '20.19.0')) die(2, `Node ${process.versions.node} is below the checker's documented minimum 20.19`);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'm1-canon-'));
const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'm1-canon-cwd-'));
const inst = spawnSync('npm', ['install', '--no-save', '--no-package-lock', '--ignore-scripts', '--no-audit', '--no-fund', '--prefix', tmp, `canonicalize@${WANT}`], { encoding: 'utf8', cwd });
if (inst.error || inst.status !== 0) die(2, `npm install canonicalize@${WANT} failed: ${inst.stderr || inst.error}`);
const nm = path.join(tmp, 'node_modules');
const pkgFile = path.join(nm, 'canonicalize/package.json');
if (!fs.existsSync(pkgFile)) die(2, `${pkgFile} missing after install`);
const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'));
if (pkg.version !== WANT) die(2, `installed version ${pkg.version}, expected ${WANT}`);
const engines = pkg.engines?.node ?? null;
const m = engines && /^>=\s*(\d+(?:\.\d+){0,2})$/.exec(engines.trim());
if (engines && !m) die(2, `unrecognized engines.node ${JSON.stringify(engines)}; extend this check`);
if (m && !atLeast(process.versions.node, m[1])) die(2, `Node ${process.versions.node} does not satisfy engines.node ${engines}`);

const guarded = (nodePath) => spawnSync(process.execPath, ['--require', __filename, CHECKER], {
  encoding: 'utf8', cwd,
  env: { ...process.env, NODE_PATH: nodePath, M1_CANON_GUARD: '1', M1_CANON_EXPECT_DIR: nm, M1_CANON_EXPECT_VERSION: WANT },
});
const run = guarded(nm);
const ok = (run.stdout.match(/^OK: .*$/m) ?? [null])[0];
if (run.status !== 0 || !ok) die(1, `checker failed (exit ${run.status})\n${run.stdout}${run.stderr}`);
const resolved = (run.stderr.match(/^GUARD: canonicalize .*$/m) ?? [''])[0];

let negative = 'not run';
if (NEGATIVE) {
  const neg = guarded(RUNTIME);
  if (neg.status !== 3) die(1, `negative control NOT detected: runtime resolution exited ${neg.status}\n${neg.stderr}`);
  negative = `detected (exit 3): ${(neg.stderr.match(/^GUARD: .*$/m) ?? [''])[0].replace(REPO, '<repo>')}`;
}
console.log(`node ${process.versions.node}`);
console.log(`verification library canonicalize ${pkg.version} (engines.node ${engines ?? 'not declared'}; runtime dependency left at libs/pathway-language)`);
console.log(resolved.replace(tmp, '<tmp>'));
console.log(ok);
console.log(`negative control: ${negative}`);
