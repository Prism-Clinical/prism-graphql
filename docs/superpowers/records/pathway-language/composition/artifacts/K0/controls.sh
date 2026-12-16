#!/usr/bin/env bash
# Composition K0 — regression controls for baseline.sh (K0 review F1, F2, the Node-directory check, and
# re-review F1a, F1b and the optional git diff --stat check).
#
#   bash controls.sh <node-bin-dir> [<baseline-under-test>] [node|f1|f1a|f1b|f2|f2-after|hardening ...]
#
# Requires bash, git, python3, env -C and setsid (util-linux; on macOS e.g. Homebrew util-linux on PATH).
# Default script: baseline.sh next to this file. Default groups: node f1 f1a f1b f2 f2-after hardening.
# Every control runs the script under test in a disposable shared clone of this repository (cwd = clone),
# inside a scratch directory outside the repository, which is removed afterwards. Each control asserts the
# exit code, the RESULT reason, lines that must NOT appear (a run is stopped as soon as one does), that the
# clone's `git status` and any sentinel (byte for byte) are unchanged, and that no linked worktree is left
# registered. Controls marked EARLY=1 must also stop with a single RESULT line (nothing began) and leave the
# scratch tree's file names unchanged. f1a uses a real case alias when the scratch filesystem is
# case-insensitive; otherwise it emulates one with the python3 shim (K0_ALIAS) and says so.
# Exit 0 iff every control behaved as intended (SKIP lines are reported and are not counted).
set -uo pipefail
command -v setsid >/dev/null || { echo "controls.sh needs setsid (util-linux) on PATH; on macOS install util-linux, e.g. with Homebrew, and add its bin directory to PATH"; exit 2; }
NODE=${1:?usage: controls.sh <node-bin-dir> [<baseline-under-test>] [groups...]}
HERE=$(cd "$(dirname "$0")" && pwd)
SCRIPT=${2:-$HERE/baseline.sh}; shift; [ $# -gt 0 ] && shift
GROUPS_=${*:-node f1 f1a f1b f2 f2-after hardening}
REPO=$(git -C "$HERE" rev-parse --show-toplevel) || exit 2
T=$(mktemp -d); C=$T/clone; X=$T/ext
case "$T/" in "$REPO"/*) echo "scratch dir inside the repository"; exit 2;; esac
git clone -q --shared "$REPO" "$C" || exit 2
mkdir -p "$X" "$T/shim" "$T/state"
REAL_GIT=$(command -v git); REAL_CP=$(command -v cp); REAL_LS=$(command -v ls); REAL_PY=$(command -v python3)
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
if [ "\$#" -eq 4 ] && [ "\$1" = -C ] && [ "\$3" = diff ] && [ "\$4" = --stat ]; then
  case " \${K0_SHIM_FAIL:-} " in *" diffstat "*) exit 17;; esac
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
# F1b: ls:NAME fails the listing of a path whose last component is NAME, exit 2 and no output, whatever the
# caller's privileges.
{ echo '#!/usr/bin/env bash'; echo "REAL=$REAL_LS"; cat <<'EOF'
for a; do case " ${K0_SHIM_FAIL:-} " in *" ls:${a##*/} "*) exit 2;; esac; done
exec "$REAL" "$@"
EOF
} >"$T/shim/ls"
# F1a: for `python3 -I -c CODE ...` (baseline.sh's only Python form). K0_ALIAS="SPELLING=DIRECTORY" makes
# SPELLING name DIRECTORY for os.stat/os.lstat, as on a case-insensitive filesystem; stat:NAME makes
# os.stat/os.lstat of a path whose last component is NAME raise EIO.
{ echo '#!/usr/bin/env bash'; echo "REAL=$REAL_PY"; cat <<'EOF'
if [ "${1:-}" = -I ] && [ "${2:-}" = -c ] && [ -n "${K0_ALIAS:-}${K0_SHIM_FAIL:-}" ]; then
  code=$3; shift 3
  exec "$REAL" -I -c '
import os, sys, errno
_fail = os.environ.get("K0_SHIM_FAIL", "").split()
_alias = os.environ.get("K0_ALIAS", "")
def _map(p):
    if _alias and isinstance(p, str):
        s, t = _alias.split("=", 1)
        if p == s or p.startswith(s + "/"):
            return t + p[len(s):]
    return p
def _wrap(fn):
    def g(p, *a, **k):
        if isinstance(p, str) and "stat:" + os.path.basename(p) in _fail:
            raise OSError(errno.EIO, "Input/output error (K0 fault shim)", p)
        return fn(_map(p), *a, **k)
    return g
os.stat, os.lstat = _wrap(os.stat), _wrap(os.lstat)
exec(compile(sys.argv.pop(1), "<baseline.sh>", "exec"))' "$code" "$@"
fi
exec "$REAL" "$@"
EOF
} >"$T/shim/python3"
chmod +x "$T/shim/git" "$T/shim/cp" "$T/shim/ls" "$T/shim/python3"

