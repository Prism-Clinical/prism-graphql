#!/usr/bin/env bash
# Local run of the checks in .github/workflows/ppl-ci.yml, in the same order.
# Every check ends as PASS, FAIL or NOT RUN. A failure does not stop the later checks.
#
# Usage:  bash libs/pathway-language/.claude/skills/verify/verify.sh
#   PPL_NODE_BINS="/path/node-v22/bin /path/node-v24/bin"   one bin folder per Node version to test.
#                                                           Unset: the node on PATH only.
#   PPL_JEST_ARGS="--maxWorkers=2"                           extra Jest arguments, for a machine short of memory.
#   PPL_SKIP_AUDIT=1                                        skip the dependency audit (needs the network).
# Exit code: 0 all passed; 1 a check failed; 2 nothing failed but something was not run.
#
# Keep in step with ppl-ci.yml: when a step is added there, add it here.
set -uo pipefail

root=$(git -C "$(dirname "${BASH_SOURCE[0]}")" rev-parse --show-toplevel) || exit 1
pkg="$root/libs/pathway-language"
records="docs/superpowers/records/pathway-language"
tmp=$(mktemp -d)
trap 'rm -r "$tmp"' EXIT
base_path=$PATH
results=()
failed=0
not_run=0

run() { # run <label> <folder> <command...>
  local label=$1 dir=$2 log
  shift 2
  log="$tmp/$(echo "$label" | tr -c 'A-Za-z0-9\n' '_').log"
  if (cd "$dir" && "$@") >"$log" 2>&1; then
    results+=("PASS     $label")
  else
    results+=("FAIL     $label")
    failed=1
    echo "---- FAIL: $label (last 40 lines)"
    tail -n 40 "$log"
  fi
}

skip() { # skip <label> <reason>
  results+=("NOT RUN  $1: $2")
  not_run=1
}

grammar_unchanged() {
  # Regenerates the parser and compares it with the files as they stood, so uncommitted work is handled.
  # The files are put back afterwards: this check reports a difference, it does not repair it.
  local gen=src/text/grammar/generated keep="$tmp/generated-before" rc=0
  rm -r "$keep" 2>/dev/null
  cp -r "$gen" "$keep" || return 1
  npm run gen:grammar || rc=1
  if [ "$rc" -eq 0 ] && ! diff -r -q "$keep" "$gen"; then
    echo "generated files differ from Ppl.g4 (run: npm run gen:grammar, and keep its output)"
    rc=1
  fi
  rm -r "$gen" && cp -r "$keep" "$gen"
  return "$rc"
}

majors=" "
for bin in ${PPL_NODE_BINS:-$(dirname "$(command -v node)")}; do
  export PATH="$bin:$base_path"
  v=$(node --version) || { skip "Node at $bin" "no node binary"; continue; }
  major=${v#v}; major=${major%%.*}
  majors="$majors$major "
  n="Node $v:"
  run "$n install from the lock file" "$pkg" npm ci --no-audit --no-fund
  run "$n generated parser matches the grammar" "$pkg" grammar_unchanged
  run "$n typecheck" "$pkg" npm run typecheck
  run "$n build" "$pkg" npm run build
  run "$n complete test suite" "$pkg" npm test -- --ci --json --outputFile="$tmp/jest-$major.json" ${PPL_JEST_ARGS:-}
  run "$n test inventory (no empty, partial or skipped suite)" "$pkg" node "$root/.github/scripts/ppl-test-inventory.cjs" "$tmp/jest-$major.json"
  if [ "$major" -ge 22 ]; then
    run "$n canonicalization cross-version check" "$root" node "$records/merge-readiness/artifacts/M1/canonical-crosscheck.cjs"
  else
    skip "$n canonicalization cross-version check" "needs Node 22 or newer"
  fi
done
for want in 22 24; do
  case "$majors" in *" $want "*) ;; *) skip "Node $want package checks" "no Node $want in PPL_NODE_BINS; CI tests Node 22 and 24" ;; esac
done

# The remaining checks run once, with the last Node above (CI uses Node 24).
conf="$records/conformance/explicit-assertion-v0/validate.py"
run "conformance fixtures" "$root" python3 "$conf"
run "conformance validator self-test" "$root" python3 "$conf" --self-test
run "programs, examples and pinned corpus" "$root" python3 "$records/programs/check.py"
run "recommendation sketch contract (R1)" "$root" node "$records/provider-assessment-loop/artifacts/R1/check.js"
run "split documents match their lists" "$root" python3 docs/superpowers/tools/split_doc.py check
run "whitespace (committed files only)" "$root" bash .github/scripts/ppl-whitespace.sh
run "CI helper regression tests" "$root" node --test .github/scripts/ppl-ci-helpers.test.cjs
if [ -n "${PPL_SKIP_AUDIT:-}" ]; then
  skip "production dependency audit" "PPL_SKIP_AUDIT is set"
else
  run "production dependency audit" "$pkg" node "$root/.github/scripts/ppl-audit.cjs"
fi

if [ -n "$(git -C "$root" status --porcelain)" ]; then
  skip "uncommitted changes" "the whitespace check reads HEAD only; commit, then run again"
fi

echo
echo "PPL verify at $(git -C "$root" rev-parse --short HEAD)"
printf '%s\n' "${results[@]}"
[ "$failed" -eq 0 ] || exit 1
[ "$not_run" -eq 0 ] || exit 2
