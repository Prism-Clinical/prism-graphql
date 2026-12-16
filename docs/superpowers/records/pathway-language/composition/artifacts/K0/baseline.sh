#!/usr/bin/env bash
# Composition K0 — the two-part executable baseline (SPEC 8.5). EXPERIMENTAL, NONCLINICAL engineering checks.
#
#   bash baseline.sh <node-bin-dir> <out-dir>        (run from anywhere inside the repository)
#
# Part 1, historical: a temporary detached worktree at the pinned pre-edit baseline 6a7be52 runs the PAL R9
#   trial, faults, derive --check and digest, and the R7 baseline and repair checks. All outputs go to <out-dir>;
#   the R7 scripts rewrite their committed JSON, which is copied out, restored with `git checkout --`, and the
#   worktree must show zero changed paths before it is removed. Historical guards are never edited or re-pinned.
# Part 2, current candidate: the slice's working tree (npm ci, typecheck, build, tests + inventory, validator
#   + self-test, canonical cross-check, programs, R1, whitespace (committed state), CI helpers, audit,
#   git diff --check, check-protected, check-pack). The run must not change `git status` of the repository.
#
# <out-dir> must be outside the repository. summary.txt holds only deterministic lines (no paths or times).
# Exit / RESULT reason: 0 pass; 1 `check` (a check failed); 2 `build` (stopped before any check);
#   3 `harness` (setup failure, historical output not restored, or repository changed by the run).
# Controls (SPEC 8.2), via BASELINE_CONTROL: `build` injects a TypeScript error before the historical build;
#   `unrestored` skips the historical restoration. Both must fail for their own reason.
set -uo pipefail
NODE_BIN=${1:?usage: baseline.sh <node-bin-dir> <out-dir>}; OUT=${2:?usage: baseline.sh <node-bin-dir> <out-dir>}
export PATH=$NODE_BIN:$PATH
CONTROL=${BASELINE_CONTROL:-}
BASE=6a7be52c51899d0399cdef2a0675f2d4e94e76ee
REPO=$(git rev-parse --show-toplevel) || exit 3
mkdir -p "$OUT" && OUT=$(cd "$OUT" && pwd) || exit 3
case "$OUT/" in "$REPO"/*) echo "RESULT: fail reason=harness (out-dir is inside the repository)"; exit 3;; esac
D=docs/superpowers/records/pathway-language; P=$D/provider-assessment-loop/artifacts; K=$D/composition
SUM=$OUT/summary.txt; : >"$SUM"
TMP=$(mktemp -d); W=$TMP/wt
say(){ echo "$*" | tee -a "$SUM"; }
stop(){ say "RESULT: fail reason=$1${2:+ ($2)}"; exit "$3"; }
failed=""
chk(){ local name=$1; shift; "$@" >"$OUT/$name.log" 2>&1; local rc=$?
  if [ $rc -eq 0 ]; then say "PASS $name"; else say "FAIL $name (exit $rc)"; failed="$failed $name"; fi; }
cleanup(){ git -C "$REPO" worktree remove --force "$W" >/dev/null 2>&1; rmdir "$TMP" 2>/dev/null; }
trap cleanup EXIT
say "node $(node --version)"
before=$(git -C "$REPO" status --porcelain)

# ---------- Part 1: historical reproduction at the pinned baseline ----------
git -C "$REPO" worktree add --detach "$W" "$BASE" >"$OUT/worktree.log" 2>&1 || stop harness "worktree" 3
say "historical worktree at $BASE"
( cd "$W/libs/pathway-language" && npm ci --no-audit --no-fund ) >"$OUT/hist-npmci.log" 2>&1 || stop harness "historical npm ci" 3
[ "$CONTROL" = build ] && echo 'export const k0BuildControl: number = "not a number";' >>"$W/libs/pathway-language/src/index.ts"
( cd "$W/libs/pathway-language" && npm run build ) >"$OUT/hist-build.log" 2>&1 || stop build "historical build failed; no check was run" 2
H=$OUT/hist; mkdir -p "$H"
chk hist-r9-trial env -C "$W" R9_OUT="$H/r9" node $P/R9/trial.js
chk hist-r9-faults env -C "$W" R9_FAULTS_OUT="$H/faults.json" node $P/R9/faults.js
chk hist-r9-derive env -C "$W" node $P/R9/derive.js --check
chk hist-r9-digest env -C "$W" python3 -I $P/R9/digest.py
chk hist-r7-baseline env -C "$W" node $P/R7/baseline.js
chk hist-r7-repair env -C "$W" node $P/R7/repair-checks.js
cp "$W/$P/R7/baseline.json" "$H/r7-baseline.json"; cp "$W/$P/R7/repair-checks.json" "$H/r7-repair-checks.json"
git -C "$W" diff --stat >"$OUT/hist-r7-drift.log"
say "historical R7 outputs differing from committed: $(git -C "$W" diff --name-only | tr '\n' ' ')"
[ "$CONTROL" = unrestored ] || git -C "$W" checkout -- "$P/R7"
dirty=$(git -C "$W" status --porcelain)
[ -z "$dirty" ] || { echo "$dirty" >"$OUT/hist-dirty.log"; stop harness "historical output not restored: $(echo "$dirty" | wc -l) path(s)" 3; }
say "historical worktree clean before removal"
say "R9 trial: $(grep -o 'R9: [0-9]* runner calls.*' "$OUT/hist-r9-trial.log" | tail -1)"
say "R9 faults: $(grep -o 'faults: [0-9]*/[0-9]* caught.*' "$OUT/hist-r9-faults.log" | sed 's/ {.*}//')"
say "R7 drift (Node version / UNSUPPORTED_CONSTRUCT message; not regenerated): $(node -e '
  const fs=require("fs"),cp=require("child_process");
  const keys=(o,p="")=>typeof o!=="object"||o===null?{[p]:JSON.stringify(o)}:Object.assign({},...Object.entries(o).map(([k,v])=>keys(v,p+"/"+k)));
  let n=[];for(const [f,c] of [["r7-baseline.json","baseline.json"],["r7-repair-checks.json","repair-checks.json"]]){
    const a=keys(JSON.parse(cp.execFileSync("git",["-C",process.argv[1],"show",process.argv[2]+":"+process.argv[3]+"/"+c]))),b=keys(JSON.parse(fs.readFileSync(process.argv[4]+"/"+f)));
    for(const k of new Set([...Object.keys(a),...Object.keys(b)]))if(a[k]!==b[k])n.push(c+k);}
  console.log(n.length+" pointer(s): "+n.join(" "));' "$REPO" "$BASE" "$P/R7" "$H")"
