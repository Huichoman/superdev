---
name: session-resume
description: Resumes a work session in a project that uses superdev. Reads the log and the memory in .superdev/, checks them against the real state of the repository, CI and local tools, and gives a fixed-format briefing ready to start. Works the same if the previous session was run by another agent.
---

Resume briefing. Follow the steps in order and write in the `language` of `superdev.json`.

**What was saved is a hypothesis until checked.** The log was written by whoever closed the previous
session —you or another agent—, and things may have happened since: a merge on GitHub, a CI run that went
red, a branch that was deleted.

## 1. What was saved

Read, from `.superdev/`:

- the **latest entry** of `log.md`, with its agent and branch;
- `state.md` and `debt.md` in full;
- the **last lines** of `activity.log`.

If `.superdev/` does not exist, the project is not seeded: say so and offer `init-project`.

**If `activity.log` shows activity after the latest log entry**, the previous session did not close. The
briefing says so, and whatever can be reconstructed comes from step 2.

## 2. The repository's reality

```text
git fetch origin --prune
git branch --show-current
git status --short
git log --oneline -5
git branch --merged <baseBranch>
git worktree list
node tools/worktree.mjs list
```

Check against what was saved:

- Does the history reflect what the log took for granted? If a PR was left open, **check whether it was
  merged** instead of assuming it.
- Is the local `baseBranch` up to date with the remote?
- Are there uncommitted changes the log does not mention?
- Are you on the branch the log expected?
- **Local branches already merged and not deleted**, and **registered worktrees whose branch was already
  merged**: name them and offer to remove them.

## 3. CI

If the remote is GitHub and `gh` is available: `gh run list --limit 3`. If the project has no CI, one line
and move on.

**If the latest run is red, it is the first point of the briefing** and the next step: it gets fixed before
opening new work.

## 4. Tools

Check what is needed to work today: the runtime with its pinned version (`.nvmrc`, `.tool-versions`,
`engines`), the package manager, `gh`, Docker if the project uses it. If `superdev.json` has `onResume`,
run those commands: they are the minimal proof that the project starts.

Do not run the full verification here unless asked: it takes time and CI already ran it.

**Is the project's superdev up to date?** The project keeps its own copies of what `init-project` seeded,
and they do not update themselves when the plugin does. The plugin's copies are in this skill's folder, at
`../init-project/seed/`:

- **The worktree tool:** `node tools/worktree.mjs --version` against `node
  ../init-project/seed/tools/worktree.mjs --version` (paths relative to this skill's folder for the
  second one). A project copy with no `--version` predates 1.0.0.
- **The method:** the `<!-- superdev-method: X.Y.Z -->` marker, searched for anywhere in the project's
  `AGENTS.md` (not only its first line), against the one in `../init-project/seed/AGENTS.md`. No marker
  means it predates 1.0.0.

If the project is behind, it is a **discrepancy** in the briefing: name what is behind and from which
version, point to the plugin's `CHANGELOG.md` (two folders up from this skill), and offer to run
`init-project`, which applies the steps. If the versions match but the tool's content differs, the project
has local changes to it: say so, and do not offer to overwrite it.

## 5. Pending items

From `debt.md` and from the "Risks and loose ends" of the latest log entry. **Check the ones that can be
checked** before repeating them: a PR that was already merged or a branch that no longer exists is not
pending. Whatever depends on another person is named while it stays open, with its trigger.

## 6. The briefing

Exactly these sections, in this order:

**Current state:** one sentence combining what was saved with what git, CI and the tools say.

**Previous session:** who ran it (agent) and two or three bullets on what it did.

**Discrepancies:** what does not match between what was saved and reality. **Omit it if everything
matches.**

**Environment:** one line: ready to work, or what is missing.

**Next step:** the concrete task, ready to run. If CI is red, it is that.

Short: it reads in under thirty seconds.
