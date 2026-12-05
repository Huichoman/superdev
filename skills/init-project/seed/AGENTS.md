# Método de trabajo

Este proyecto trabaja con el método **superdev**. Vale igual para cualquier agente de código —Claude
Code, Antigravity u otro—: las reglas son estas y la memoria vive en archivos del proyecto, no en la de
ningún agente.

**Los parámetros del proyecto están en [`superdev.json`](superdev.json)**: idioma, comando de
verificación, rama base, prefijo de tareas, si hay ADR, el agente principal y la segunda opinión.
**Todo lo que escribas para personas —documentos, commits, PR, mensajes— va en el `idioma` de ese
archivo.** La jerga técnica no se traduce.

---

## 1. La memoria del proyecto

**La memoria es `.superdev/`, y solo ella.** Si tu agente tiene una memoria propia, no es la fuente:
lo que importa entre sesiones se escribe aquí, para que lo lea quien siga, sea el mismo agente u otro.

| Archivo | Qué guarda | Cómo se escribe |
|---|---|---|
| `estado.md` | Dónde está el proyecto ahora y cuál es el siguiente paso | Se reescribe entero en cada cierre. Si pasa de una pantalla, algo se está acumulando |
| `decisiones.md` | Las decisiones de producto y diseño que todavía condicionan trabajo, con quién y cuándo | Nada se borra: lo ejecutado baja a «Cerradas» con su puntero |
| `deuda.md` | Lo pendiente, con **su disparador** —el momento en que deja de poder esperar— y **de quién depende** | Lo saldado baja con su puntero |
| `entorno.md` | Cómo se levanta el proyecto en local y los tropiezos de esta máquina | Se corrige, no se acumula |
| `bitacora.md` | Una entrada por sesión, la más nueva arriba | La escribe `session-close` |
| `actividad.log` | Quién trabajó, cuándo y en qué rama | Lo escribe un hook, no se edita |

`.superdev/` no se versiona: es memoria de trabajo, no documentación del producto.

**No se registra lo que se discute.** Un «creo que sí» queda como «en discusión» y se registra cuando
quien decide dice que está claro.

## 2. Retomar y cerrar

- **Al empezar, `session-resume`.** Lee la memoria y la contrasta con la realidad —git, el CI, las
  herramientas—: lo que dice la bitácora es una hipótesis hasta comprobarlo.
- **Al terminar, `session-close`.** Comprueba, refresca la memoria y deja la entrada de la bitácora
  lista para quien siga.

## 3. Antes de empezar una tarea

1. **Lee los tropiezos de las herramientas que vas a tocar** en [`docs/tropiezos.md`](docs/tropiezos.md),
   antes de empezar y no al tropezar. Antes de subir una rama, los de git y del barrido de secretos.
2. **La documentación actualizada de cada librería antes de usarla**: la oficial, o una herramienta que
   la sirva al día. No la que recuerdas. Que algo funcione al ejecutarlo prueba que ese camino sirve,
   no que sea el camino.
3. **Lee cómo se hace ya en ese archivo y copia el patrón.** Si hay cinco elementos parecidos, el sexto
   es idéntico. No uses una función sin abrir antes su definición.
4. **Una tarea, una rama, un worktree** (§6).

## 4. Prueba primero

**El test de una regla se ve fallar antes de escribir el código que la cumple.** Se escribe, se corre y
falla **por la aserción** —no por un error de compilación ni por un import que falta—. Si pasa sin el
cambio, no prueba nada y se corrige antes de seguir. Después, el cambio mínimo y el verde.

| Situación | Qué evidencia vale |
|---|---|
| Regla nueva | Test nuevo, rojo por la aserción y después verde |
| Comportamiento que ya existe y el cambio toca | Test que pruebe que sigue igual, verde antes y después |
| Código sin tests que hay que cambiar | Primero un test de caracterización que fije lo que hace hoy |
| Un test que ya fallaba antes de tocar nada | Se dice, y no se cuenta como rojo del cambio |
| Documentación, configuración, textos y estilos sin comportamiento, acabado visual | Excepción dicha con su razón, verificada de otra manera: leyendo, en el navegador, con el comando que la usa |

Y una pregunta en cada cambio con efectos: **si esto falla a la mitad, ¿qué estado deja?** Un registro
de éxito escrito antes del efecto, o un efecto sin su registro, es un defecto aunque los tests pasen.

## 5. Verificar antes de afirmar

- **Un cambio se cierra diciendo qué se esperaba y qué se obtuvo**, con la salida que lo respalda.
  «Debería funcionar» es una hipótesis con tono de resultado.
- **Se distingue lo comprobado y limpio de lo nunca comprobado.** Lo que no se verificó se dice.
- **El estado de un servicio externo, de un entorno o de lo que hizo un subagente no se afirma desde la
  memoria**: se comprueba en la fuente o se dice que no se comprobó.
