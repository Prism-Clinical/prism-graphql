#!/usr/bin/env bash
# A throwaway PostgreSQL database for verifying a change. It only ever creates and drops
# databases named verify_<something>, as the role prism_verify, and refuses any other name.
#
#   eval "$(bash .claude/skills/verify/testdb.sh create)"   creates one, runs every migration from
#                                                           zero, and exports TEST_DB_*, POSTGRES_* and
#                                                           VERIFY_FAILED_MIGRATIONS (names that failed)
#   bash .claude/skills/verify/testdb.sh drop "$TEST_DB_NAME"
#   bash .claude/skills/verify/testdb.sh empty              one with no tables, for the existing test suites
#   bash .claude/skills/verify/testdb.sh list               leftovers from earlier runs
#
# Needs, once per machine: the role prism_verify (CREATEDB) with its password in ~/.pgpass, and the
# template database verify_template holding the extensions the migrations use (vector, age, ltree,
# pg_trgm), because two of them can only be created by a superuser.
set -euo pipefail

host=${VERIFY_PG_HOST:-localhost}
port=${VERIFY_PG_PORT:-5432}
role=prism_verify
root=$(git -C "$(dirname "${BASH_SOURCE[0]}")" rev-parse --show-toplevel)
sql() { psql -h "$host" -p "$port" -U "$role" -v ON_ERROR_STOP=1 -q "$@"; }
guard() { [[ $1 =~ ^verify_[a-z0-9_]+$ && $1 != verify_template ]] || { echo "refused: '$1' is not a verify_ test database" >&2; exit 1; }; }

case ${1:-} in
  create)
    db="verify_$(date +%m%d%H%M%S)_$$"
    guard "$db"
    sql -d postgres -c "CREATE DATABASE $db TEMPLATE verify_template" >&2
    failed=""
    skipped=""
    for f in "$root"/shared/data-layer/migrations/*.sql; do
      # Only the part above a "-- DOWN" marker is applied, as run-migrations.sh does. Each file is one
      # transaction, so a migration that fails leaves nothing behind, and the later ones still run.
      if ! sed '/^-- DOWN/,$d' "$f" | sql -1 -d "$db" >"/tmp/$db.log" 2>&1; then
        if grep -q 'access to library "age" is not allowed' "/tmp/$db.log"; then
          # LOAD 'age' needs a superuser, and prism_verify is not one. Not a defect of the migration.
          skipped="$skipped $(basename "$f")"
        else
          failed="$failed $(basename "$f")"
          echo "migration failed: $(basename "$f")" >&2
          grep -m 3 -E "ERROR|DETAIL" "/tmp/$db.log" >&2
        fi
      fi
    done
    rm -f "/tmp/$db.log"
    echo "migrations run from zero: $(ls "$root"/shared/data-layer/migrations/*.sql | wc -l), failed:${failed:- none}" >&2
    echo "not run, need a superuser for the graph extension (their tables are missing here):${skipped:- none}" >&2
    echo "export VERIFY_FAILED_MIGRATIONS=\"${failed# }\" VERIFY_SKIPPED_MIGRATIONS=\"${skipped# }\""
    pw=$(awk -F: -v r="$role" '$4==r {print $5; exit}' ~/.pgpass)
    for p in TEST_DB POSTGRES; do
      echo "export ${p}_HOST=$host ${p}_PORT=$port ${p}_USER=$role ${p}_PASSWORD=$pw"
    done
    echo "export TEST_DB_NAME=$db POSTGRES_DB=$db"
    ;;
  empty)
    # No migrations: the existing test suites build their own small schema and do not fit the real one.
    db="verify_$(date +%m%d%H%M%S)_$$_empty"
    guard "$db"
    sql -d postgres -c "CREATE DATABASE $db TEMPLATE verify_template" >&2
    pw=$(awk -F: -v r="$role" '$4==r {print $5; exit}' ~/.pgpass)
    echo "export TEST_DB_HOST=$host TEST_DB_PORT=$port TEST_DB_USER=$role TEST_DB_PASSWORD=$pw TEST_DB_NAME=$db"
    ;;
  drop)
    guard "${2:?name of the database to drop}"
    sql -d postgres -c "DROP DATABASE IF EXISTS $2"
    ;;
  list)
    sql -d postgres -Atc "SELECT datname FROM pg_database WHERE datname LIKE 'verify\_%' AND datname <> 'verify_template'"
    ;;
  *)
    echo "usage: testdb.sh create | empty | drop <name> | list" >&2
    exit 1
    ;;
esac
