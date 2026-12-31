# Workspace verify skill

The source of the `verify` skill that Claude Code loads at the start of every session in the Prism
workspace folder. That folder holds the repositories side by side and is not a git repository, so
the skill is kept here and copied into place.

## Why it exists

Claude Code runs a skill named `verify` before each commit only when the skill is in place when the
session starts. Skills inside a repository load later, when a session first touches a file there.
This one is in place from the start and sends the session to the right repository's skill.

## Install or update

```bash
mkdir -p ~/workspace/.claude/skills/verify
cp tools/workspace-verify/SKILL.md tools/workspace-verify/route.sh ~/workspace/.claude/skills/verify/
```

Feature folders link to `~/workspace/.claude`, so they get it too. Sessions already running may see
the skill appear, so install it when no long piece of work is in progress.

## Remove

Delete the folder `~/workspace/.claude/skills/verify`.

## Files

- `SKILL.md`: what the session reads.
- `route.sh`: for each changed file, the nearest `.claude/skills/verify/SKILL.md` above it in its
  own repository. A library's own skill therefore wins over its repository's, wherever the library
  lives, and nothing here names a repository.
