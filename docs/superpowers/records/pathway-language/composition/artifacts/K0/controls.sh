#!/usr/bin/env bash
# Composition K0 — regression controls for baseline.sh (K0 review F1, F2 and the Node-directory check).
#
#   bash controls.sh <node-bin-dir> [<baseline-under-test>] [node|f1|f2|f2-after ...]
#
# Default script: baseline.sh next to this file. Default groups: node f1 f2 f2-after.
# Every control runs the script under test in a disposable shared clone of this repository (cwd = clone),
# inside a scratch directory outside the repository, which is removed afterwards. Each control asserts the
# exit code, the RESULT reason, lines that must NOT appear (a run is stopped as soon as one does), that the
# clone's `git status` and any sentinel are unchanged, and that no linked worktree is left registered.
# Exit 0 iff every control behaved as intended.
set -uo pipefail
NODE=${1:?usage: controls.sh <node-bin-dir> [<baseline-under-test>] [groups...]}
HERE=$(cd "$(dirname "$0")" && pwd)
SCRIPT=${2:-$HERE/baseline.sh}; shift; [ $# -gt 0 ] && shift
GROUPS_=${*:-node f1 f2 f2-after}
REPO=$(git -C "$HERE" rev-parse --show-toplevel) || exit 2
T=$(mktemp -d); C=$T/clone; X=$T/ext
case "$T/" in "$REPO"/*) echo "scratch dir inside the repository"; exit 2;; esac
git clone -q --shared "$REPO" "$C" || exit 2
mkdir -p "$X" "$T/shim" "$T/state"
REAL_GIT=$(command -v git); REAL_CP=$(command -v cp)
cleanup(){ for w in $(git -C "$C" worktree list --porcelain | awk '/^worktree /{print $2}' | tail -n +2); do git -C "$C" worktree remove --force "$w" >/dev/null 2>&1; done; rm -r -f -- "$T"; }
trap cleanup EXIT

# Fault shims (F2). git: fail chosen 4-argument calls with exit 17 and no stdout; cp: fail the R7 evidence copy.
cat >"$T/shim/git" <<EOF
#!/usr/bin/env bash
S=$T/state
if [ "\$#" -eq 4 ] && [ "\$1" = -C ] && [ "\$3" = status ] && [ "\$4" = --porcelain ]; then
  case "\$2" in */wt) w=hist;; *) n=\$(( \$(cat "\$S/cand" 2>/dev/null || echo 0) + 1 )); echo \$n >"\$S/cand"; w=cand\$n;; esac
  case " \${K0_SHIM_FAIL:-} " in *" status:\$w "*) exit 17;; esac
fi
if [ "\$#" -eq 4 ] && [ "\$1" = -C ] && [ "\$3" = diff ] && [ "\$4" = --name-only ]; then
  case " \${K0_SHIM_FAIL:-} " in *" diff "*) exit 17;; esac
fi
if [ "\${1:-}" = -C ] && [ "\${3:-}" = checkout ] && [ "\${4:-}" = -- ]; then
  case " \${K0_SHIM_FAIL:-} " in *" checkout "*) exit 17;; esac
fi
exec "$REAL_GIT" "\$@"
EOF
cat >"$T/shim/cp" <<EOF
#!/usr/bin/env bash
case " \${K0_SHIM_FAIL:-} " in *" cp "*) case "\${@: -1}" in */r7-baseline.json) exit 17;; esac;; esac
exec "$REAL_CP" "\$@"
EOF
chmod +x "$T/shim/git" "$T/shim/cp"

