---
name: session-resume
description: Retoma la sesión de trabajo en un proyecto con superdev. Lee la bitácora y la memoria de .superdev/, las contrasta contra el estado real del repositorio, del CI y de las herramientas, y presenta un briefing de forma fija listo para arrancar. Sirve igual si la sesión anterior la hizo otro agente.
---

Briefing de reanudación. Sigue los pasos en orden y escribe en el `idioma` de `superdev.json`.

**Lo guardado es una hipótesis hasta comprobarlo.** La bitácora la escribió quien cerró la sesión
anterior —tú u otro agente—, y desde entonces pudieron pasar cosas: un merge en GitHub, un CI que se
puso en rojo, una rama que se borró.

## 1. Lo guardado

Lee, de `.superdev/`:

- la **última entrada** de `bitacora.md`, con su agente y su rama;
- `estado.md` y `deuda.md` enteros;
- las **últimas líneas** de `actividad.log`.

Si `.superdev/` no existe, el proyecto no está sembrado: dilo y ofrece `iniciar-proyecto`.

**Si `actividad.log` tiene actividad posterior a la última entrada de la bitácora**, la sesión anterior
no cerró. El briefing lo dice, y lo que se pueda se reconstruye del paso 2.

## 2. La realidad del repositorio

```text
git fetch origin --prune
git branch --show-current
git status --short
git log --oneline -5
git branch --merged <ramaBase>
git worktree list
node tools/worktree.mjs lista
```

Contrasta con lo guardado:

- ¿El historial refleja lo que la bitácora daba por hecho? Si quedó un PR abierto, **comprueba si se
  mergeó** en lugar de suponerlo.
- ¿La `ramaBase` local está al día con el remoto?
- ¿Hay cambios sin commitear que la bitácora no menciona?
- ¿Estás en la rama que la bitácora esperaba?
- **Ramas locales ya mergeadas y sin borrar**, y **worktrees registrados cuya rama ya se mergeó**:
  nómbralos y ofrece quitarlos.

## 3. El CI

Si el remoto es GitHub y `gh` está disponible: `gh run list --limit 3`. Si el proyecto no tiene CI,
una línea y sigue.

**Si el último run está en rojo, es el primer punto del briefing** y el siguiente paso: se arregla
antes de abrir trabajo nuevo.

## 4. Las herramientas

Comprueba lo que hace falta para trabajar hoy: el runtime con su versión fijada (`.nvmrc`,
`.tool-versions`, `engines`), el gestor de paquetes, `gh`, Docker si el proyecto lo usa. Si
`superdev.json` tiene `alRetomar`, corre esos comandos: son la prueba mínima de que el proyecto arranca.

No corras la verificación completa aquí salvo que te lo pidan: cuesta tiempo y el CI ya la corrió.

## 5. Los pendientes

De `deuda.md` y de los «Riesgos y cabos sueltos» de la última entrada de la bitácora. **Comprueba los
que sean comprobables** antes de repetirlos: un PR que ya se mergeó o una rama que ya no existe no son
pendientes. Lo que depende de otra persona se nombra mientras siga abierto, con su disparador.

## 6. El briefing

Exactamente estas secciones, en este orden:

**Estado actual:** una frase que combine lo guardado con lo que dicen git, el CI y las herramientas.

**Sesión anterior:** quién la hizo (agente) y dos o tres viñetas de lo que hizo.

**Discrepancias:** lo que no cuadra entre lo guardado y la realidad. **Omítela si todo coincide.**

**Entorno:** una línea: listo para trabajar o qué falta.

**Siguiente paso:** la tarea concreta, lista para ejecutar. Si el CI está en rojo, es esa.

Breve: se lee en menos de treinta segundos.