ok=0; bad=0; n=0; skip=0
# Scratch-tree file names (the clone's .git and node_modules excluded), to detect creation by refused runs.
snap(){ find "$T" \( -path "$C/.git" -o -name node_modules -o -path "$T/state" \) -prune -o ! -name 'run*.log' -print 2>/dev/null | LC_ALL=C sort; }
# run <name> <want-exit> <want-text> <forbid-regex or -> <out-dir> [VAR=value ...]
run(){
  local name=$1 want=$2 text=$3 forbid=$4 out=$5; shift 5
  n=$((n+1)); local log=$T/run$n.log st0 st1 rc killed=""
  rm -f "$T/state/cand"
  for s in "${SENTINELS[@]:-}"; do [ -z "$s" ] || echo "SENTINEL $s" >"$s"; done   # re-seed: each control is judged on its own
  st0=$(git -C "$C" status --porcelain)
  local sn0=""; [ -z "${EARLY:-}" ] || sn0=$(snap)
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
  for s in "${SENTINELS[@]:-}"; do [ -z "$s" ] || printf 'SENTINEL %s\n' "$s" | cmp -s - "$s" || why="$why sentinel $s changed;"; done
  if [ -n "${EARLY:-}" ]; then
    [ "$(wc -l <"$log")" -eq 1 ] && grep -q '^RESULT: fail reason=harness (' "$log" || why="$why output beyond one refusal line (a step began);"
    [ "$sn0" = "$(snap)" ] || why="$why files created or removed: $(diff <(echo "$sn0") <(snap) | grep '^[<>]' | head -3 | tr '\n' ' ');"
  fi
  if [ -z "$why" ]; then ok=$((ok+1)); echo "OK   $name: exit $rc; $(grep -m1 '^RESULT' "$log")"
  else bad=$((bad+1)); echo "FAIL $name:$why $(grep -m1 '^RESULT' "$log")"; fi
}
skipc(){ skip=$((skip+1)); echo "SKIP $1: $2"; }
sentinel(){ mkdir -p "$(dirname "$1")"; echo "SENTINEL $1" >"$1"; case " ${SENTINELS[*]:-} " in *" $1 "*) ;; *) SENTINELS+=("$1");; esac; }
SENTINELS=()
REFUSE="RESULT: fail reason=harness"

for g in $GROUPS_; do case $g in
node)
  EARLY=1 NODEDIR=/nonexistent/k0/bin run "node: nonexistent directory" 3 "$REFUSE (node-bin-dir does not exist" - "$X/n1" BASELINE_CONTROL=validate-only
  mkdir -p "$X/emptybin"
  EARLY=1 NODEDIR=$X/emptybin run "node: directory without node" 3 "$REFUSE (node-bin-dir has no executable node" - "$X/n2" BASELINE_CONTROL=validate-only
  mkdir -p "$X/noexec"; : >"$X/noexec/node"
  EARLY=1 NODEDIR=$X/noexec run "node: non-executable node file" 3 "$REFUSE (node-bin-dir has no executable node" - "$X/n3" BASELINE_CONTROL=validate-only
  for d in n1 n2 n3; do [ ! -e "$X/$d" ] || { echo "FAIL node: refused run created $X/$d"; bad=$((bad+1)); }; done
  run "node: valid directory (positive)" 0 "node $("$NODE/node" --version)" - "$X/n4" BASELINE_CONTROL=validate-only
  ;;
