---
name: segunda-opinion
description: Asks the other coding agent for a second opinion on the current change — a blind review of the diff against its specification, or an attempt to break the implementation with tests in a separate worktree. Runs only if superdev.json turns it on. What comes back is classified and verified against the code before being believed.
disable-model-invocation: true
---

Pides una segunda opinión al otro agente, en el `idioma` de `superdev.json`.

## 0. ¿Se puede?

1. Lee `segundaOpinion` en `superdev.json`. **Si es `null`, para**: di que está apagada y que se
   enciende en ese archivo. Mandar código a otro proveedor es una decisión de quien es dueño del
   proyecto, no del agente.
2. Comprueba que el otro agente esté instalado y con sesión: `agy --version` o `claude --version`.
3. **Ningún secreto sale.** Revisa el diff que vas a mandar: si trae un `.env`, una clave o un token,
   para y dilo.

## 1. El modo

- **`revisar`** (por defecto): el otro agente lee el diff y la especificación, sin escribir nada, y
  busca qué está mal.
- **`romper`**: el otro agente escribe tests que intenten romper el cambio, en un worktree aparte.

## 2. El encargo

Crea `.superdev/segunda-opinion/<AAAA-MM-DD>-<tema>/` con:

- `diff.patch`: `git diff <ramaBase>...HEAD` más lo que esté sin commitear.
- `encargo.md`: la plantilla del modo, de la carpeta `prompts/` de esta skill, con sus marcadores
  llenos: la especificación (rutas, no resúmenes), el diff y qué se espera de vuelta.

**No pongas en el encargo tu conclusión** —ni «creo que está bien», ni dónde sospechas que falla—. Si
el revisor la conoce, te la devuelve confirmada.

## 3. Correrlo

Desde la raíz del proyecto (en `romper`, desde el worktree aparte, creado con
`node tools/worktree.mjs crear segunda-opinion-<tema> --tipo chore`):

| Otro agente | `revisar` | `romper` |
|---|---|---|
| `antigravity` | `agy -p "Lee <ruta>/encargo.md y sigue sus instrucciones." --output-format json` | lo mismo, desde el worktree |
| `claude` | `claude -p "Lee <ruta>/encargo.md y sigue sus instrucciones." --output-format json --permission-mode plan` | `claude -p "…" --output-format json --permission-mode acceptEdits --max-turns 30`, desde el worktree |

Si `superdev.json` trae `segundaOpinionModelo`, se añade `--model <modelo>`. Guarda la salida cruda en
`respuesta.json`.

**Comprueba que de verdad corrió.** En `agy`, el campo `status` debe ser `SUCCESS`, y la salida de
error no debe traer avisos de acciones rechazadas: en modo headless, lo que necesita aprobación se
rechaza en silencio y aun así termina con 0. En `claude`, el texto está en `result`. Si no corrió
bien, dilo y no inventes la opinión.

## 4. Lo que vuelve

**En `revisar`**, clasifica cada hallazgo:

| Clase | Qué es | Qué se hace |
|---|---|---|
| Contrato mal leído | El revisor entendió mal la especificación | Se descarta, y se anota si la especificación es ambigua |
| Accionable | Un defecto real | Se comprueba contra el código con `archivo:línea` antes de aceptarlo |
| Trade-off | Una alternativa razonable, no un defecto | Se lleva a quien decide si importa |
| Ruido | Estilo, gustos, lo que no aplica | Se descarta |

**En `romper`**, corre tú sus tests. Un test que falla **por la aserción** contra el comportamiento
especificado es un hallazgo real; uno que falla por compilar mal o por probar algo fuera de la
especificación, no.

A lo sumo **dos rondas** con el mismo cambio: más vueltas son teatro de revisión.

## 5. El informe

- Qué se mandó (rutas) y a qué agente.
- Los hallazgos **accionables y comprobados**, con `archivo:línea` y su escena.
- Los trade-offs que conviene decidir.
- Lo descartado, en una línea por clase.

Cuando termines, quita el worktree de `romper` si no hay nada que conservar.
