---
name: session-close
description: Closes a work session in a project that uses superdev. Reviews the repository state, checks the method invariants — secrets, CI, verification, accepted ADRs left unedited, unrecorded decisions —, refreshes the memory in .superdev/, records new tool stumbles and leaves the log entry and next step for whoever comes next, the same agent or another.
---

Session close. Follow the steps in order and write in the `language` of `superdev.json`. **Do not commit
anything**: if uncommitted work remains, say so; publishing it is the decision of whoever asked for it.

## 1. Repository state

```text
git status --short
git branch --show-current
git log --oneline <baseBranch>..HEAD
git worktree list
```

## 2. Checks

Each one ends as **clean**, **finding**, or **could not be checked**, and the final summary keeps them
apart. What was not checked does not count as clean.

a) **Secrets.** If `gitleaks` is available, on the session's changes. If not, look in the diff for strings
   shaped like keys, tokens and passwords, and for added `.env` files. A finding here gets fixed before
   anything else.

b) **Untracked files** that should be ignored or committed.

c) **Merged local branches not deleted** and worktrees whose branch was already merged.

d) **The CI of the latest push**, if there is a remote and CI.

e) **The `verify` command** from `superdev.json`, if code changed since the last time it passed.

f) **Accepted ADRs are not edited.** If `adr` is `true`: `git diff <baseBranch>...HEAD --stat --
   docs/adr/` and, for each touched file whose status was "accepted", check that the only change is
   marking it as superseded.

g) **Unrecorded decisions.** Go over the session: what whoever decides said is settled and is not in
   `decisions.md` or in an ADR. What was only discussed is not recorded: it is noted as "under discussion".

h) **Consistency.** The files that `AGENTS.md`, `state.md` and `debt.md` cite exist; a number written in
   two places says the same in both.

## 3. Refreshing the memory

For each entry of `debt.md` and `decisions.md` that the session touched or that mentions something that
changed, pick an outcome:

| Outcome | When |
|---|---|
| **Keep** | Still true |
| **Update** | Still live, but something changed: a date, an owner, the trigger |
| **Consolidate** | Two entries say the same thing |
| **Replace** | The decision changed: the old one moves to "Closed" with a pointer to the new one |
| **Settle** | It was resolved: it moves to "Settled" or "Closed" with its pointer |

That something cannot be verified does not make it false, and age alone does not make it obsolete. Before
settling something, check that the problem is no longer alive.

## 4. Stumbles

If a tool error cost time during the session and ended solved and verified, record it with `log-stumble`.
What was not solved goes to `debt.md`, not to the stumbles.

## 5. The log

Add **at the top** of `.superdev/log.md` an entry in the shape the file itself shows: date, title,
**agent**, branch, status, environment, what was done with its evidence, decisions, discarded, **checked
and clean** versus **never checked**, next step, risks and loose ends.

## 6. The state

**Rewrite** `.superdev/state.md` **in full**: where the project stands now and the next step. If it grows
past one screen, something is accumulating: move it to `decisions.md` or `debt.md`.

## 7. The summary

To whoever asked for the close, briefly:

- **What was done**, in two or three bullets.
- **Checked and clean** and **could not be checked**, kept apart.
- **What remains uncommitted**, if anything.
- **The next step.**
