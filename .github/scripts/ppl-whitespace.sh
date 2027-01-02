#!/usr/bin/env bash
# PPL CI: whitespace check over EVERY tracked line of the PPL paths at HEAD (diff against the empty tree),
# so it needs no comparison base and cannot pass on an empty or unresolvable diff.
# Known baseline exceptions are narrowed in /.gitattributes (one whitespace class, three exact paths).
# Usage (from the repository root): bash .github/scripts/ppl-whitespace.sh
set -euo pipefail
paths=(
  libs/pathway-language
  docs/superpowers/records/pathway-language
  ':(glob)docs/superpowers/specs/*pathway-language*'
  .github/workflows/ppl-ci.yml
  ':(glob).github/scripts/ppl-*'
  .gitattributes
)
count=$(git ls-files -- "${paths[@]}" | wc -l)
if [ "$count" -lt 1 ]; then echo "::error title=PPL whitespace::no tracked files match the PPL paths"; exit 1; fi
empty=$(git hash-object -t tree /dev/null)
echo "Checking whitespace in $count tracked PPL files at $(git rev-parse --short HEAD)"
if ! git -c core.whitespace= diff --check "$empty" HEAD -- "${paths[@]}"; then
  echo "::error title=PPL whitespace::whitespace errors above (reproduce: bash .github/scripts/ppl-whitespace.sh)"
  exit 1
fi
echo "PASS: no whitespace errors"