git -C "$REPO" worktree remove --force "$W" >/dev/null 2>&1 || stop harness "worktree removal" 3

# ---------- Part 2: current candidate on the slice's working tree ----------
L=$REPO/libs/pathway-language
( cd "$L" && npm ci --no-audit --no-fund ) >"$OUT/npmci.log" 2>&1 || stop harness "candidate npm ci" 3
( cd "$L" && npm run build ) >"$OUT/build.log" 2>&1 || stop build "candidate build failed; no check was run" 2
chk typecheck env -C "$L" npm run typecheck
chk tests env -C "$L" npm test -- --ci --json --outputFile="$OUT/jest.json"
chk inventory env -C "$L" node ../../.github/scripts/ppl-test-inventory.cjs "$OUT/jest.json"
chk validate env -C "$REPO" python3 $D/conformance/explicit-assertion-v0/validate.py
chk validate-selftest env -C "$REPO" python3 $D/conformance/explicit-assertion-v0/validate.py --self-test
chk canonical env -C "$REPO" node $D/merge-readiness/artifacts/M1/canonical-crosscheck.cjs
chk programs env -C "$REPO" python3 $D/programs/check.py
chk r1 env -C "$REPO" node $P/R1/check.js
chk whitespace env -C "$REPO" bash .github/scripts/ppl-whitespace.sh
chk helpers env -C "$REPO" node --test --test-reporter=tap .github/scripts/ppl-ci-helpers.test.cjs
chk audit env -C "$L" node ../../.github/scripts/ppl-audit.cjs
chk diff-check git -C "$REPO" diff --check
chk check-protected node "$REPO/$K/artifacts/K0/check-protected.js"
chk check-pack python3 "$REPO/$K/check-pack.py"
say "tests: $(tail -1 "$OUT/inventory.log")"
say "fixtures: $(grep -oE '[0-9]+ fixtures?[^.;]*' "$OUT/validate.log" | head -1)"
after=$(git -C "$REPO" status --porcelain)
[ "$before" = "$after" ] || stop harness "the run changed the repository's git status" 3
say "repository git status unchanged by the run"
[ -z "$failed" ] || stop check "${failed# }" 1
say "RESULT: pass"
