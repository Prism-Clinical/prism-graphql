#!/usr/bin/env bash
# AV-A0 Repair 1 negative controls (predictions: ./expectations.md § Negative controls).
# Clones the committed HEAD of this repository into a fresh temporary directory (a different checkout path),
# installs the package's locked dependencies there, then applies one mutation at a time to that clone, runs
# the clone's av-a0-repro.cjs and compares its exit code and failing check with the prediction. Each mutation
# is reverted before the next. The working checkout is never modified. The temporary directory is printed and
# left for inspection (it lives under ${TMPDIR:-/tmp}).
# Usage: bash negative-controls.sh            Exit: 0 every control as predicted; 1 otherwise; 2 setup failed.
set -u
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC="$(git -C "$HERE" rev-parse --show-toplevel)" || exit 2
REL="docs/superpowers/records/pathway-language/authoring-validation/artifacts/AV-A0"
T="$(mktemp -d "${TMPDIR:-/tmp}/av-a0-neg.XXXXXX")" || exit 2
C="$T/clone"
echo "source: $SRC @ $(git -C "$SRC" rev-parse HEAD)"; echo "clone:  $C"
git clone -q --no-hardlinks "$SRC" "$C" || exit 2
npm ci --prefix "$C/libs/pathway-language" --no-audit --no-fund --loglevel=error >"$T/npm-ci.log" 2>&1 || { echo "setup: npm ci failed (see $T/npm-ci.log)"; exit 2; }
npm run build --prefix "$C/libs/pathway-language" >"$T/build.log" 2>&1 || { echo "setup: build failed"; exit 2; }
S="$C/$REL/repair-1/av-a0-repro.cjs"
L="$C/libs/pathway-language"
PRG="docs/superpowers/records/pathway-language/programs"
fail=0
# run <id> <expected exit> <expected text in output, or -> [extra args...]
run() {
  local id="$1" want="$2" text="$3"; shift 3
  local out="$T/$id.out" got
  ( cd / && node "$S" "$@" ) >"$out" 2>&1; got=$?
  if [ "$got" = "$want" ] && { [ "$text" = "-" ] || grep -qF -- "$text" "$out"; }; then
    echo "AS PREDICTED  $id  exit $got${text:+  [$text]}"
  else
    echo "DEVIATION     $id  exit $got (predicted $want${text:+, text \"$text\"}); output: $out"; fail=1
  fi
}
restore() { git -C "$C" checkout -q -- . && git -C "$C" reset -q; }
jedit() { node -e 'const fs=require("fs");const f=process.argv[1];const d=JSON.parse(fs.readFileSync(f,"utf8"));(new Function("d",process.argv[2]))(d);fs.writeFileSync(f,JSON.stringify(d,null,2)+"\n")' "$1" "$2"; }

run N0 0 "OK:" --no-build

sed -i 's/^Distinct package IDs (current): 9/Distinct package IDs (current): 11/' "$C/$REL/inventory-programs.md"
run N1a 1 "FAIL  inventory reconciliation: stated distinct package IDs" --no-build; restore

jedit "$C/docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R9/uti-education.episode-only.ppl.json" 'd.package.id="trial.r9.changed"'
run N1b 1 "FAIL  census: totals" --no-build; restore

git -C "$C" rm -q --cached "docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R9/uti-education.episode-only.ppl.json"
run N2 1 "FAIL  census: tracked program file list" --no-build; restore

jedit "$C/docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/fixtures/EA-050.json" 'delete d.expected.markers'
run N3 1 "FAIL  expectations: distinct shapes per family" --no-build; restore

run N6 0 "OK:" --no-build   # run() always starts from cwd=/ in the clone, not the working checkout

mv "$L/dist" "$L/dist.away"
run N7 2 "compiled library missing" --no-build; mv "$L/dist.away" "$L/dist"

cp -p "$L/dist/try/try-ppl.js" "$T/try-ppl.js.bak"; echo "require('./definitely-missing-module');" >"$L/dist/try/try-ppl.js"
run N9a 2 "CLI module loading failed" --no-build; cp -p "$T/try-ppl.js.bak" "$L/dist/try/try-ppl.js"

cp -p "$L/dist/index.js" "$T/index.js.bak"; echo "require('./definitely-missing-module');" >"$L/dist/index.js"
run N9b 2 "compiled library failed to load" --no-build; cp -p "$T/index.js.bak" "$L/dist/index.js"

jedit "$C/$PRG/gerd-progressive-dysphagia.ppl.json" 'JSON.stringify(d).includes("H-URGENCY")||(()=>{throw new Error("H-URGENCY not found")})(); Object.assign(d, JSON.parse(JSON.stringify(d).split("\"H-URGENCY\"").join("\"H-URGENCY-RENAMED\"")))'
run N10a 1 "FAIL  PC-b normal compile GERD draft" --no-build; restore

jedit "$C/$PRG/gerd-progressive-dysphagia.ppl.json" 'd.nodes[2].urgency.bogus=1'
run N10b 1 "FAIL  PC-b normal compile GERD draft" --no-build; restore

jedit "$L/try/scenarios/established.json" 'd.clock="2026-01-01T00:00:00Z"'
run N11 1 "FAIL  PC-c try:ppl established scenario" --no-build; restore

mkdir -p "$C/tmp-leak"; TMPDIR="$C/tmp-leak" run N12 1 "FAIL  INT repository status unchanged" --no-build; rmdir "$C/tmp-leak" 2>/dev/null

echo "const avA0NegativeControl: number = 'not a number';" >>"$L/src/index.ts"
run N8 2 "build failed" ; restore
npm run build --prefix "$L" >"$T/rebuild.log" 2>&1
run N0-after 0 "OK:" --no-build

[ "$(git -C "$C" status --porcelain=v1 --untracked-files=all)" = "" ] || { echo "DEVIATION clone not clean at end"; fail=1; }
echo; [ "$fail" = 0 ] && echo "NEGATIVE CONTROLS: all executable controls as predicted (N4, N5 are manual)" || echo "NEGATIVE CONTROLS: deviation(s) above"
exit "$fail"
