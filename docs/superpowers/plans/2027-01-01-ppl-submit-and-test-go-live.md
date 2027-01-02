# Putting the care plan pages on goprism.net

**Status: live since 2027-01-01, 23:49 UTC.** Wyeth said yes in the thread at 23:47 UTC, and chose to go live before conditions 2 and 3 below. Every step passed the first time. Checked from a browser through goprism.net: the start page, a pathway, the simulator, and the made-up knee plan, which was submitted and read beside its source and stays in the list. Port 4018 does not answer from the public address. The pm2 list is saved.

**Still open:** merge `feat/care-plan-submit` into `master` before the next ordinary update of the dashboard; conditions 2 and 3. Design: [SUBMIT](../specs/2027-01-01-ppl-submit-and-test-design.md).

What goes live: `feat/ppl-service` at `e00704eb` (prism-graphql) and `feat/care-plan-submit` at `aa637ad` (prism-admin-dashboard). The steps are one script, [go-live.sh](2027-01-01-ppl-submit-and-test/go-live.sh), with its [settings](2027-01-01-ppl-submit-and-test/go-live.settings). Each step checks itself and stops at the first failure.

## Before

1. The second review of both commits has passed. (It has, on 2027-01-01.)
2. **The address limit at Cloudflare is on**, so that only the addresses on Wyeth's list reach goprism.net. It is [a plan of its own](https://claude.ai/artifact/SmLHZ7Va5GjwopxVCDacUU) and comes first. Check from an address that is not on the list.
3. **The server refuses requests that did not come through our own Cloudflare account** (the same plan, "Closing the way around the rule"). Without this, a stranger who knows the server's address can go around the limit with a Cloudflare account of their own.
4. Wyeth has said yes to this page.
5. No other build or browser test runs on the server (15 GB of memory, no swap).

`feat/care-plan-submit` should be merged into `master` before the next ordinary update of the dashboard. Otherwise that update would take the pages away again.

## The steps

| Step | What it does | What a visitor notices |
|---|---|---|
| `code` | A folder `/home/claude/live`, outside `features/`, with the service at its commit, its packages and its build | Nothing |
| `database` | Database `ppl_db` and login `ppl` in the PostgreSQL that already runs. The password is made here and kept in `/home/claude/live/ppl-service.env`, which only the user `claude` can read. It is on no command line and not in pm2 | Nothing |
| `service` | A fourth pm2 process, `ppl-service`, on `127.0.0.1:4018`. If the database does not answer, pm2 tries again after 0.1 seconds, then ever more slowly up to every 15 seconds, and never gives up | Nothing |
| `build` | Builds the dashboard in `/home/claude/live`, and opens it there on a private port. The check also asks for the list of submissions, so it fails when the pages cannot reach the service or its database. A build that fails ends here | Nothing |
| `swap` | Puts the new build in the place of the old one, adds `.env.production.local` with one line, restarts `admin-dashboard`, and makes the same check | The site was away for about half a second in the trial |
| *by hand* | On goprism.net: the start page and the pathways open as before; the made-up knee plan can be submitted and read beside its source | |
| `save` | Keeps a copy of the saved pm2 list (last saved 14 June 2026), and saves the present one, so that the service starts after a reboot. This also saves the three other processes as they run now | Nothing |

Run as `go-live.sh go-live.settings code`, and so on.

**Not touched:** `pathway-service`, `gateway`, `prism_db`, Redis, nginx, the firewall, and the source and packages of both main checkouts.

## Undo

| To undo | Step | Takes |
|---|---|---|
| The pages | `undo-swap`: moves the new build out of the way, puts the old one back, removes `.env.production.local`, restarts `admin-dashboard` | Seconds |
| The service | `undo-service`, then `save` | Seconds |
| What was submitted | Kept, unless Wyeth asks for its removal. That cannot be undone | |

If a check of `swap` fails, run `undo-swap` at once and then report.

## If a step stops half way

Each step refuses to run over what an earlier try left behind. Clear that first:

| Step | What is left | What to do before running it again |
|---|---|---|
| `code` | The folder `/home/claude/live/prism-graphql` | `git -C /home/claude/workspace/prism-graphql worktree remove --force /home/claude/live/prism-graphql` |
| `database` | `/home/claude/live/ppl-service.env`, and perhaps the login and the database | Look at what it made, and report |
| `service` | A process `ppl-service` | `undo-service` |
| `build` | The folder `/home/claude/live/prism-admin-dashboard` | `git -C /home/claude/workspace/prism-admin-dashboard worktree remove --force /home/claude/live/prism-admin-dashboard` |
| `swap`, while it copied | `.next.new` in the main checkout. The site still runs the old build | `mv /home/claude/workspace/prism-admin-dashboard/.next.new /home/claude/live/dashboard-build-stopped-$(date +%s)` |
| `swap`, later | `/home/claude/live/dashboard-build-before` | `undo-swap`. If `.next.new` is there as well, move it away as above |

## Limits

- **Memory.** About 80 MB when idle. The service itself may hold 384 MB and each of its two checks 256 MB. pm2 restarts it above 1200 MB.
- **Disk.** The service takes no new submission when its texts and file names pass 1 GiB, or at 10,000 submissions. PostgreSQL's own overhead comes on top of that.
- **One request.** 64 files, 20,000 lines, 2 MB, one check, 10 seconds. An answer of a check is at most 2 MB.
- **What anyone on the address list can do:** read every submitted plan, and submit under any name. The pages ask for made-up patients only, but nothing can stop a person from pasting something else. The README of `ppl-service` says how to remove a text.

## What was tried

On 2027-01-01 the script ran on a test copy: its own PostgreSQL, its own pm2, a copy of the present dashboard, and private ports.

- Every step, `undo-swap`, `swap` again, `undo-service`, and a stop and start of pm2 from its saved list, as after a reboot.
- Tried again after the script changed: with the database away, pm2 was still trying after 48 seconds and the service was back 10 seconds after the database. With the service away, `swap` failed its check and `undo-swap` brought the old build back. With a `.next.new` left behind, `swap` refused and the live build stayed as it was. A swap stopped between its two moves was put right by `undo-swap`.
- During the swap and the undo the test site missed 4 and 6 requests of about 50, sent every tenth of a second.
- The new build still works when the folder it was built in is gone.
- The password is not in pm2's data.
- 20 people opening a 1.8 MB document at once: all were served in 4.1 seconds, and the slowest start page meanwhile took 0.3 seconds.

**Not tried:** a real reboot.

**Found:** the dashboard's build fetches its fonts from Google, and one build failed because of that. Building apart from the site means that such a failure changes nothing.

## After the later updates

Checked on 2027-01-02 for the faults that a rehearsal found in `update.sh`. `go-live.sh` does not have them: it starts the service where none was, its checks on a private port stop it, and its `undo-service` changes no database. Its two undo steps are now only for taking the care plan pages off the site altogether. To go back one version, use the undo steps of the newest update.
