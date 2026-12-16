#!/usr/bin/env bash
# Composition K0 — the two-part executable baseline (SPEC 8.5). EXPERIMENTAL, NONCLINICAL engineering checks.
#
#   bash baseline.sh <node-bin-dir> <out-dir>        (run from anywhere inside the repository)
#
# Part 1, historical: a temporary detached worktree at the pinned pre-edit baseline 6a7be52 runs the PAL R9
#   trial, faults, derive --check and digest, and the R7 baseline and repair checks. All outputs go to <out-dir>;
#   the R7 scripts rewrite their two committed JSON files, which are copied out, restored with `git checkout --`,
#   and the worktree must show zero changed paths before it is removed. Historical guards are never edited.
# Part 2, current candidate: the slice's working tree (npm ci, typecheck, build, tests + inventory, validator
#   + self-test, canonical cross-check, programs, R1, whitespace (committed state), CI helpers, audit,
#   git diff --check, check-protected, check-pack). The run must not change `git status` of the repository.
#
# <node-bin-dir> must contain an executable `node`, which must be the `node` the run uses.
# <out-dir> must lie outside the repository: no existing ancestor of its resolved path (symbolic links followed)
#   may be the repository root by filesystem identity (device, inode), whatever its spelling. It must not exist
#   or be an empty, non-link directory whose listing succeeded. It is validated before anything is created or
#   written, and summary.txt is created only if it does not already exist.
# summary.txt holds only deterministic lines (no paths or times).
# Exit / RESULT reason: 0 pass; 1 `check` (a check failed); 2 `build` (stopped before any check);
#   3 `harness` (invalid arguments, setup failure, a failed Git or copy operation, historical output not
#   restored, or repository changed by the run). Arguments are rejected before any output is written.
# Controls (SPEC 8.2): BASELINE_CONTROL=build injects a TypeScript error before the historical build;
#   BASELINE_CONTROL=unrestored skips the historical restoration; BASELINE_CONTROL=validate-only stops with
#   exit 0 right after argument validation (used by controls.sh). Regression controls: controls.sh.
set -uo pipefail
USAGE="usage: baseline.sh <node-bin-dir> <out-dir>"
NODE_ARG=${1:?$USAGE}; OUT_ARG=${2:?$USAGE}
CONTROL=${BASELINE_CONTROL:-}
BASE=6a7be52c51899d0399cdef2a0675f2d4e94e76ee
# Refusal before <out-dir> is validated: stdout only, nothing written anywhere.
early(){ echo "RESULT: fail reason=harness ($1)"; exit 3; }
phys(){ python3 -I -c 'import os, sys; print(os.path.realpath(sys.argv[1]))' "$1"; }

# >>> NODE: the requested Node directory is the runtime actually used
[ -d "$NODE_ARG" ] || early "node-bin-dir does not exist: $NODE_ARG"
[ -f "$NODE_ARG/node" ] && [ -x "$NODE_ARG/node" ] || early "node-bin-dir has no executable node: $NODE_ARG"
NODE_BIN=$(phys "$NODE_ARG") || early "cannot resolve node-bin-dir"
export PATH=$NODE_BIN:$PATH
[ "$(phys "$(command -v node)")" = "$(phys "$NODE_BIN/node")" ] || early "node on PATH is not $NODE_BIN/node"
# <<< NODE

REPO=$(git rev-parse --show-toplevel) || early "not inside a Git repository"
REPO=$(phys "$REPO") || early "cannot resolve the repository root"

