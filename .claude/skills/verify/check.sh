#!/usr/bin/env bash
# Fixed checks for one service of prism-graphql. Every check ends as PASS, FAIL or NOT RUN.
# A failure does not stop the later checks.
#
# Usage:  bash .claude/skills/verify/check.sh <service>        e.g. providers-service
#   VERIFY_BASE=origin/main          what the change is compared with (default origin/main).
#   VERIFY_NODE_BINS="/a/bin /b/bin" bin folders of extra Node versions to run the tests on.
#   VERIFY_JEST_ARGS="--maxWorkers=2"
#   Suites that need a database get an empty one from testdb.sh, and a Redis on port 14079.
# Exit code: 0 all passed; 1 a check failed; 2 nothing failed but something was not run.
set -uo pipefail

svc=${1:?usage: check.sh <service folder under apps/>}
root=$(git -C "$(dirname "${BASH_SOURCE[0]}")" rev-parse --show-toplevel) || exit 1
app="$root/apps/$svc"
[ -d "$app" ] || { echo "no such service: apps/$svc"; exit 1; }
base=${VERIFY_BASE:-origin/main}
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

# Files the change touches: committed since the base, plus uncommitted and untracked.
changed=$( { git -C "$root" diff --name-only "$base"...HEAD; git -C "$root" diff --name-only HEAD; \
             git -C "$root" ls-files --others --exclude-standard; } | sort -u )
changed_ts=$(echo "$changed" | grep -E "^apps/$svc/.*\.ts$" | grep -v __generated__ || true)

install() { # a fresh worktree has no node_modules; the service has its own package
  [ -d "$root/node_modules" ] || (cd "$root" && npm ci --no-audit --no-fund) || return 1
  [ -d "$app/node_modules" ] || (cd "$app" && npm ci --no-audit --no-fund --ignore-scripts)
}

generated_unchanged() {
  # Rebuilds (codegen, then tsc) and compares the generated types with the files as they stood.
  local gen=src/__generated__ rc=0
  [ -d "$gen" ] || { npm run build; return; }
  cp -r "$gen" "$tmp/generated-before" || return 1
  npm run build || rc=1
  if ! diff -r -q "$tmp/generated-before" "$gen"; then
    echo "generated types differ from the schema (run: npm run codegen, and keep its output)"
    rc=1
  fi
  rm -r "$gen" && cp -r "$tmp/generated-before" "$gen"
  return "$rc"
}

typecheck_changed() {
  # The service's tsconfig leaves the tests out and Jest has type checking off, so a type error
  # in a test is otherwise never seen. The repository has old errors; only changed files count.
  local cfg="$app/tsconfig.verify.json" out rc=0
  printf '{"extends":"./tsconfig.json","compilerOptions":{"noEmit":true},"include":["src/**/*"],"exclude":["dist","node_modules"]}' >"$cfg"
  out=$("$app/node_modules/.bin/tsc" -p "$cfg" 2>&1 || true)
  rm "$cfg"
  for f in $changed_ts; do
    echo "$out" | grep -F "$f(" && rc=1
  done
  return "$rc"
}

lint_changed() {
  # shellcheck disable=SC2086
  "$root/node_modules/.bin/eslint" $changed_ts
}

run "install (repository and apps/$svc)" "$root" install
run "build, and generated types match the schema" "$app" generated_unchanged
if [ -n "$changed_ts" ]; then
  run "typecheck of changed files, tests included" "$root" typecheck_changed
  if ls "$root"/eslint.config.* "$root"/.eslintrc* >/dev/null 2>&1; then
    run "lint of changed files" "$root" lint_changed
  else
    skip "lint of changed files" "the repository has no ESLint configuration, so nothing can be linted"
  fi
else
  skip "typecheck and lint of changed files" "no changed .ts file under apps/$svc compared with $base"
fi

# Tests. Suites that import the shared test database helper need a database.
all_tests=$(cd "$root" && find "apps/$svc/src" -name '*.test.ts' | sort)
db_tests=$(cd "$root" && echo "$all_tests" | xargs -r grep -l "test-utils" || true)
# They get an empty database of their own (they build a small schema themselves, which does not fit
# the migrated one) and a Redis of their own, never the machine's. Both are removed at the end.
here=$(dirname "${BASH_SOURCE[0]}")
tests=$(comm -23 <(echo "$all_tests") <(echo "$db_tests" | sort))
if [ -n "$db_tests" ]; then
  if dbenv=$(bash "$here/testdb.sh" empty 2>"$tmp/testdb.log") && command -v redis-server >/dev/null; then
    eval "$dbenv"
    export TEST_REDIS_HOST=127.0.0.1 TEST_REDIS_PORT=14079 TEST_REDIS_DB=0
    redis-server --port "$TEST_REDIS_PORT" --bind 127.0.0.1 --save '' --appendonly no >"$tmp/redis.log" 2>&1 &
    redis_pid=$!
    trap 'kill "$redis_pid" 2>/dev/null; bash "$here/testdb.sh" drop "$TEST_DB_NAME" >/dev/null 2>&1; rm -r "$tmp"' EXIT
    sleep 1
    tests=$all_tests
  else
    skip "tests that need a database ($(echo "$db_tests" | wc -l) suites)" "no test database or no redis-server: $(tail -n 1 "$tmp/testdb.log" 2>/dev/null)"
  fi
fi
# Never let a test reach the live gateway on port 4000.
export NODE_ENV=test TEST_GATEWAY_URL=${TEST_GATEWAY_URL:-http://127.0.0.1:9}
for bin in "$(dirname "$(command -v node)")" ${VERIFY_NODE_BINS:-}; do
  export PATH="$bin:$base_path"
  v=$(node --version)
  if [ -n "$tests" ]; then
    # shellcheck disable=SC2086
    run "Node $v: tests of apps/$svc" "$root" node node_modules/.bin/jest --ci ${VERIFY_JEST_ARGS:-} $tests
  else
    skip "Node $v: tests of apps/$svc" "no test can run without a database"
  fi
done
[ -n "${VERIFY_NODE_BINS:-}" ] || skip "tests on a newer Node" "VERIFY_NODE_BINS is not set; CI uses Node 20, newer versions have differed before"

echo
echo "prism-graphql verify, apps/$svc at $(git -C "$root" rev-parse --short HEAD), compared with $base"
printf '%s\n' "${results[@]}"
[ "$failed" -eq 0 ] || exit 1
[ "$not_run" -eq 0 ] || exit 2
