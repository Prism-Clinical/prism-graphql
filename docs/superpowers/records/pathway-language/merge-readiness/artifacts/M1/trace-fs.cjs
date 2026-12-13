// M1 — records which repository files a Node process (and its Jest workers) touches.
// Usage, in a disposable clone (from libs/pathway-language, after npm ci):
//   M1_TRACE_LOG=/tmp/trace.log M1_REPO=<clone root> NODE_OPTIONS="--require <path>/trace-fs.cjs" npx jest
//   grep '^docs/' /tmp/trace.log | sort -u
// Patches readFileSync, readdirSync, existsSync, statSync, cpSync and openSync only (no async fs).
const fs = require('fs');
const path = require('path');
const LOG = process.env.M1_TRACE_LOG;
const ROOT = process.env.M1_REPO;
const seen = new Set();
const note = (p) => {
  try {
    if (typeof p !== 'string') return;
    const a = path.resolve(p);
    if (a.startsWith(ROOT + '/') && !a.includes('/node_modules/') && !seen.has(a)) {
      seen.add(a);
      fs.appendFileSync(LOG, path.relative(ROOT, a) + '\n');
    }
  } catch {}
};
for (const f of ['readFileSync', 'readdirSync', 'existsSync', 'statSync', 'cpSync', 'openSync']) {
  const o = fs[f];
  fs[f] = function (p, ...r) { note(p); return o.call(this, p, ...r); };
}
