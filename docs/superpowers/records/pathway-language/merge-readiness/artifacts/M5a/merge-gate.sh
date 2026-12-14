#!/usr/bin/env bash
# M5a merge gate for PR #64 (Prism-Clinical/prism-graphql). Read-only: it fetches, but never merges, pushes or changes refs.
#
#   merge-gate.sh pre  REPO B H V      before merging: fresh refs, ancestry, drift since V, merge tree T
#   merge-gate.sh post REPO B H T M    after merging: M's parents are exactly B H, M's tree is T, history reachable
#   merge-gate.sh ci   H CHECK_RUNS.json GENERAL_JOBS.json MAIN_GENERAL_JOBS.json
#
# REPO is a clone whose `origin` is Prism-Clinical/prism-graphql. B, H, V, T and M are full 40-hex SHAs.
#   B = freshly fetched main; H = authorized PR head; V = last engineering-verified head (9eb14ef...);
#   T = expected merge tree printed by `pre`; M = merge commit reported by GitHub.
# Exit status: 0 continue; 2 pause (reassess the named evidence before continuing); 1 stop. Any error is a stop.
# STOP messages are tagged: [unavailable] = could not verify (fetch or command failure, missing object): NOT evidence
# of an incorrect merge; [incorrect merge] = positive evidence (post only); untagged = a pre-merge precondition failed.
set -Eeuo pipefail   # -E: the ERR trap also applies inside functions and command substitutions
trap 'echo "STOP [unavailable]: command failed at line $LINENO; verification incomplete, not evidence of an incorrect merge"; exit 1' ERR

BASELINE_MAIN=16a2ffdc943d7c0566b4970ddba02b74435d77ba   # main at M1..M5a
BRANCH=docs/pathway-language-direction
MR=docs/superpowers/records/pathway-language/merge-readiness/
HISTORY=(469463066a89de3f2df634ecdbdd11c1004a1e36 07c8deedaeda3e6b5d6e81f281527947eeb02c51
         a7c484a4909ad9cefd2c50dcf5e4cb6f0703af68 0473d49111879068f2d37726ffd7d4cf9acb223d
         6a096986afd6a479967a3132342d15ea84ed9817 80a3d91321db0699d8dca98634873e915116a636
         9eb14efca9c1bf6a20a581497c8fc67d2c591b16)
PPL_PATHS='^(libs/pathway-language/|docs/superpowers/records/pathway-language/|docs/superpowers/specs/[^/]*pathway-language[^/]*$|\.github/workflows/ppl-ci\.yml$|\.github/scripts/ppl-[^/]*$|\.gitattributes$)'

stop()  { echo "STOP: $*"; exit 1; }
unavailable() { echo "STOP [unavailable]: $*; verification incomplete, not evidence of an incorrect merge"; exit 1; }
incorrect()   { echo "STOP [incorrect merge]: $*"; exit 1; }
sha()   { [[ $2 =~ ^[0-9a-f]{40}$ ]] || stop "$1 must be a full 40-hex SHA: '$2'"; }
commit(){ git -C "$REPO" cat-file -e "$2^{commit}" 2>/dev/null || unavailable "$1 $2 is not a commit in $REPO after fetching"; }
# Ancestry: git exits 0 (is ancestor) or 1 (is not); anything else means git could not answer.
anc()   { local r=0; git -C "$REPO" merge-base --is-ancestor "$1" "$2" || r=$?
          case $r in 0|1) return "$r";; *) unavailable "git merge-base --is-ancestor $1 $2 failed (exit $r)";; esac; }
raise() { if [ "$1" = 1 ]; then rc=1; elif [ "$rc" != 1 ]; then rc=2; fi; }   # never downgrade a stop

# Pre-merge needs main and the source branch; post-merge needs main only (the source branch may be deleted after merging).
identity() {
  local url; url=$(git -C "$REPO" remote get-url origin) || unavailable "no origin remote in $REPO"
  [[ $url =~ [:/]Prism-Clinical/prism-graphql(\.git)?$ ]] || stop "origin is '$url', not Prism-Clinical/prism-graphql"
  git -C "$REPO" fetch --quiet origin "+refs/heads/main:refs/remotes/origin/main" \
    || unavailable "could not fetch main from $url (network, permission or missing ref); re-run when the fetch succeeds"
  if [ "$1" = pre ]; then
    git -C "$REPO" fetch --quiet origin "+refs/heads/$BRANCH:refs/remotes/origin/$BRANCH" \
      || unavailable "could not fetch the source branch $BRANCH before merging (deleted, renamed or unreachable); the authorized head cannot be confirmed"
  fi
  echo "repository: $url (fetched: main$([ "$1" = pre ] && echo " and $BRANCH"))"
}

