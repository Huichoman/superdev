# Changelog

Each version says **what to change in a project that was already seeded**, because `init-project` copies
files into the project and they do not update themselves. `session-resume` compares the project's copies
with the plugin's and points here; `init-project`, run on an already-seeded project, applies these steps.

Two things are versioned separately:

- **The method** — the marker `<!-- superdev-method: X.Y.Z -->` in the project's `AGENTS.md`: on its first
  line, or at the start of the method's section when the file also holds other content or blocks that
  another tool manages (see "Where the marker goes" below). The project's `AGENTS.md` is its own (translated, extended), so it is never overwritten:
  the steps below are applied to it by hand or by `init-project`, keeping its language and its additions.
- **The worktree tool** — `node tools/worktree.mjs --version`. The tool is not edited per project, so it
  is replaced with the plugin's copy after showing the diff.

## Where the marker goes

The marker is searched for **anywhere** in `AGENTS.md`, not only on its first line. In a file seeded from
scratch it is the first line. In a file that already had content, it goes on the first line of the
"Working method" section, **outside any block another tool rewrites** —for example the
`<!-- BEGIN:… -->` / `<!-- END:… -->` blocks some frameworks keep in `AGENTS.md`—, so that tool never moves
or deletes it.

## 1.0.2 — 2026-12-13

Method 1.0.1 · worktree tool 1.0.0 (both unchanged): nothing changes in a seeded project's `AGENTS.md`
or `tools/worktree.mjs`.

- **The plugin lives in `plugins/superdev/`.** In Antigravity, if it was installed from
  `https://github.com/Huichoman/superdev`, uninstall it and install it again from
  `https://github.com/Huichoman/superdev/plugins/superdev`. In Claude Code the marketplace already points
  to the new folder: updating the plugin is enough.
- **Antigravity no longer rejects every `run_command`.** The hook answered `{}` on `PreToolUse` for the
  commands it did not stop, and Antigravity rejects an answer without `decision`; it now answers
  `{ "decision": "allow" }`, also when the hook fails. Commit and push still ask. If a project's memory
  records a local patch of the hook, it is settled once the plugin is reinstalled from this version.
- **The seed carries `CLAUDE.md` and `docs/adr/template.md`.** In an already seeded project that lacks
  either one, `init-project` copies it; for the files that already exist it only shows what would change
  and waits for a yes.

## 1.0.1 — 2026-12-05

Method 1.0.1 · worktree tool 1.0.0 (unchanged).

**To upgrade a project on method 1.0.0:** in `AGENTS.md` §6 (Git and worktrees), right after the bullet
"Nothing is committed or pushed unless asked", add two bullets, translated into the project's language:

- Before `git commit` and `git push`, the superdev hook asks the person to confirm, in a dialog only they
  see. The agent does not see it and gets no output from it: a commit that went through was approved. Do
  not report the confirmation as missing; if in doubt, ask the person.
- Commands that depend on each other run one after another, never in parallel: `git push` only after
  `git commit` has finished.

Then change the marker to `<!-- superdev-method: 1.0.1 -->`. If `.superdev/debt.md` has an item about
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

Then add `<!-- superdev-method: 1.0.0 -->` to `AGENTS.md`, where "Where the marker goes" says.

In `.superdev/debt.md` and `decisions.md`, a leftover example line from the template
(`- **<what is missing>.** …`, `- **<date> (<who decided>):** …`) is not a real entry: delete it.
