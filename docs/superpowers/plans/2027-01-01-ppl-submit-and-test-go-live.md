# Putting the care plan pages on goprism.net

**Status: written, not approved, nothing done.** Every step waits for Wyeth's own yes. Design: [SUBMIT](../specs/2027-01-01-ppl-submit-and-test-design.md).

What goes live: `feat/ppl-service` at `b2027918` (prism-graphql) and `feat/care-plan-submit` at `7476229` (prism-admin-dashboard). If either changes, check again and write the new commit here first.

## What changes on the server

| # | What | New or existing | What a visitor notices |
|---|---|---|---|
| 1 | A database `ppl_db` with its own login `ppl`, in the PostgreSQL that already runs | New. `prism_db` is not opened or changed | Nothing |
| 2 | A folder `features/live-ppl-service/prism-graphql`, a worktree fixed at the commit above, with its packages and its build | New. The main `prism-graphql` checkout is not pulled | Nothing |
| 3 | A fourth pm2 process, `ppl-service`, on `127.0.0.1:4018` | New. About 75 MB when idle, and at most two checks at once with 256 MB each | Nothing |
| 4 | The admin dashboard: new code from `master`, a file `.env.production.local` with one line, a new build, and one restart | **Existing, serves goprism.net** | Pages may fail to load during the build and the restart, about a minute |
| 5 | The saved pm2 process list, so that `ppl-service` also starts after a reboot | **Existing file** | Nothing |

**Not touched:** `pathway-service`, `gateway`, `prism_db`, Redis, nginx, the firewall, Cloudflare. nginx already sends `/care-plans` to the dashboard.

**What becomes public:** anyone with the address can read every submitted plan and submit their own, until the IP limit is in place. The service stops accepting plans at 1 GB. The pages ask for made-up patients only, but nothing can stop a person from pasting something else. README of `ppl-service` says how to remove a text.

## Before

- [ ] Wyeth has said yes to this page.
- [ ] Wyeth has merged `feat/care-plan-submit` into `master` of prism-admin-dashboard. `feat/ppl-service` needs no merge, because step 2 uses the commit.
- [ ] No other build or browser test runs on the server (15 GB of memory, no swap).
- [ ] The main dashboard checkout has an uncommitted change in `package-lock.json` (found 2027-01-01: only `"peer": true` marks that npm adds and removes). Git refuses the pull while it is there. Look at it again; if it is still only that, save it as a patch and put the file back.

## Steps

Each command is run on its own, and the next step starts only when the check passes.

1. **Database.** As the `postgres` user: create login `ppl` with a new random password, and database `ppl_db` owned by it. As `ppl`: run `apps/ppl-service/db/001_submissions.sql`. Check: three empty tables.
2. **Service code.** `git worktree add --detach` at `b2027918`; then `npm ci` and `npm run build` for `libs/pathway-language` and `apps/ppl-service`, as its README says. Check: `dist/library-build.txt` holds one hash.
3. **Service process.** Start `dist/index.js` in pm2 as `ppl-service` with `PPL_DATABASE_URL`, `PORT=4018` and `NODE_ENV=production`, from an otherwise empty environment (`env -i` with `HOME` and `PATH`), so no other secret is copied into it. Check: `http://127.0.0.1:4018/health` answers `{"status":"pass"}`.
4. **Dashboard.**
   1. Copy `.next` to `.next.before-care-plans` (21 MB).
   2. `git pull --ff-only` on `master`, then `npm install`. Not `npm ci`, which empties `node_modules` under the running site.
   3. Write `.env.production.local` with `PPL_SERVICE_URL=http://127.0.0.1:4018`. Git ignores this file. Next reads it for the build and for the start, so the environment in pm2 stays as it is.
   4. `npm run build`, then `pm2 restart admin-dashboard`.
   5. Check: the start page and `/graphql` of goprism.net answer as before; `/care-plans` opens; the made-up knee plan can be submitted and read beside its source.
5. **Reboot.** Copy `~/.pm2/dump.pm2` (last saved 14 June 2026) to `dump.pm2.before-care-plans`, then `pm2 save`. This also saves the three other processes as they run now.

## Undo

| To undo | Do this | Takes |
|---|---|---|
| Hide the pages, fast | Remove `.env.production.local`, put `.next.before-care-plans` back as `.next`, `pm2 restart admin-dashboard` | Seconds |
| Hide the pages for good | Remove `.env.production.local`, `npm run build`, `pm2 restart admin-dashboard`. The code may stay on `master`: without the address it answers "not found" and is not in the menu | About a minute |
| Stop the service | `pm2 delete ppl-service`, then `pm2 save` | Seconds |
| Remove what was submitted | `ppl_db` is kept unless Wyeth asks for its removal. That step cannot be undone | |

If the check in step 4 fails, do the first row at once and then report.

## What was tried

On 2027-01-01, on test ports with a test database, not on the live site: both builds; the service started from `dist/`; a dashboard that got the address only from `.env.production.local` served the pages and reached the service; 13 browser tests, 51 service tests and 4,741 language tests passed. **Not tried:** the pm2 steps, making the login, and the undo.