- **Tres intentos sin progreso significan que la hipótesis está mal.** Se para, se escribe qué se
  descartó y qué se aprendió, y se replantea:

| Si pasa esto | Probablemente |
|---|---|
| Cada hipótesis apunta a un subsistema distinto | No entiendes todavía el flujo: trázalo de punta a punta antes de otra hipótesis |
| La evidencia se contradice | Estás mirando dos cosas distintas: otro proceso, otra versión, otra caché |
| Pasa en local y falla en el CI, o al revés | Es el entorno, no el código: versiones, variables, orden, reloj |
| El arreglo funciona pero tu predicción era otra | No sabes por qué funciona: todavía no está arreglado |

Una buena hipótesis predice algo que todavía no has mirado. Cambiar cosas al azar hasta que pase no es
depurar.

## 6. Git y worktrees

- **Nada se commitea ni se pushea sin pedirlo.** El trabajo se deja listo; publicarlo es una decisión
  aparte de quien lo pidió.
- **Ramas:** `tipo/<id>-<tema>` con el `prefijoDeTareas` de `superdev.json`, o `tipo/<tema>` si no hay.
  Tipos: `feat`, `fix`, `chore`, `docs`. Salen de `ramaBase` y vuelven a ella por PR.
- **Un worktree por tarea**, en una carpeta hermana del repositorio: `node tools/worktree.mjs crear
  <tema>`. Le da sus puertos y copia lo que git no trae. `quitar` solo dice lo que borraría hasta que
  se le pasa `--confirmar`, y se niega con cambios sin commitear o procesos vivos.
- **Una rama vive en un solo worktree, y dos agentes nunca trabajan en la misma carpeta a la vez.**
- **Un secreto de prueba se arma al correr** a partir de partes legibles, nunca como literal con forma
  de clave: el barrido de secretos no distingue uno de prueba de uno real.
- **Un PR no está listo hasta ver su CI terminado.** La verificación local no corre todo lo que corre
  el CI.

## 7. Decisiones

- **La prueba para distinguir una regla de negocio de una decisión de arquitectura:** *si cambiaras de
  lenguaje, de nube y de herramientas, ¿sigue siendo verdad?* Si sí, es una regla de negocio: se
  especifica con ejemplos y vive en el código con sus tests. Si no, es una decisión de arquitectura.
- **Si `adr` es `true` en `superdev.json`, las decisiones de arquitectura van en `docs/adr/`.** Un ADR
  aceptado no se edita: se sustituye por otro que lo dice.
- **Una regla de negocio se escribe una sola vez.** Dos copias divergen, y una tabla de ejemplos
  duplicada diverge igual, solo que en silencio.
- **Un número se escribe en un solo sitio.** En dos, envejece en el segundo.

## 8. Delegar

- **Se delega por una razón, no por tamaño.** Lo que se entiende en unas tres lecturas se hace en línea.
- **Una tarea con decisiones abiertas no se delega**: se resuelve con quien decide.
- **El agente `implementador`** recibe una tarea ya especificada y su worktree, y devuelve un reporte de
  forma fija. **Los revisores** (`revisor-de-redaccion`, `cazador-de-fallos-silenciosos`) son de solo
  lectura: marcan, no corrigen.
- **Lo que hace la sesión principal con cada estado del implementador:**

| Estado | Qué se hace |
|---|---|
| `terminado` | Se revisa el diff y la evidencia de `.superdev/reportes/` antes de darlo por bueno |
| `terminado-con-dudas` | Igual, y las dudas se resuelven antes de publicar |
| `necesita-contexto` | Se le da lo que pide y se relanza |
| `necesita-decision` | Se lleva la pregunta a quien decide, con su escena; no se decide por él |
| `bloqueado` | Se diagnostica la causa. Nunca se relanza igual esperando otro resultado |

- **A un revisor se le da el material, no tu conclusión.** Si le das la conclusión, te la devuelve
  confirmada.
- **Lo que vuelve de un subagente o de otro agente se verifica** antes de darlo por bueno.
- **La segunda opinión del otro agente** (`segunda-opinion`) solo corre si `superdev.json` la enciende.

## 9. Código

- **Un comentario explica por qué, no qué.** El qué lo dice el código; si no lo dice, se arregla el
  nombre. Un comentario que repite el código empieza a mentir en cuanto el código cambia.
- **Nada de secretos en el repositorio.** Las credenciales viven en variables de entorno.

## 10. Comunicación

- **Una pregunta a quien decide abre con la escena real** —quién hace qué y qué pasa— y termina con tu
  recomendación. Se recomienda una opción; no se presenta un catálogo.
- **Se discute antes de redactar** un documento para otros.
- **Lo que sale a otras personas se escribe en un archivo, se revisa y se envía en un paso aparte.**
- **Un texto para otros se escribe para ellos**: su vocabulario, su nivel de detalle. Sin remates, sin
  resumen al final, sin adjetivos de intensidad.
