# superdev

A workflow for programming with coding agents, packaged as a plugin for **Claude Code** and for
**Antigravity** (`agy`). It is the same method with either one: you can work with one agent in the
morning and the other in the afternoon, and the second picks up where the first left off.

The name sums up the method's two ideas: work passes from one session to the next like a **relay**, and
nothing is taken as done without **evidence**.

> The method is written in English as its single source. What the agent writes for people —documents,
> commits, PRs, messages— and the files it seeds into a project follow each project's `language` setting.

## What's included

| Piece | What it does |
|---|---|
| `/superdev:init-project` | Seeds a project: `AGENTS.md` with the method, a `CLAUDE.md` that imports it, `superdev.json` with the settings, the memory in `.superdev/`, `docs/stumbles.md`, `docs/adr/` and the worktree tool |
| `/superdev:session-resume` | Resumes: reads the log and the memory, checks them against git, CI and the local tools, and gives a fixed-format briefing |
| `/superdev:session-close` | Closes: checks, memory refresh, log entry and next step |
| `/superdev:log-stumble` | Records a tool error that has already been solved, searchable by its literal symptom |
| `/superdev:adr-review` | Reviews an ADR against the code and past decisions before asking for its approval |
| `/superdev:second-opinion` | Asks the other agent for a blind review of a change, or to try to break it with tests |
| `implementer` agent | Implements an already-specified task in its own worktree, test first, and reports in a fixed format |
| `prose-reviewer` agent | Flags the tics of generated text in anything another person will read |
| `silent-failure-hunter` agent | Hunts for errors that get swallowed or leave a false record |
| Hooks | Ask for confirmation before committing or pushing, and log who worked, when and on which branch |

## Installation

### Claude Code

```text
/plugin marketplace add Huichoman/superdev
/plugin install superdev@superdev --scope local
```

`--scope local` enables it only in the project where you install it. To have it everywhere, use
`--scope user`.

### Antigravity

```text
agy plugin install https://github.com/Huichoman/superdev
```

### Then, in each project

```text
/superdev:init-project
```

## Day to day

1. At the start, `session-resume`. The briefing says what was left, what doesn't add up and what the next
   step is.
2. Each task in its own worktree: `node tools/worktree.mjs create <topic>`.
3. Test first: the test is seen failing on its assertion before the code is written.
4. At the end, `session-close`. It leaves the log ready for whoever comes next, the same agent or another.

The full rules live in the `AGENTS.md` that `init-project` seeds.

## Settings

`superdev.json`, at the root of each project:

| Field | Purpose |
|---|---|
| `language` | Language of what the agent writes and of the files it seeds: documents, commits, messages |
| `mainAgent` | `claude` or `antigravity` |
| `secondOpinion` | The other agent (`claude` or `antigravity`), or `null` to turn it off. Off by default: sending code to another provider is the project owner's decision |
| `secondOpinionModel` | The model the other agent uses, or `null` for its default |
| `verify` | The command that turns everything green (build, lint, tests) |
| `onResume` | Quick commands that prove the project starts, run when resuming |
| `baseBranch` | The branch that work branches come from and go back to |
| `taskPrefix` | How a task is named in branches and commits, or `null` |
| `adr` | Whether the project records decisions as ADRs |
| `worktree` | `copy` (files git does not bring), `ports` and `portStep`, and the `onCreate` / `onRemove` commands |

## License

MIT. The ideas taken from other projects are listed in [CREDITS.md](CREDITS.md).