pre() {
  REPO=$1 B=$2 H=$3 V=$4; sha B "$B"; sha H "$H"; sha V "$V"; identity pre
  local om oh
  om=$(git -C "$REPO" rev-parse origin/main) || unavailable "git rev-parse origin/main failed"
  oh=$(git -C "$REPO" rev-parse "origin/$BRANCH") || unavailable "git rev-parse origin/$BRANCH failed"
  [ "$om" = "$B" ] || stop "origin/main is $om, not B=$B: main moved since B was recorded; re-record B and reassess"
  [ "$oh" = "$H" ] || stop "origin/$BRANCH is $oh, not the authorized H=$H: the head moved; a new head needs review and authorization"
  commit B "$B"; commit H "$H"; commit V "$V"
  anc "$V" "$H" || stop "V=$V (verified head) is not an ancestor of H"
  anc "$BASELINE_MAIN" "$B" || stop "B does not descend from $BASELINE_MAIN: main history changed"
  for c in "${HISTORY[@]}"; do anc "$c" "$H" || stop "historical commit $c is not an ancestor of H"; done
  local rc=0
  if [ "$B" != "$BASELINE_MAIN" ]; then
    local cnt paths
    cnt=$(git -C "$REPO" rev-list --count "$BASELINE_MAIN..$B") || unavailable "git rev-list --count $BASELINE_MAIN..B failed"
    paths=$(git -C "$REPO" diff --name-only "$BASELINE_MAIN" "$B") || unavailable "git diff --name-only $BASELINE_MAIN B failed"
    echo "PAUSE-ITEM main advanced: $cnt commit(s) since $BASELINE_MAIN; paths changed on main:"
    sed 's/^/  main: /' <<< "$paths"; raise 2
  fi
  # Drift between the verified head V and H, classified per path (never by directory alone).
  local st p drift
  drift=$(git -C "$REPO" diff --no-renames --name-status "$V" "$H") || unavailable "git diff V H failed"
  [ -z "$drift" ] || while IFS=$'\t' read -r st p; do
    if [[ $p == "$MR"* && $p == *.md ]]; then echo "drift DOC    $st $p"
    elif [[ $p == "$MR"* ]]; then echo "PAUSE-ITEM drift SCRIPT $st $p (executable or data under merge-readiness: verify before merging)"; raise 2
    else echo "STOP-ITEM drift OTHER $st $p (outside merge-readiness records)"; raise 1; fi
  done <<< "$drift"
  T=$(git -C "$REPO" merge-tree --write-tree "$B" "$H") || stop "git merge-tree --write-tree B H failed (conflicts or error): $T"
  [[ $T =~ ^[0-9a-f]{40}$ ]] || stop "unexpected merge-tree output: $T"
  # Expected change inventory relative to B: only additions, only PPL paths.
  local n=0 inv
  inv=$(git -C "$REPO" diff --no-renames --name-status "$B" "$T") || unavailable "git diff --name-status B T failed"
  [ -n "$inv" ] || stop "B..T is empty: nothing to merge"
  while IFS=$'\t' read -r st p; do
    n=$((n+1))
    [[ $p =~ $PPL_PATHS ]] || { echo "STOP-ITEM merge changes non-PPL path: $st $p"; raise 1; continue; }
    [ "$st" = A ] || { echo "PAUSE-ITEM merge modifies an existing file on main: $st $p"; raise 2; }
  done <<< "$inv"
  local stat; stat=$(git -C "$REPO" diff --shortstat "$B" "$T") || unavailable "git diff --shortstat B T failed"
  echo "inventory B..T: $n paths; $stat"
  echo "B=$B"; echo "H=$H"; echo "T=$T"
  case $rc in 0) echo "RESULT pre: CONTINUE";; 2) echo "RESULT pre: PAUSE"; exit 2;; *) echo "RESULT pre: STOP"; exit 1;; esac
}