# >>> F1: physical containment, checked before anything is created or truncated
# >>> F1a: containment by filesystem identity, not by path spelling (a case-insensitive filesystem gives one
#   directory several spellings, even after realpath). Prints the resolved path, or the refusal and exit 1.
#   Only a component that does not exist yet (ENOENT) is skipped; any other stat error fails closed.
OUT=$(python3 -I -c '
import os, sys
def refuse(m): print(m); sys.exit(1)
try: root = os.stat(sys.argv[1])
except OSError as e: refuse(f"cannot establish the identity of the repository root: {e}")
out = p = os.path.realpath(sys.argv[2])
while True:
    try:
        s = os.stat(p)
        if (s.st_dev, s.st_ino) == (root.st_dev, root.st_ino):
            refuse(f"out-dir resolves inside the repository: {out} ({p} is the repository root)")
    except FileNotFoundError: pass
    except OSError as e: refuse(f"out-dir identity check failed: cannot establish the identity of {p}: {e}")
    if os.path.dirname(p) == p: break
    p = os.path.dirname(p)
print(out)' "$REPO" "$OUT_ARG") && [ -n "$OUT" ] || early "${OUT:-out-dir identity check failed without a message}"
# <<< F1a
if [ -L "$OUT_ARG" ]; then early "out-dir is a symbolic link: $OUT_ARG"; fi
if [ -e "$OUT" ]; then
  [ -d "$OUT" ] || early "out-dir exists and is not a directory: $OUT"
  # >>> F1b: empty only if the listing itself succeeded (hidden entries and links count as contents)
  entries=$(LC_ALL=C ls -A -- "$OUT" 2>&1) || early "out-dir listing failed (ls exit $?): ${entries:-no output}"
  # <<< F1b
  [ -z "$entries" ] || early "out-dir is not empty: $OUT"
fi
mkdir -p "$OUT" || early "cannot create out-dir: $OUT"
[ "$(phys "$OUT")" = "$OUT" ] || early "out-dir changed while being created: $OUT"
# <<< F1

D=docs/superpowers/records/pathway-language; P=$D/provider-assessment-loop/artifacts; K=$D/composition
R7OUT=("$P/R7/baseline.json" "$P/R7/repair-checks.json")
SUM=$OUT/summary.txt; ( set -C; : >"$SUM" ) 2>/dev/null || early "cannot create a new summary file: $SUM"
TMP=$(mktemp -d); W=$TMP/wt
say(){ echo "$*" | tee -a "$SUM"; }
stop(){ say "RESULT: fail reason=$1${2:+ ($2)}"; exit "$3"; }

# >>> F2: Git and copy operations must succeed before their output is interpreted
gstatus(){ local s rc; s=$(git -C "$1" status --porcelain); rc=$?
  [ $rc -eq 0 ] || stop harness "git status failed for the $2 (exit $rc)" 3
  printf -v "$3" '%s' "$s"; }
must(){ local what=$1; shift; "$@"; local rc=$?; [ $rc -eq 0 ] || stop harness "$what failed (exit $rc)" 3; }
# Only the two R7 JSON outputs may differ in the historical worktree; anything else is a harness failure.
r7changes(){ local s rc f; s=$(git -C "$W" diff --name-only); rc=$?
  [ $rc -eq 0 ] || stop harness "git diff failed for the historical worktree (exit $rc)" 3
  for f in $s; do case " ${R7OUT[*]} " in *" $f "*) ;; *) stop harness "unexpected historical change: $f" 3;; esac; done
  printf -v changed '%s' "$s"; }
# <<< F2

failed=""
chk(){ local name=$1; shift; "$@" >"$OUT/$name.log" 2>&1; local rc=$?
  if [ $rc -eq 0 ]; then say "PASS $name"; else say "FAIL $name (exit $rc)"; failed="$failed $name"; fi; }
cleanup(){ git -C "$REPO" worktree remove --force "$W" >/dev/null 2>&1; rmdir "$TMP" 2>/dev/null; }
trap cleanup EXIT
say "node $(node --version)"
[ "$CONTROL" = validate-only ] && { say "RESULT: validated (validate-only control)"; exit 0; }
gstatus "$REPO" "repository (before)" before

# ---------- Part 1: historical reproduction at the pinned baseline ----------
git -C "$REPO" worktree add --detach "$W" "$BASE" >"$OUT/worktree.log" 2>&1 || stop harness "worktree" 3
say "historical worktree at $BASE"
( cd "$W/libs/pathway-language" && npm ci --no-audit --no-fund ) >"$OUT/hist-npmci.log" 2>&1 || stop harness "historical npm ci" 3
[ "$CONTROL" = build ] && echo 'export const k0BuildControl: number = "not a number";' >>"$W/libs/pathway-language/src/index.ts"
( cd "$W/libs/pathway-language" && npm run build ) >"$OUT/hist-build.log" 2>&1 || stop build "historical build failed; no check was run" 2
H=$OUT/hist; mkdir -p "$H" || stop harness "create historical output directory" 3
chk hist-r9-trial env -C "$W" R9_OUT="$H/r9" node $P/R9/trial.js
chk hist-r9-faults env -C "$W" R9_FAULTS_OUT="$H/faults.json" node $P/R9/faults.js
chk hist-r9-derive env -C "$W" node $P/R9/derive.js --check
chk hist-r9-digest env -C "$W" python3 -I $P/R9/digest.py
chk hist-r7-baseline env -C "$W" node $P/R7/baseline.js
chk hist-r7-repair env -C "$W" node $P/R7/repair-checks.js
r7changes
say "historical R7 outputs differing from committed: $(echo $changed)"
must "copy of the R7 baseline evidence" cp "$W/${R7OUT[0]}" "$H/r7-baseline.json"
must "copy of the R7 repair-checks evidence" cp "$W/${R7OUT[1]}" "$H/r7-repair-checks.json"
git -C "$W" diff --stat >"$OUT/hist-r7-drift.log" || stop harness "git diff --stat failed for the historical worktree (exit $?)" 3
[ "$CONTROL" = unrestored ] || must "restoration of the R7 outputs" git -C "$W" checkout -- "${R7OUT[@]}"
gstatus "$W" "historical worktree" dirty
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
gstatus "$REPO" "repository (after)" after
[ "$before" = "$after" ] || stop harness "the run changed the repository's git status" 3
say "repository git status unchanged by the run"
[ -z "$failed" ] || stop check "${failed# }" 1
say "RESULT: pass"
