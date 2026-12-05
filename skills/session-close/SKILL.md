---
name: session-close
description: Cierra la sesión de trabajo en un proyecto con superdev. Revisa el estado del repositorio, comprueba los invariantes del método —secretos, CI, verificación, ADR aceptados sin editar, decisiones sin registrar—, refresca la memoria de .superdev/, registra los tropiezos nuevos y deja la entrada de la bitácora y el siguiente paso para quien siga, sea el mismo agente u otro.
---

Cierre de sesión. Sigue los pasos en orden y escribe en el `idioma` de `superdev.json`. **No commitees
nada**: si queda trabajo sin commitear, se dice; publicarlo es decisión de quien lo pidió.

## 1. El estado del repositorio

```text
git status --short
git branch --show-current
git log --oneline <ramaBase>..HEAD
git worktree list
```

## 2. Las comprobaciones

Cada una termina en **limpio**, **hallazgo** o **no se pudo comprobar**, y el resumen final las
distingue. Lo que no se comprobó no se cuenta como limpio.

a) **Secretos.** Si `gitleaks` está disponible, sobre los cambios de la sesión. Si no, busca en el diff
   cadenas con forma de clave, tokens y contraseñas, y archivos `.env` añadidos. Un hallazgo aquí se
   arregla antes de cualquier otra cosa.

b) **Archivos sin trackear** que deberían estar ignorados o commiteados.

c) **Ramas locales mergeadas sin borrar** y worktrees cuya rama ya se mergeó.

d) **El CI del último push**, si hay remoto y CI.

e) **La verificación** de `superdev.json`, si hubo cambios de código desde la última vez que pasó.

f) **Los ADR aceptados no se editan.** Si `adr` es `true`: `git diff <ramaBase>...HEAD --stat --
   docs/adr/` y, por cada archivo tocado cuyo estado era «aceptada», comprueba que el único cambio sea
   marcarlo como sustituido.

g) **Decisiones sin registrar.** Repasa la sesión: lo que quien decide dijo que está claro y no está en
   `decisiones.md` ni en un ADR. Lo que solo se discutió no se registra: se anota «en discusión».

h) **Coherencia.** Los archivos que citan `AGENTS.md`, `estado.md` y `deuda.md` existen; un número
   escrito en dos sitios dice lo mismo en los dos.

## 3. Refrescar la memoria

Por cada entrada de `deuda.md` y de `decisiones.md` que la sesión tocó o que menciona algo que cambió,
elige una salida:

| Salida | Cuándo |
|---|---|
| **Conservar** | Sigue siendo verdad |
| **Actualizar** | Sigue viva, pero algo cambió: una fecha, un dueño, el disparador |
| **Consolidar** | Dos entradas dicen lo mismo |
| **Reemplazar** | La decisión cambió: la vieja baja a «Cerradas» con su puntero a la nueva |
| **Saldar** | Se resolvió: baja a «Saldada» o «Cerradas» con su puntero |

Que algo no se pueda verificar no lo hace falso, y la antigüedad sola no lo hace obsoleto. Antes de
dar algo por saldado, comprueba que el problema ya no esté vivo.

## 4. Tropiezos

Si en la sesión un error de herramienta costó tiempo y quedó resuelto y comprobado, regístralo con
`registrar-tropiezo`. Lo que no quedó resuelto va a `deuda.md`, no a los tropiezos.

## 5. La bitácora

Añade **arriba** de `.superdev/bitacora.md` una entrada con la forma que trae el propio archivo:
fecha, título, **agente**, rama, estado, entorno, lo hecho con su evidencia, decisiones, descartado,
**comprobado y limpio** frente a **nunca comprobado**, siguiente paso, riesgos y cabos sueltos.

## 6. El estado

**Reescribe entero** `.superdev/estado.md`: dónde está el proyecto ahora y el siguiente paso. Si pasa
de una pantalla, algo se está acumulando: muévelo a `decisiones.md` o a `deuda.md`.

## 7. El resumen

A quien pidió el cierre, breve:

- **Qué se hizo**, en dos o tres viñetas.
- **Comprobado y limpio** y **no se pudo comprobar**, por separado.
- **Lo que queda sin commitear**, si queda.
- **El siguiente paso.**
