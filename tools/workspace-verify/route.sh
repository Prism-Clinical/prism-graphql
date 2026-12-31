#!/usr/bin/env bash
# Says which verify skill covers each changed file, for every repository of a feature folder.
# For a changed file it takes the nearest .claude/skills/verify/SKILL.md above it inside its own
# repository, so a library's own skill wins over the repository's, wherever the library lives.
#
# Usage:  bash route.sh [folder]     folder: a feature folder or a repository; default: where you are
# Output, one line per repository and skill:
#   <repository folder> | <files changed> | <SKILL.md to follow, or "none">
set -euo pipefail

start=$(cd "${1:-.}" && pwd)
case "$start" in
  */features/*) feature=$(echo "$start" | sed -E 's#(.*/features/[^/]+).*#\1#') ;;
  *) feature=$start ;;
esac

repos=()
if git -C "$feature" rev-parse --show-toplevel >/dev/null 2>&1; then
  repos+=("$(git -C "$feature" rev-parse --show-toplevel)")
else
  for d in "$feature"/*/; do
    git -C "$d" rev-parse --show-toplevel >/dev/null 2>&1 && repos+=("${d%/}")
  done
fi
[ "${#repos[@]}" -gt 0 ] || { echo "no git repository in $feature; name a feature folder or a repository" >&2; exit 1; }

for repo in "${repos[@]}"; do
  case "$repo" in
    */features/*) ;;
    *) echo "WARNING: $repo is not under features/. If it is a main checkout, do not build, test or migrate in it." >&2 ;;
  esac
  base=""
  for b in origin/main origin/master main master; do
    git -C "$repo" rev-parse -q --verify "$b" >/dev/null && { base=$b; break; }
  done
  [ -n "$base" ] || { echo "$repo | ? | none (no main or master branch to compare with)"; continue; }
  changed=$( { git -C "$repo" diff --name-only "$base"...HEAD; git -C "$repo" diff --name-only HEAD; \
               git -C "$repo" ls-files --others --exclude-standard; } | sort -u )
  [ -n "$changed" ] || { echo "$repo | 0 | nothing changed compared with $base"; continue; }
  echo "$changed" | while read -r f; do
    dir=$(dirname "$f")
    skill=none
    while :; do
      if [ -f "$repo/$dir/.claude/skills/verify/SKILL.md" ]; then
        skill="$repo/$dir/.claude/skills/verify/SKILL.md"
        break
      fi
      [ "$dir" = . ] && break
      dir=$(dirname "$dir")
    done
    echo "${skill/\/.\//\/}"
  done | sort | uniq -c | while read -r n skill; do
    echo "$repo | $n | $skill"
  done
done