post() {
  REPO=$1 B=$2 H=$3 T=$4 M=$5; sha B "$B"; sha H "$H"; sha T "$T"; sha M "$M"; identity post; commit M "$M"
  anc "$M" origin/main || unavailable "M=$M is not reachable from the fetched origin/main (wrong M, or main not yet updated); this does not show the merge on main is incorrect"
  local later; later=$(git -C "$REPO" rev-list --count "$M..origin/main") || unavailable "git rev-list --count M..origin/main failed"
  echo "later commits on main after M (informational, not checked against T): $later"
  local parents; parents=$(git -C "$REPO" rev-list --parents -n 1 "$M") || unavailable "git rev-list --parents M failed"
  [ "$parents" = "$M $B $H" ] || incorrect "M's parents are '${parents#"$M"}', expected exactly B H (a two-parent merge commit, B first)"
  local mt; mt=$(git -C "$REPO" rev-parse "$M^{tree}") || unavailable "git rev-parse M^{tree} failed"
  [ "$mt" = "$T" ] || incorrect "M's tree is $mt, expected T=$T"
  for c in "${HISTORY[@]}" "$H"; do anc "$c" "$M" || incorrect "historical commit $c is not reachable from M"; done
  local n stat
  n=$(git -C "$REPO" diff --name-only "$B" "$M" | wc -l) || unavailable "git diff --name-only B M failed"   # pipefail: git's status counts
  stat=$(git -C "$REPO" diff --shortstat "$B" "$M") || unavailable "git diff --shortstat B M failed"
  echo "inventory B..M: $n paths; $stat"
  echo "RESULT post: CONTINUE (M=$M parents B H, tree T, history reachable)"
}

ci() {
  H=$1; sha H "$H"
  local rc=0
  python3 - "$H" "$2" "$3" "$4" <<'PY' || rc=$?
import json, sys
H, runs_f, gen_f, ref_f = sys.argv[1:]
PPL = ['PPL gate', 'PPL package (Node 22)', 'PPL package (Node 24)',
       'PPL conformance, programs and whitespace', 'PPL production dependency audit']
GENERAL = ['build', 'lint', 'test', 'security', 'ci-complete']
runs = json.load(open(runs_f))['check_runs']
latest = {}
for r in sorted(runs, key=lambda r: r['id']):
    latest[r['name']] = r
stop, pause = [], []
for r in latest.values():
    if r['head_sha'] != H: stop.append(f"check '{r['name']}' is for {r['head_sha']}, not H")
for n in PPL:
    r = latest.get(n)
    if r is None: stop.append(f"missing required PPL check '{n}'")
    elif (r['status'], r['conclusion']) != ('completed', 'success'): stop.append(f"PPL check '{n}' is {r['status']}/{r['conclusion']}")
    else: print(f"ok   {n}: success")
def failing(jobs):
    return {j['name']: (j['status'], j['conclusion'], sorted(s['name'] for s in j['steps'] if s['conclusion'] == 'failure'))
            for j in jobs['jobs']}
gen, ref = failing(json.load(open(gen_f))), failing(json.load(open(ref_f)))
for n in GENERAL:
    r = latest.get(n)
    if r is None: stop.append(f"missing general CI check '{n}'"); continue
    if r['status'] != 'completed': stop.append(f"general CI '{n}' is {r['status']}"); continue
    if n not in gen: stop.append(f"general CI job '{n}' missing from the jobs listing"); continue
    if gen[n][:2] != ('completed', r['conclusion']): stop.append(f"general CI '{n}' jobs listing {gen[n][:2]} disagrees with check run {r['conclusion']}"); continue
    if r['conclusion'] == 'success': print(f"ok   {n}: success"); continue
    if n in ref and ref[n] == gen[n]:
        pause.append(f"general CI '{n}' {r['conclusion']} at step(s) {gen[n][2]}, same job/step as the main reference run; root cause unverified without log comparison")
    else:
        stop.append(f"general CI '{n}' {r['conclusion']} at {gen[n][2]}; main reference {ref.get(n)}: new or changed failure")
for n, r in latest.items():
    if n not in PPL and n not in GENERAL and (r['status'], r['conclusion']) != ('completed', 'success'):
        stop.append(f"other check '{n}' is {r['status']}/{r['conclusion']}")
for m in stop: print('STOP-ITEM', m)
for m in pause: print('PAUSE-ITEM', m)
print('RESULT ci:', 'STOP' if stop else 'PAUSE' if pause else 'CONTINUE')
sys.exit(1 if stop else 2 if pause else 0)
PY
  case $rc in 0|2) exit "$rc";; *) echo "RESULT ci: STOP"; exit 1;; esac
}

cmd=${1:-}; shift || true
case $cmd in
  pre)  [ $# = 4 ] || stop "usage: pre REPO B H V"; pre "$@";;
  post) [ $# = 5 ] || stop "usage: post REPO B H T M"; post "$@";;
  ci)   [ $# = 4 ] || stop "usage: ci H CHECK_RUNS.json GENERAL_JOBS.json MAIN_GENERAL_JOBS.json"; ci "$@";;
  *)    stop "usage: merge-gate.sh pre|post|ci ...";;
esac
