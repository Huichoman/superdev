---
name: init-project
description: Seeds the superdev method into a project, new or existing — AGENTS.md with the method, a CLAUDE.md that imports it, superdev.json with the settings, the memory in .superdev/, docs/stumbles.md, docs/adr/ and the worktree tool. Detects what is already there, proposes the settings and never overwrites a file without showing the change.
disable-model-invocation: true
---

You seed the method into the current project. The starting files are in the `seed/` folder of this skill,
next to this `SKILL.md`. **Nothing is overwritten without showing the change and getting a yes**, and
nothing is committed: at the end you say what was left, and whoever asked decides when to commit it.

## 0. What is already there

1. Is it a git repository? If not, offer `git init` and wait for the answer.
2. Look at what already exists: `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `superdev.json`, `docs/adr/`,
   `docs/stumbles.md`, `tools/worktree.mjs`, `.superdev/`, `.gitignore`.
3. If `superdev.json` already exists, the project is already seeded: offer to update only what is missing.

## 1. The settings

Propose each value from what you find, and ask for **all of them in a single message**, with your proposal
marked:

| Field | How to propose it |
|---|---|
| `language` | It depends on **who reads the project**, not on the plugin's language or the language of this conversation. Look at its audience: a public or open-source project usually means `en`; a team's or a client's project, the language that team works in. Existing documents (README, docs, commit messages) are evidence of that audience. If the audience is not clear, ask who will read the project, and say why you propose what you propose. It is the language of everything written for people |
| `mainAgent` | The agent running this skill (`claude` or `antigravity`) |
| `secondOpinion` | `null` by default. If turned on, the other agent: the one that is not the main one |
| `secondOpinionModel` | `null` unless a specific model is wanted for the other agent |
| `verify` | The command that turns everything green: the package manager's `verify`, `check` or `test` script, a `make` target. If there are several steps, chain them |
| `onResume` | Quick commands that prove the project starts, to run when resuming. Empty if there are none |
| `baseBranch` | The remote's default branch (`git symbolic-ref refs/remotes/origin/HEAD`) or the current one |
| `taskPrefix` | `null` unless the project uses task ids |
| `adr` | `true` unless told otherwise |
| `worktree.copy` | The `.env` and ignored files the project needs to run |
| `worktree.ports` | Per `.env` file, the port variables you find with their current value |
| `worktree.onCreate` / `onRemove` | The stack-specific part: install dependencies; if there is a database in Docker, create and drop one database per worktree (`{topic}` in its name) and apply migrations |

## 2. Copying the seed

For each file in `seed/`:

- **If it does not exist in the project**, it is copied. `superdev.json` is written with the settings
  from step 1.
- **If it exists**, show what would change and wait for a yes:
  - Existing `CLAUDE.md`: add `@AGENTS.md` as the first line if it is not there. The rest stays.
  - Existing `AGENTS.md`: the method is added as its own section, "Working method", without touching what
    it already had. If the rules clash, show the clash and let whoever asked decide.
  - Existing `docs/stumbles.md` or `docs/adr/`: they stay. Only what is missing is added (the template,
    ADR-0001 if there is no ADR at all).
- `gitignore.fragment` is appended to `.gitignore` if `.superdev/` is not ignored.
- **If `language` is not `en`, translate the copied files into that language** without changing their
  structure, file names or field names.

## 3. The memory

In `.superdev/`, from the templates:

- `state.md`: today's state —what is in the repository, what was just seeded— and the next step.
- `environment.md`: the commands you found to run and verify the project.
- `decisions.md`: the first live entry, with the chosen settings and who chose them.
- `debt.md` and `log.md`: with their shape, no entries.

## 4. Check and close

1. Run `node tools/worktree.mjs list`: it must answer "No worktrees registered."
2. If `verify` has a command, run it once and record in `environment.md` how long it takes and whether it
   passed.
3. Say which files were created, which were modified and what was left as is, and propose the commit
   message. **Do not commit.**
4. Recall the day to day: `session-resume` at the start, `session-close` at the end.