ok=0; bad=0; n=0
# run <name> <want-exit> <want-text> <forbid-regex or -> <out-dir> [VAR=value ...]
run(){
  local name=$1 want=$2 text=$3 forbid=$4 out=$5; shift 5
  n=$((n+1)); local log=$T/run$n.log st0 st1 rc killed=""
  rm -f "$T/state/cand"
  for s in "${SENTINELS[@]:-}"; do [ -z "$s" ] || echo "SENTINEL $s" >"$s"; done   # re-seed: each control is judged on its own
  st0=$(git -C "$C" status --porcelain)
  setsid env -C "$C" "$@" bash "$SCRIPT" "${NODEDIR:-$NODE}" "$out" >"$log" 2>&1 &
  local pid=$!
  while kill -0 $pid 2>/dev/null; do
    if [ "$forbid" != - ] && grep -qE "$forbid" "$log"; then killed=yes; kill -TERM -- -$pid 2>/dev/null; sleep 2; kill -KILL -- -$pid 2>/dev/null; break; fi
    sleep 1
  done
  wait $pid; rc=$?
  st1=$(git -C "$C" status --porcelain)
  local wts; wts=$(git -C "$C" worktree list | wc -l)
  local why=""
  [ -z "$killed" ] || why="$why forbidden output appeared ($forbid);"
  [ "$rc" = "$want" ] || why="$why exit $rc, wanted $want;"
  grep -qF -- "$text" "$log" || why="$why missing '$text';"
  [ "$st0" = "$st1" ] || why="$why clone git status changed;"
  [ "$wts" -eq 1 ] || { why="$why $((wts-1)) worktree(s) left registered;"; git -C "$C" worktree prune; }
  for s in "${SENTINELS[@]:-}"; do [ -z "$s" ] || [ "$(cat "$s" 2>/dev/null)" = "SENTINEL $s" ] || why="$why sentinel $s changed;"; done
  if [ -z "$why" ]; then ok=$((ok+1)); echo "OK   $name: exit $rc; $(grep -m1 '^RESULT' "$log")"
  else bad=$((bad+1)); echo "FAIL $name:$why $(grep -m1 '^RESULT' "$log")"; fi
}
sentinel(){ mkdir -p "$(dirname "$1")"; echo "SENTINEL $1" >"$1"; SENTINELS+=("$1"); }
SENTINELS=()
REFUSE="RESULT: fail reason=harness"

for g in $GROUPS_; do case $g in
node)
  NODEDIR=/nonexistent/k0/bin run "node: nonexistent directory" 3 "$REFUSE (node-bin-dir does not exist" - "$X/n1" BASELINE_CONTROL=validate-only
  mkdir -p "$X/emptybin"
  NODEDIR=$X/emptybin run "node: directory without node" 3 "$REFUSE (node-bin-dir has no executable node" - "$X/n2" BASELINE_CONTROL=validate-only
  mkdir -p "$X/noexec"; : >"$X/noexec/node"
  NODEDIR=$X/noexec run "node: non-executable node file" 3 "$REFUSE (node-bin-dir has no executable node" - "$X/n3" BASELINE_CONTROL=validate-only
  for d in n1 n2 n3; do [ ! -e "$X/$d" ] || { echo "FAIL node: refused run created $X/$d"; bad=$((bad+1)); }; done
  run "node: valid directory (positive)" 0 "node $("$NODE/node" --version)" - "$X/n4" BASELINE_CONTROL=validate-only
  ;;
