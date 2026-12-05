---
name: iniciar-proyecto
description: Seeds the superdev method into a project, new or existing — AGENTS.md with the method, a CLAUDE.md that imports it, superdev.json with the settings, the memory in .superdev/, docs/tropiezos.md, docs/adr/ and the worktree tool. Detects what is already there, proposes the settings and never overwrites a file without showing the change.
disable-model-invocation: true
---

Siembras el método en el proyecto actual. Los archivos de partida están en la carpeta `semilla/` de esta
skill, junto a este `SKILL.md`. **Nada se sobrescribe sin enseñar el cambio y tener el sí**, y nada se
commitea: al final dices qué quedó y quien lo pidió decide cuándo commitearlo.

## 0. Lo que ya hay

1. ¿Es un repositorio de git? Si no, ofrece `git init` y espera la respuesta.
2. Mira qué existe ya: `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `superdev.json`, `docs/adr/`,
   `docs/tropiezos.md`, `tools/worktree.mjs`, `.superdev/`, `.gitignore`.
3. Si `superdev.json` ya existe, el proyecto ya está sembrado: ofrece actualizar solo lo que falte.

## 1. Los parámetros

Propón cada valor a partir de lo que encuentres, y pregúntalos **todos en un solo mensaje**, con tu
propuesta marcada:

| Campo | Cómo proponerlo |
|---|---|
| `idioma` | El de los documentos que ya hay; si no hay, pregunta |
| `agentePrincipal` | El agente que está corriendo esta skill (`claude` o `antigravity`) |
| `segundaOpinion` | `null` por defecto. Si se enciende, el otro agente: el que no es el principal |
| `verificacion` | El comando que deja todo en verde: el script `verify`, `check` o `test` del gestor de paquetes, un objetivo de `make`. Si hay varios pasos, encadénalos |
| `ramaBase` | La rama por defecto del remoto (`git symbolic-ref refs/remotes/origin/HEAD`) o la actual |
| `prefijoDeTareas` | `null` salvo que el proyecto use ids de tareas |
| `adr` | `true` salvo que digan lo contrario |
| `alRetomar` | Comandos rápidos que prueban que el proyecto arranca, para correr al retomar. Vacío si no hay |
| `worktree.copiar` | Los `.env` y archivos ignorados que el proyecto necesita para correr |
| `worktree.puertos` | Por archivo `.env`, las variables de puerto que encuentres con su valor actual |
| `worktree.alCrear` / `alQuitar` | Lo del stack: instalar dependencias; si hay base de datos en Docker, crear y borrar una base por worktree (`{tema}` en su nombre) y aplicar migraciones |

## 2. Copiar la semilla

Para cada archivo de `semilla/`:

- **Si no existe en el proyecto**, se copia. `superdev.json` se escribe con los parámetros del paso 1.
- **Si existe**, se enseña qué cambiaría y se espera el sí:
  - `CLAUDE.md` existente: se añade `@AGENTS.md` como primera línea si no está. Lo demás se queda.
  - `AGENTS.md` existente: el método se añade como sección propia, «Método de trabajo», sin tocar lo
    que ya tenía. Si las reglas chocan, se enseña el choque y decide quien lo pidió.
  - `docs/tropiezos.md` o `docs/adr/` existentes: se quedan. Solo se añade lo que falte (la plantilla,
    ADR-0001 si no hay ningún ADR).
- `gitignore.fragmento` se añade al `.gitignore` si `.superdev/` no está ignorado.
- Si `idioma` no es `es`, traduce al idioma elegido los archivos copiados, sin cambiar su estructura ni
  sus nombres de campo.

## 3. La memoria

En `.superdev/`, a partir de las plantillas:

- `estado.md`: el estado de hoy —qué hay en el repositorio, qué se acaba de sembrar— y el siguiente
  paso.
- `entorno.md`: los comandos que encontraste para levantar y verificar el proyecto.
- `decisiones.md`: la primera entrada viva, con los parámetros elegidos y quién los eligió.
- `deuda.md` y `bitacora.md`: con su forma, sin entradas.

## 4. Comprobar y cerrar

1. Corre `node tools/worktree.mjs lista`: debe contestar «No hay worktrees registrados».
2. Si `verificacion` tiene comando, córrelo una vez y anota en `entorno.md` cuánto tarda y si pasó.
3. Di qué archivos se crearon, cuáles se modificaron y qué se dejó igual, y propone el mensaje del
   commit. **No commitees.**
4. Recuerda el día a día: `session-resume` al empezar, `session-close` al terminar.
