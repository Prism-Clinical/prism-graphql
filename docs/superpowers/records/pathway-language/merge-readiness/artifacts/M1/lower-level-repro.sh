#!/usr/bin/env bash
# M1 repair (F3): regenerate C1/lower-level.txt's body in a DISPOSABLE checkout and compare it with
# the committed transcript. Never writes into a tracked file.
#
# Usage: lower-level-repro.sh <checkout-root> <committed-transcript> <out-file>
#   <checkout-root>         a disposable checkout (any revision) with `npm ci` already run in libs/pathway-language
#   <committed-transcript>  path to the committed C1/lower-level.txt to compare against
#   <out-file>              where to write the regenerated transcript (outside the repository)
# The transcript is the transcript's two '#' header lines, a blank line, then Jest's --verbose report
# (stderr) of the six named suites with each " (<n> ms)" duration and the trailing "Time:" line
# removed. Prints test count, title count and the comparison; exit 0 iff byte-identical.
set -u
root=$1; committed=$2; out=$3
suites="src/__tests__/compile-assessment.test.ts src/__tests__/assessment-validate.test.ts src/__tests__/assessment-record.test.ts src/__tests__/assessment-snapshot.test.ts src/__tests__/assessment-reevaluation.test.ts src/__tests__/try-assess.test.ts"
raw=$(mktemp)
( cd "$root/libs/pathway-language" && npx jest --verbose $suites ) >"$raw.stdout" 2>"$raw" || { echo "jest failed"; exit 1; }
{ head -2 "$committed"; echo; sed -E -e 's/ \([0-9]+ ms\)$//' -e '/^Time:/d' -e '/^Ran all test suites/d' "$raw"; } >"$out"
echo "tests: $(grep -E '^Tests:' "$out" | sed 's/  */ /g')"
echo "titles (✓) regenerated: $(grep -c '✓' "$out"); committed: $(grep -c '✓' "$committed")"
if cmp -s "$out" "$committed"; then echo "byte-identical"; exit 0; else echo "differs"; diff "$committed" "$out" | head -20; exit 1; fi