f1)
  ln -s "$C" "$X/alias"
  sentinel "$C/probe/summary.txt"
  EARLY=1 run "f1: physical path inside the checkout" 3 "$REFUSE (out-dir" - "$C/probe" BASELINE_CONTROL=validate-only
  EARLY=1 run "f1: symlink alias to the checkout (review counterexample)" 3 "$REFUSE (out-dir" - "$X/alias/probe" BASELINE_CONTROL=validate-only
  EARLY=1 run "f1: alias, without validate-only (worktree step reachable)" 3 "$REFUSE (out-dir" "historical worktree at" "$X/alias/probe"
  EARLY=1 run "f1: new directory below the aliased parent" 3 "$REFUSE (out-dir" - "$X/alias/newdir/sub" BASELINE_CONTROL=validate-only
  [ ! -e "$C/newdir" ] || { echo "FAIL f1: refused run created $C/newdir"; bad=$((bad+1)); }
  EARLY=1 run "f1: dot-dot path into the checkout" 3 "$REFUSE (out-dir" - "$X/../clone/probe" BASELINE_CONTROL=validate-only
  EARLY=1 run "f1: repository root" 3 "$REFUSE (out-dir" - "$C" BASELINE_CONTROL=validate-only
  ln -s "$C/probe" "$X/outlink"
  EARLY=1 run "f1: pre-existing output link into the checkout" 3 "$REFUSE (out-dir" - "$X/outlink" BASELINE_CONTROL=validate-only
  mkdir -p "$X/elsewhere"; ln -s "$X/elsewhere" "$X/outlink2"
  EARLY=1 run "f1: pre-existing output link outside the checkout" 3 "$REFUSE (out-dir is a symbolic link" - "$X/outlink2" BASELINE_CONTROL=validate-only
  sentinel "$X/full/summary.txt"
  EARLY=1 run "f1: non-empty outside directory" 3 "$REFUSE (out-dir is not empty" - "$X/full" BASELINE_CONTROL=validate-only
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
f1a)
  # Real case alias when the scratch filesystem is case-insensitive; otherwise emulated (python3 shim).
  AL=(); if [ -e "$T/CLONE" ]; then mode="real case-insensitive filesystem"; else mode="emulated: case-sensitive filesystem, python3 shim K0_ALIAS"; AL=(K0_ALIAS="$T/CLONE=$C"); fi
  echo "f1a case alias $T/CLONE -> $C: $mode"
  sentinel "$C/probe/summary.txt"
  SH=PATH="$T/shim:$PATH"; IN="$REFUSE (out-dir resolves inside the repository"; ID="$REFUSE (out-dir identity check failed"
  EARLY=1 run "f1a: case alias, new directory (review counterexample)" 3 "$IN" - "$T/CLONE/new1" BASELINE_CONTROL=validate-only "$SH" "${AL[@]}"
  EARLY=1 run "f1a: case alias, existing directory beneath" 3 "$IN" - "$T/CLONE/probe" BASELINE_CONTROL=validate-only "$SH" "${AL[@]}"
  EARLY=1 run "f1a: case alias, without validate-only" 3 "$IN" '^node v' "$T/CLONE/new2" "$SH" "${AL[@]}"
  ln -s "$T/CLONE" "$X/calias"
  EARLY=1 run "f1a: symbolic-link ancestor to the case alias" 3 "$IN" - "$X/calias/new3" BASELINE_CONTROL=validate-only "$SH" "${AL[@]}"
  mkdir -p "$X/k0-noident"
  EARLY=1 run "f1a: ancestor identity unavailable (injected EIO)" 3 "$ID" - "$X/k0-noident/out" BASELINE_CONTROL=validate-only "$SH" K0_SHIM_FAIL=stat:k0-noident
  EARLY=1 run "f1a: case alias identity unavailable (injected EIO)" 3 "$ID" - "$T/CLONE/new4" BASELINE_CONTROL=validate-only "$SH" "${AL[@]}" K0_SHIM_FAIL=stat:CLONE
  if [ "$(id -u)" = 0 ]; then skipc "f1a: ancestor identity unavailable (permission)" "running as root; covered by the injected-EIO controls"
  else mkdir -p "$X/locked/sub"; chmod 000 "$X/locked"
    EARLY=1 run "f1a: ancestor identity unavailable (permission)" 3 "$ID" - "$X/locked/sub/out" BASELINE_CONTROL=validate-only
    chmod 700 "$X/locked"; fi
  if [ ${#AL[@]} -eq 0 ]; then skipc "f1a: distinct similarly spelled directory (positive)" "case-insensitive filesystem: $T/Clone would be the clone"
  else mkdir -p "$T/Clone"
    run "f1a: distinct similarly spelled directory (positive)" 0 "RESULT: validated" - "$T/Clone/out" BASELINE_CONTROL=validate-only
    grep -q "RESULT: validated" "$T/Clone/out/summary.txt" || { echo "FAIL f1a: positive control wrote no summary"; bad=$((bad+1)); }; fi
  ;;
f1b)
  sentinel "$C/probe/summary.txt"; sentinel "$X/extsentinel"
  SH=PATH="$T/shim:$PATH"; LF="$REFUSE (out-dir listing failed"
  mkdir -p "$X/unread"; ln -s "$C/probe/summary.txt" "$X/unread/summary.txt"; chmod 300 "$X/unread"
  UT="$LF (ls exit 2): ls: cannot open directory"; [ "$(id -u)" = 0 ] && UT="$REFUSE (out-dir is not empty"   # root can list it
  EARLY=1 run "f1b: unreadable writable directory, summary.txt -> checkout sentinel (review counterexample)" 3 "$UT" - "$X/unread" BASELINE_CONTROL=validate-only
  EARLY=1 run "f1b: same, without validate-only" 3 "$UT" '^node v' "$X/unread"
  chmod 700 "$X/unread"
  mkdir -p "$X/k0-nolist"; ln -s "$C/probe/summary.txt" "$X/k0-nolist/summary.txt"
  EARLY=1 run "f1b: listing fails with no output, summary.txt -> checkout sentinel (injected; any privileges)" 3 "$LF (ls exit 2): no output)" - "$X/k0-nolist" BASELINE_CONTROL=validate-only "$SH" K0_SHIM_FAIL=ls:k0-nolist
  mkdir -p "$X/k0-nolist2"; ln -s "$X/extsentinel" "$X/k0-nolist2/summary.txt"
  EARLY=1 run "f1b: listing fails with no output, summary.txt -> external sentinel (injected)" 3 "$LF (ls exit 2): no output)" - "$X/k0-nolist2" BASELINE_CONTROL=validate-only "$SH" K0_SHIM_FAIL=ls:k0-nolist2
  mkdir -p "$X/k0-nolist3"; : >"$X/k0-nolist3/.keep"
  EARLY=1 run "f1b: listing fails with no output, hidden member only (injected)" 3 "$LF (ls exit 2): no output)" - "$X/k0-nolist3" BASELINE_CONTROL=validate-only "$SH" K0_SHIM_FAIL=ls:k0-nolist3
  mkdir -p "$X/hidden"; : >"$X/hidden/.keep"
  EARLY=1 run "f1b: hidden member" 3 "$REFUSE (out-dir is not empty" - "$X/hidden" BASELINE_CONTROL=validate-only
  mkdir -p "$X/dangle"; ln -s "$X/nowhere" "$X/dangle/summary.txt"
  EARLY=1 run "f1b: dangling summary.txt link" 3 "$REFUSE (out-dir is not empty" - "$X/dangle" BASELINE_CONTROL=validate-only
  [ ! -e "$X/nowhere" ] || { echo "FAIL f1b: refused run created $X/nowhere"; bad=$((bad+1)); }
  mkdir -p "$X/empty2"
  run "f1b: valid empty external directory (positive)" 0 "RESULT: validated" - "$X/empty2" BASELINE_CONTROL=validate-only "$SH"
  run "f1b: valid nonexistent external directory (positive)" 0 "RESULT: validated" - "$X/fresh2/out" BASELINE_CONTROL=validate-only "$SH"
  ;;
hardening)
  run "optional: historical git diff --stat fails" 3 "$REFUSE (git diff --stat failed for the historical worktree (exit 17))" 'historical worktree clean before removal|^(PASS|FAIL) (typecheck|tests|inventory|validate)' "$X/s8" PATH="$T/shim:$PATH" K0_SHIM_FAIL=diffstat
  ;;
*) echo "unknown group $g"; exit 2;;
esac; done
echo "controls ($GROUPS_) against $(basename "$SCRIPT"): $ok/$((ok+bad)) behaved as intended; $skip skipped"
[ $bad -eq 0 ]
