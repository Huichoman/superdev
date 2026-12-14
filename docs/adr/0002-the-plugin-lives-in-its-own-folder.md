# 0002. The plugin lives in `plugins/superdev/`, apart from the repository that develops it

**Status:** accepted · **Date:** 2026-12-12 · **Decided by:** José Luis Santiago

## Context

This repository is three things at once: the Claude Code marketplace (`.claude-plugin/marketplace.json`),
the superdev plugin, and the project that develops the plugin. Since 2026-12-12 it also runs on its own
method, with `AGENTS.md`, `superdev.json`, `docs/` and `tools/worktree.mjs` at the root, committed so
that contributors work with them.

The plugin was declared with `"source": "./"`, so the plugin was the whole repository. Claude Code copies
a plugin's folder into the user's cache on install, and only that folder: everything at the root reached
every install, including the method this repository runs on, its tests and its ADRs. Antigravity
installed from the repository URL, which also took the root as the plugin.

## Decision

- The plugin is the folder `plugins/superdev/`: both manifests (`.claude-plugin/plugin.json`,
  `.antigravity-plugin/plugin.json`), `agents/`, `hooks/hooks.json` (Claude Code), `hooks.json`
  (Antigravity), `scripts/`, `skills/`, `CHANGELOG.md` and a copy of `LICENSE`.
- The repository root keeps the marketplace manifest, pointing to `./plugins/superdev`, and what is
  only for developing it: `README.md`, `CREDITS.md`, `LICENSE`, `package.json`, `tests/` and the method.
- `CHANGELOG.md` goes with the plugin because `session-resume` and `init-project` read it two folders up
  from their own folder, in the installed copy.
- `LICENSE` is in both places, since the MIT license must travel with the copies. A test keeps the two
  texts identical.
- Antigravity installs from `https://github.com/Huichoman/superdev/plugins/superdev`.
- `tests/layout.test.mjs` checks this layout.

## Alternatives discarded

- **Keep the method out of git with `.git/info/exclude`:** the plugin stays as it was, but the ADRs and
  stumbles have no history or backup, and contributors do not get the method.
- **Keep `"source": "./"` and commit the method:** every install would carry the repository's own
  `AGENTS.md`, ADRs and tests. Claude Code documents no ignore file for a plugin's contents.
- **Two repositories, one for the marketplace and plugin and one for the development:** each change
  would be a PR in two places, and the tests would not see the plugin they test.

## Consequences

- Installs carry only the plugin.
- `LICENSE` exists twice; the test catches any drift.
- Antigravity documents installing from a repository URL, not from a subfolder of one. A Google codelab
  installs from a subfolder (`agy plugin install https://github.com/google/skills/plugins/cloud/...`), so
  it is expected to work, but it has not been tried with this repository. Whoever installed superdev in
  Antigravity from the root URL reinstalls from the new one.
- Claude Code installs keep the same marketplace and plugin name, `superdev@superdev`; the new source
  takes effect when the marketplace is updated.