f1)
  ln -s "$C" "$X/alias"
  sentinel "$C/probe/summary.txt"
  run "f1: physical path inside the checkout" 3 "$REFUSE (out-dir" - "$C/probe" BASELINE_CONTROL=validate-only
  run "f1: symlink alias to the checkout (review counterexample)" 3 "$REFUSE (out-dir" - "$X/alias/probe" BASELINE_CONTROL=validate-only
  run "f1: alias, without validate-only (worktree step reachable)" 3 "$REFUSE (out-dir" "historical worktree at" "$X/alias/probe"
  run "f1: new directory below the aliased parent" 3 "$REFUSE (out-dir" - "$X/alias/newdir/sub" BASELINE_CONTROL=validate-only
  [ ! -e "$C/newdir" ] || { echo "FAIL f1: refused run created $C/newdir"; bad=$((bad+1)); }
  run "f1: dot-dot path into the checkout" 3 "$REFUSE (out-dir" - "$X/../clone/probe" BASELINE_CONTROL=validate-only
  run "f1: repository root" 3 "$REFUSE (out-dir" - "$C" BASELINE_CONTROL=validate-only
  ln -s "$C/probe" "$X/outlink"
  run "f1: pre-existing output link into the checkout" 3 "$REFUSE (out-dir" - "$X/outlink" BASELINE_CONTROL=validate-only
  mkdir -p "$X/elsewhere"; ln -s "$X/elsewhere" "$X/outlink2"
  run "f1: pre-existing output link outside the checkout" 3 "$REFUSE (out-dir is a symbolic link" - "$X/outlink2" BASELINE_CONTROL=validate-only
  sentinel "$X/full/summary.txt"
  run "f1: non-empty outside directory" 3 "$REFUSE (out-dir is not empty" - "$X/full" BASELINE_CONTROL=validate-only
  run "f1: new outside directory (positive)" 0 "RESULT: validated" - "$X/fresh/out" BASELINE_CONTROL=validate-only
  grep -q "RESULT: validated" "$X/fresh/out/summary.txt" || { echo "FAIL f1: positive control wrote no summary"; bad=$((bad+1)); }
  mkdir -p "$X/empty"
  run "f1: existing empty outside directory (positive)" 0 "RESULT: validated" - "$X/empty" BASELINE_CONTROL=validate-only
  ;;
f2)
  NOCLEAN='historical worktree clean before removal|^(PASS|FAIL) (typecheck|tests|inventory|validate)'
  run "f2: candidate status (before) fails" 3 "$REFUSE (git status failed for the repository (before) (exit 17))" "historical worktree at" "$X/s0" PATH="$T/shim:$PATH" K0_SHIM_FAIL=status:cand1
  run "f2: historical status fails, unrestored (review counterexample)" 3 "$REFUSE (git status failed for the historical worktree (exit 17))" "$NOCLEAN" "$X/s1" PATH="$T/shim:$PATH" K0_SHIM_FAIL=status:hist BASELINE_CONTROL=unrestored
  run "f2: historical status fails, restored" 3 "$REFUSE (git status failed for the historical worktree (exit 17))" "$NOCLEAN" "$X/s2" PATH="$T/shim:$PATH" K0_SHIM_FAIL=status:hist
  run "f2: successful status read showing changes (unrestored)" 3 "$REFUSE (historical output not restored: 2 path(s))" "$NOCLEAN" "$X/s3" BASELINE_CONTROL=unrestored
  run "f2: restoration checkout fails" 3 "$REFUSE (restoration of the R7 outputs failed (exit 17))" "$NOCLEAN" "$X/s4" PATH="$T/shim:$PATH" K0_SHIM_FAIL=checkout
  run "f2: evidence copy fails" 3 "$REFUSE (copy of the R7 baseline evidence failed (exit 17))" "$NOCLEAN" "$X/s5" PATH="$T/shim:$PATH" K0_SHIM_FAIL=cp
  run "f2: historical diff fails" 3 "$REFUSE (git diff failed for the historical worktree (exit 17))" "$NOCLEAN" "$X/s6" PATH="$T/shim:$PATH" K0_SHIM_FAIL=diff
  ;;
f2-after)
  run "f2: candidate status (after) fails" 3 "$REFUSE (git status failed for the repository (after) (exit 17))" "repository git status unchanged by the run" "$X/s7" PATH="$T/shim:$PATH" K0_SHIM_FAIL=status:cand2
  ;;
*) echo "unknown group $g"; exit 2;;
esac; done
echo "controls ($GROUPS_) against $(basename "$SCRIPT"): $ok/$((ok+bad)) behaved as intended"
[ $bad -eq 0 ]
