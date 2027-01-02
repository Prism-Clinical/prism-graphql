#!/usr/bin/env bash
# Puts newer commits of the care plan pages live, one step at a time, or takes them back. go-live.sh came before it.
# Read the page of the go-live first. The newest is ../2027-01-02-ppl-outline-go-live.md.
# Usage: update.sh <settings> <step>     steps: code build service swap | undo-swap undo-service
set -euo pipefail
. "$1"
SERVICE=$LIVE/prism-graphql-$SERVICE_COMMIT/apps/ppl-service
BUILD=$LIVE/prism-admin-dashboard-$DASHBOARD_COMMIT
SECRET=$LIVE/ppl-service.env
BEFORE=$LIVE/dashboard-build-before-$DASHBOARD_COMMIT

answers() { # answers <address> <status> [text that the answer must hold] [more for curl]
  local body
  for _ in $(seq 20); do
    body=$(curl -s -m 10 -w '\n%{http_code}' "${@:4}" "$1" || true)
    if [[ ${body##*$'\n'} == "$2" && $body == *"${3:-}"* ]]; then echo "ok  $1 $2"; return; fi
    sleep 0.5
  done
  echo "NOT $2${3:+ with $3}: $1" >&2; return 1
}
lists() { answers "$1" 200 '{"data":{"submissions":' -H 'Content-Type: application/json' -d '{"operationName":"Submissions"}'; }
newest() { # newest <address>: a request that only the new service answers
  answers "$1" 200 "$NEW_ANSWER" -H 'Content-Type: application/json' -d "$NEW_REQUEST"
}
# One check on each line, here and below: bash goes on after a failure on the left of &&.
pages() {
  answers "http://127.0.0.1:$1/" 200
  answers "http://127.0.0.1:$1/care-plans" 200 'Submit a care plan'
  lists "http://127.0.0.1:$1/care-plans/api/graphql"
}
unused() { # unused <port>: a trial that was killed hard leaves its process there, and the next one would check that
  if (: < "/dev/tcp/127.0.0.1/$1") 2>/dev/null; then echo "port $1 is in use. Look with: ss -ltnp 'sport = :$1'" >&2; return 1; fi
}
keep_list() { # what runs now is what starts after a reboot
  cp -p "$PM2_HOME/dump.pm2" "$PM2_HOME/dump.pm2.$(date +%s)"
  pm2 save
}
start() { # start <folder of the service>: as go-live.sh starts it
  env -i HOME="$HOME" PATH="$PATH" PM2_HOME="$PM2_HOME" NODE_OPTIONS=--max-old-space-size=384 \
    pm2 start "$1/dist/index.js" --name ppl-service --cwd "$1" \
    --max-memory-restart 1200M --exp-backoff-restart-delay 100 --node-args "--env-file=$SECRET"
}

dump() { # dump <word>: a copy of the database, which only this user can read
  local copy=$LIVE/ppl_db-$1-$SERVICE_COMMIT-$(date +%s).sql
  (umask 077; $ADMIN_DUMP ppl_db > "$copy")
  tail -5 "$copy" | grep -q 'dump complete'
  echo "copy $copy"
}

case $2 in
  code)
    git -C "$GRAPHQL_REPO" worktree add --detach "$LIVE/prism-graphql-$SERVICE_COMMIT" "$SERVICE_COMMIT"
    for part in libs/pathway-language apps/ppl-service; do
      npm --prefix "$LIVE/prism-graphql-$SERVICE_COMMIT/$part" ci --no-audit --no-fund
      npm --prefix "$LIVE/prism-graphql-$SERVICE_COMMIT/$part" run build
    done
    cat "$SERVICE/dist/library-build.txt" ;;
  build)
    git -C "$DASHBOARD_REPO" worktree add --detach "$BUILD" "$DASHBOARD_COMMIT"
    echo "PPL_SERVICE_URL=http://127.0.0.1:$SERVICE_PORT" > "$BUILD/.env.production.local"
    npm --prefix "$BUILD" ci --no-audit --no-fund
    npm --prefix "$BUILD" run build
    unused "$TRY_PORT"
    env -C "$BUILD" node node_modules/next/dist/bin/next start -H 127.0.0.1 -p "$TRY_PORT" & tried=$!
    trap 'kill $tried; wait $tried || true' EXIT
    pages "$TRY_PORT" ;;
  service)
    # The database changes here and not in a step of its own: the service that runs now cannot save tests on the changed one.
    unused "$TRY_SERVICE_PORT"
    dump before
    # All of it or none. A step that stopped after this can be run again: the database is then left as it is.
    if [[ $($ADMIN_PSQL -At -d ppl_db -c "$MIGRATED") == t ]]; then echo 'the database is changed already'; else
      { echo 'SET ROLE ppl;'; for file in $MIGRATIONS; do cat "$SERVICE/db/$file.sql"; done; } | $ADMIN_PSQL -q -1 -v ON_ERROR_STOP=1 -d ppl_db
      echo 'the database is changed'
    fi
    # First beside the one that runs, on a port of its own. What the environment says goes before the file.
    env -i PATH="$PATH" PORT="$TRY_SERVICE_PORT" node "--env-file=$SECRET" "$SERVICE/dist/index.js" & tried=$!
    trap 'kill $tried; wait $tried || true' EXIT
    newest "http://127.0.0.1:$TRY_SERVICE_PORT/graphql"
    lists "http://127.0.0.1:$TRY_SERVICE_PORT/graphql"
    pm2 delete ppl-service
    start "$SERVICE"
    newest "http://127.0.0.1:$SERVICE_PORT/graphql"
    # At once: after a reboot, the earlier service on the changed database would run removed tests again.
    keep_list
    # Through the dashboard as well, whose pages are still the earlier ones.
    pages "$DASHBOARD_PORT" ;;
  swap)
    # The new pages need the new service.
    newest "http://127.0.0.1:$SERVICE_PORT/graphql"
    # Either one is left by a swap that stopped. Copying onto it would put a mixed build live.
    for left in "$BEFORE" "$DASHBOARD_REPO/.next.new"; do
      [[ ! -e $left ]] || { echo "$left exists already. See \"If a step stops half way\" on the page of the first go-live." >&2; exit 1; }
    done
    cp -a "$BUILD/.next" "$DASHBOARD_REPO/.next.new"
    mv "$DASHBOARD_REPO/.next" "$BEFORE"
    mv "$DASHBOARD_REPO/.next.new" "$DASHBOARD_REPO/.next"
    pm2 restart "$DASHBOARD_PROCESS"
    pages "$DASHBOARD_PORT"
    # The new page of a plan that was saved before. The earlier build has no such page.
    id=$(curl -s -m 10 "http://127.0.0.1:$SERVICE_PORT/graphql" -H 'Content-Type: application/json' -d '{"operationName":"Submissions"}' | grep -o '"id":"[0-9a-f-]*"' | tail -1 | cut -d'"' -f4)
    answers "http://127.0.0.1:$DASHBOARD_PORT/care-plans/$id/$NEW_PAGE" 200
    keep_list ;;
  undo-swap)
    [[ -d $BEFORE ]] || { echo 'there is no earlier build to go back to' >&2; exit 1; }
    # A swap that stopped between its two moves left no build there at all.
    [[ ! -e $DASHBOARD_REPO/.next ]] || mv "$DASHBOARD_REPO/.next" "$LIVE/dashboard-build-undone-$(date +%s)"
    mv "$BEFORE" "$DASHBOARD_REPO/.next"
    pm2 restart "$DASHBOARD_PROCESS"
    pages "$DASHBOARD_PORT"
    keep_list ;;
  undo-service) # after undo-swap, because the new pages need the new service
    # The copy comes first: when it fails, as on a full disk, the service still runs and nothing has changed.
    # The earlier service needs the earlier rules. What only the new one knows, such as who removed a test, is then in the copy only.
    dump undone
    pm2 delete ppl-service || true
    $ADMIN_PSQL -q -1 -v ON_ERROR_STOP=1 -d ppl_db < "$(dirname "$0")/$UNDO_MIGRATIONS" && undone=yes || undone=no
    # Started in either case: it can at least show the plans.
    start "$SERVICE_BEFORE"
    lists "http://127.0.0.1:$SERVICE_PORT/graphql"
    keep_list
    [[ $undone == yes ]] || { echo 'NOT undone in the database: saving a plan with tests fails until it is' >&2; exit 1; } ;;
  *) echo "no such step: $2" >&2; exit 1 ;;
esac
