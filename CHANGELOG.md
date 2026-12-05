# Changelog

Each version says **what to change in a project that was already seeded**, because `init-project` copies
files into the project and they do not update themselves. `session-resume` compares the project's copies
with the plugin's and points here; `init-project`, run on an already-seeded project, applies these steps.

Two things are versioned separately:

- **The method** — the marker `<!-- superdev-method: X.Y.Z -->` on the first line of the project's
  `AGENTS.md`. The project's `AGENTS.md` is its own (translated, extended), so it is never overwritten:
  the steps below are applied to it by hand or by `init-project`, keeping its language and its additions.
- **The worktree tool** — `node tools/worktree.mjs --version`. The tool is not edited per project, so it
  is replaced with the plugin's copy after showing the diff.

## 1.0.1 — 2026-12-05

Method 1.0.1 · worktree tool 1.0.0 (unchanged).

**To upgrade a project on method 1.0.0:** in `AGENTS.md` §6 (Git and worktrees), right after the bullet
"Nothing is committed or pushed unless asked", add two bullets, translated into the project's language:

- Before `git commit` and `git push`, the superdev hook asks the person to confirm, in a dialog only they
  see. The agent does not see it and gets no output from it: a commit that went through was approved. Do
  not report the confirmation as missing; if in doubt, ask the person.
- Commands that depend on each other run one after another, never in parallel: `git push` only after
  `git commit` has finished.

Then change the first line to `<!-- superdev-method: 1.0.1 -->`. If `.superdev/debt.md` has an item about
the confirmation hook "not asking", it came from the agent not seeing the dialog: settle it.

## 1.0.0 — 2026-12-05

Method 1.0.0 · worktree tool 1.0.0. The first version with English names. Projects seeded before it have
no method marker and a tool without `--version`.

**To upgrade a project seeded with the earlier Spanish names:**

| Where | Before | After |
|---|---|---|
| `superdev.json` | `idioma`, `agentePrincipal`, `segundaOpinion`, `segundaOpinionModelo`, `verificacion`, `alRetomar`, `ramaBase`, `prefijoDeTareas` | `language`, `mainAgent`, `secondOpinion`, `secondOpinionModel`, `verify`, `onResume`, `baseBranch`, `taskPrefix` |
| `superdev.json` → `worktree` | `copiar`, `puertos`, `pasoDePuertos`, `alCrear`, `alQuitar` | `copy`, `ports`, `portStep`, `onCreate`, `onRemove` |
| Placeholders in `onCreate` / `onRemove` | `{tema}`, `{rama}`, `{bloque}`, `{carpeta}`, `{raiz}` | `{topic}`, `{branch}`, `{block}`, `{dir}`, `{root}` |
| `.superdev/` (not versioned: plain renames) | `estado.md`, `decisiones.md`, `deuda.md`, `entorno.md`, `bitacora.md`, `actividad.log`, `reportes/` | `state.md`, `decisions.md`, `debt.md`, `environment.md`, `log.md`, `activity.log`, `reports/` |
| `.superdev/worktrees.json` keys | `rama`, `carpeta`, `bloque`, `creadoEn` | `branch`, `dir`, `block`, `createdAt` |
| `docs/` (use `git mv`) | `tropiezos.md` | `stumbles.md` |
| `tools/worktree.mjs` | `crear`, `quitar`, `lista`, `--borrar-rama`, `--sin-mergear`, `--confirmar`, `--tipo` | `create`, `remove`, `list`, `--delete-branch`, `--unmerged`, `--confirm`, `--type` — replace the file with the plugin's copy |
| `AGENTS.md` skill and agent names | `iniciar-proyecto`, `registrar-tropiezo`, `revision-de-adr`, `segunda-opinion`, `implementador`, `revisor-de-redaccion`, `cazador-de-fallos-silenciosos` | `init-project`, `log-stumble`, `adr-review`, `second-opinion`, `implementer`, `prose-reviewer`, `silent-failure-hunter` |
| `AGENTS.md` §8, implementer statuses | `terminado`, `terminado-con-dudas`, `necesita-contexto`, `necesita-decision`, `bloqueado` | `done`, `done-with-concerns`, `needs-context`, `needs-decision`, `blocked` |

Then add `<!-- superdev-method: 1.0.0 -->` as the first line of `AGENTS.md`.

In `.superdev/debt.md` and `decisions.md`, a leftover example line from the template
(`- **<what is missing>.** …`, `- **<date> (<who decided>):** …`) is not a real entry: delete it.
