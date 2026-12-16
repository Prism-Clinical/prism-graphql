#!/usr/bin/env bash
# PLAN repair, review F2: demonstrates the two-part baseline (SPEC 8.5) in a disposable worktree.
#   1. historical R9 trial passes on a clean checkout of the pinned pre-edit baseline;
#   2. a K0-style status edit to the package README (line 34) makes that historical trial fail by design;
#   3. with the same edit, every current-candidate check passes;
#   4. a prototype protected-input guard tolerates the README edit and catches a one-byte src change;
#   5. the worktree is clean afterwards and is removed.
# Writes nothing inside the calling repository except the temporary worktree registration.
# usage: f2-baseline-demo.sh <node-bin-dir> [<out-dir>]   (run from anywhere inside the repository)
set -uo pipefail
NODE_BIN=${1:?node bin dir}; OUT=${2:-$(mktemp -d)}; export PATH=$NODE_BIN:$PATH
BASE=6a7be52c51899d0399cdef2a0675f2d4e94e76ee
REPO=$(git rev-parse --show-toplevel); TMP=$(mktemp -d); W=$TMP/wt
D=docs/superpowers/records/pathway-language; R9=$D/provider-assessment-loop/artifacts/R9
fail=0; expect(){ local what=$1 want=$2 got=$3; if [ "$want" = "$got" ]; then echo "OK   $what (exit $got)"; else echo "FAIL $what: expected exit $want, got $got"; fail=1; fi; }
inw(){ ( cd "$W" || exit 99; "$@" ); }
inpkg(){ ( cd "$W/libs/pathway-language" || exit 99; "$@" ); }
mkdir -p "$OUT"; echo "node $(node --version); out $OUT"
git -C "$REPO" worktree add --detach "$W" "$BASE" >"$OUT/worktree.log" 2>&1 || { echo "FAIL worktree"; exit 2; }
trap 'git -C "$REPO" worktree remove --force "$W" >/dev/null 2>&1' EXIT
inpkg npm ci --no-audit --no-fund >"$OUT/npmci.log" 2>&1; expect "npm ci" 0 $?
inpkg npm run build >"$OUT/build.log" 2>&1; expect "build" 0 $?
inw env R9_OUT="$OUT/r9-control" node $R9/trial.js >"$OUT/r9-control.log" 2>&1; expect "historical R9 trial, clean baseline" 0 $?
sed -i '34s/R8b in review/R8b merged/' "$W/libs/pathway-language/README.md"
[ "$(git -C "$W" diff --name-only)" = "libs/pathway-language/README.md" ] && echo "OK   status edit applied (README line 34 only)" || { echo "FAIL status edit"; fail=1; }
inw env R9_OUT="$OUT/r9-edited" node $R9/trial.js >"$OUT/r9-edited.log" 2>&1; expect "historical R9 trial on the edited tree (must fail by design)" 1 $?
grep -q "protected inputs differ from 9780e52" "$OUT/r9-edited.log" && echo "OK   failure reason is the R9 protected-input guard" || { echo "FAIL unexpected R9 failure reason"; fail=1; }
inpkg npm run typecheck >"$OUT/typecheck.log" 2>&1; expect "candidate typecheck" 0 $?
inpkg npm run build >"$OUT/build2.log" 2>&1; expect "candidate build" 0 $?
inpkg npm test -- --ci --json --outputFile="$OUT/jest.json" >"$OUT/jest.log" 2>&1; expect "candidate test suite" 0 $?
inpkg node ../../.github/scripts/ppl-test-inventory.cjs "$OUT/jest.json" >"$OUT/inventory.log" 2>&1; expect "candidate test inventory" 0 $?
inw python3 $D/conformance/explicit-assertion-v0/validate.py >"$OUT/validate.log" 2>&1; expect "candidate validator" 0 $?
inw python3 $D/conformance/explicit-assertion-v0/validate.py --self-test >"$OUT/selftest.log" 2>&1; expect "candidate validator self-test" 0 $?
inw node $D/merge-readiness/artifacts/M1/canonical-crosscheck.cjs >"$OUT/canonical.log" 2>&1; expect "candidate canonical cross-check" 0 $?
inw python3 $D/programs/check.py >"$OUT/programs.log" 2>&1; expect "candidate programs check" 0 $?
inw node $D/provider-assessment-loop/artifacts/R1/check.js >"$OUT/r1.log" 2>&1; expect "candidate R1 check" 0 $?
inw node --test --test-reporter=tap .github/scripts/ppl-ci-helpers.test.cjs >"$OUT/helpers.log" 2>&1; expect "candidate CI helpers" 0 $?
inpkg node ../../.github/scripts/ppl-audit.cjs >"$OUT/audit.log" 2>&1; expect "candidate production audit" 0 $?
tail -1 "$OUT/inventory.log"
python3 - "$W" <<'PY'
import hashlib, os, subprocess, sys
W = sys.argv[1]
ROOTS = ["libs/pathway-language/src", "docs/superpowers/records/pathway-language/corpus",
         "docs/superpowers/records/pathway-language/conformance", "docs/superpowers/records/pathway-language/programs",
         "docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts",
         "docs/superpowers/records/pathway-language/provider-assessment-loop/reviews"]
files = subprocess.run(["git", "-C", W, "ls-files", "--", *ROOTS], capture_output=True, text=True, check=True).stdout.split()
base = {f: hashlib.sha256(subprocess.run(["git", "-C", W, "show", "HEAD:" + f], capture_output=True, check=True).stdout).hexdigest() for f in files}
def changed():
    return sorted(f for f in files if hashlib.sha256(open(os.path.join(W, f), "rb").read()).hexdigest() != base[f])
ok = True
c = changed(); print(("OK  " if not c else "FAIL") + f" prototype guard tolerates the README status edit ({len(files)} protected files)"); ok &= not c
p = os.path.join(W, "libs/pathway-language/src/identity.ts"); orig = open(p, "rb").read()
open(p, "ab").write(b" "); c = changed(); open(p, "wb").write(orig)
print(("OK  " if c == ["libs/pathway-language/src/identity.ts"] else "FAIL") + f" prototype guard catches a one-byte src change: {c}"); ok &= c == ["libs/pathway-language/src/identity.ts"]
sys.exit(0 if ok else 1)
PY
[ $? -eq 0 ] || fail=1
git -C "$W" checkout -- libs/pathway-language/README.md
n=$(git -C "$W" status --porcelain | wc -l); [ "$n" -eq 0 ] && echo "OK   worktree clean after restore" || { echo "FAIL worktree has $n changed paths"; fail=1; }
echo "f2-baseline-demo: $([ $fail -eq 0 ] && echo ALL EXPECTATIONS MET || echo FAILED)"
exit $fail
