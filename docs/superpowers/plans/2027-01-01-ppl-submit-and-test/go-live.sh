#!/usr/bin/env bash
# Puts the care plan pages live, one step at a time, or takes them back. Read ../2027-01-01-ppl-submit-and-test-go-live.md first.
# Usage: go-live.sh <settings> <step>     steps: code database service build swap save | undo-swap undo-service
set -euo pipefail
. "$1"
SERVICE=$LIVE/prism-graphql/apps/ppl-service
BUILD=$LIVE/prism-admin-dashboard
SECRET=$LIVE/ppl-service.env
# Outside the checkout, where a later build could read it.
BEFORE=$LIVE/dashboard-build-before

answers() { # answers <address> <status> [text that the answer must hold] [more for curl]
  local body
  for _ in $(seq 20); do
    body=$(curl -s -m 10 -w '\n%{http_code}' "${@:4}" "$1" || true)
    if [[ ${body##*$'\n'} == "$2" && $body == *"${3:-}"* ]]; then echo "ok  $1 $2"; return; fi
    sleep 0.5
  done
  echo "NOT $2${3:+ with $3}: $1" >&2; return 1
}
pages() { # pages <port>: the site, the new pages, and the way from the pages through the service to its database
  answers "http://127.0.0.1:$1/" 200 &&
    answers "http://127.0.0.1:$1/care-plans" 200 'Submit a care plan' &&
    answers "http://127.0.0.1:$1/care-plans/api/graphql" 200 '{"data":{"submissions":' \
      -H 'Content-Type: application/json' -d '{"operationName":"Submissions"}'
}

case $2 in
  code)
    mkdir -p -m 700 "$LIVE"
    git -C "$GRAPHQL_REPO" worktree add --detach "$LIVE/prism-graphql" "$SERVICE_COMMIT"
    for part in libs/pathway-language apps/ppl-service; do
      npm --prefix "$LIVE/prism-graphql/$part" ci --no-audit --no-fund
      npm --prefix "$LIVE/prism-graphql/$part" run build
    done
    cat "$SERVICE/dist/library-build.txt" ;;
  database)
    [[ ! -e $SECRET ]] || { echo "$SECRET exists already" >&2; exit 1; }
    umask 077
    password=$(openssl rand -hex 24)
    # The password goes through files and pipes only, so that no list of processes shows it.
    printf 'PPL_DATABASE_URL=postgres://ppl:%s@127.0.0.1:%s/ppl_db\nPORT=%s\nNODE_ENV=production\n' "$password" "$DB_PORT" "$SERVICE_PORT" > "$SECRET"
    printf "CREATE ROLE ppl LOGIN PASSWORD '%s';\nCREATE DATABASE ppl_db OWNER ppl;\nREVOKE CONNECT ON DATABASE ppl_db FROM PUBLIC;\n" "$password" | $ADMIN_PSQL -q -v ON_ERROR_STOP=1 -d postgres
    { echo 'SET ROLE ppl;'; cat "$SERVICE/db/001_submissions.sql"; } | $ADMIN_PSQL -q -v ON_ERROR_STOP=1 -d ppl_db
    $ADMIN_PSQL -d ppl_db -c '\dt' ;;
  service)
    # An empty environment, so that no other secret is copied into pm2. Node reads the password from the file.
    # While the database does not answer, for example after a reboot, pm2 tries again ever more slowly and never gives up.
    # The process may hold 384 MB itself, and each of its two checks 256 MB. pm2 restarts it above 1200 MB.
    env -i HOME="$HOME" PATH="$PATH" PM2_HOME="$PM2_HOME" NODE_OPTIONS=--max-old-space-size=384 \
      pm2 start "$SERVICE/dist/index.js" --name ppl-service --cwd "$SERVICE" \
      --max-memory-restart 1200M --exp-backoff-restart-delay 100 --node-args "--env-file=$SECRET"
    answers "http://127.0.0.1:$SERVICE_PORT/health" 200 pass ;;
  build)
    git -C "$DASHBOARD_REPO" worktree add --detach "$BUILD" "$DASHBOARD_COMMIT"
    echo "PPL_SERVICE_URL=http://127.0.0.1:$SERVICE_PORT" > "$BUILD/.env.production.local"
    npm --prefix "$BUILD" ci --no-audit --no-fund
    npm --prefix "$BUILD" run build
    # The new build is tried on a private port before it goes anywhere near the site.
    env -C "$BUILD" node node_modules/next/dist/bin/next start -H 127.0.0.1 -p "$TRY_PORT" & tried=$!
    trap 'kill $tried' EXIT
    pages "$TRY_PORT" ;;
  swap)
    # Either one is left by a swap that stopped. Copying onto it would put a mixed build live.
    for left in "$BEFORE" "$DASHBOARD_REPO/.next.new"; do
      [[ ! -e $left ]] || { echo "$left exists already. See \"If a step stops half way\"." >&2; exit 1; }
    done
    cp -a "$BUILD/.next" "$DASHBOARD_REPO/.next.new"
    cp "$BUILD/.env.production.local" "$DASHBOARD_REPO/"
    mv "$DASHBOARD_REPO/.next" "$BEFORE"
    mv "$DASHBOARD_REPO/.next.new" "$DASHBOARD_REPO/.next"
    pm2 restart "$DASHBOARD_PROCESS"
    pages "$DASHBOARD_PORT" ;;
  undo-swap)
    [[ -d $BEFORE ]] || { echo 'there is no earlier build to go back to' >&2; exit 1; }
    # The new build moves out of the way first. Otherwise the earlier one would land inside it.
    # A swap that stopped between its two moves left no build there at all.
    [[ ! -e $DASHBOARD_REPO/.next ]] || mv "$DASHBOARD_REPO/.next" "$LIVE/dashboard-build-undone-$(date +%s)"
    mv "$BEFORE" "$DASHBOARD_REPO/.next"
    rm -f "$DASHBOARD_REPO/.env.production.local"
    pm2 restart "$DASHBOARD_PROCESS"
    answers "http://127.0.0.1:$DASHBOARD_PORT/" 200 && answers "http://127.0.0.1:$DASHBOARD_PORT/care-plans" 404 ;;
  undo-service) pm2 delete ppl-service ;;
  save)
    [[ ! -e $PM2_HOME/dump.pm2 ]] || cp -p "$PM2_HOME/dump.pm2" "$PM2_HOME/dump.pm2.$(date +%s)"
    pm2 save ;;
  *) echo "no such step: $2" >&2; exit 1 ;;
esac
