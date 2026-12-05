# superdev

Un flujo de trabajo para programar con agentes de código, empaquetado como plugin para **Claude Code** y
para **Antigravity** (`agy`). Es el mismo método con cualquiera de los dos: puedes trabajar hoy en la
mañana con uno y en la tarde con el otro, y el segundo retoma donde el primero se quedó.

El nombre resume las dos ideas del método: el trabajo pasa de una sesión a la siguiente como un
**relevo**, y nada se da por hecho sin **evidencia**.

## Qué trae

| Pieza | Qué hace |
|---|---|
| `/superdev:iniciar-proyecto` | Siembra un proyecto: `AGENTS.md` con el método, `CLAUDE.md` que lo importa, `superdev.json` con los parámetros, la memoria en `.superdev/`, `docs/tropiezos.md`, `docs/adr/` y la herramienta de worktrees |
| `/superdev:session-resume` | Retoma: lee la bitácora y la memoria, las contrasta con git, el CI y las herramientas, y da un briefing de forma fija |
| `/superdev:session-close` | Cierra: comprobaciones, refresco de la memoria, entrada de la bitácora y siguiente paso |
| `/superdev:registrar-tropiezo` | Escribe un error de herramienta ya resuelto, buscable por su síntoma literal |
| `/superdev:revision-de-adr` | Revisa un ADR contra el código y lo ya decidido antes de pedir su aprobación |
| `/superdev:segunda-opinion` | Pide al otro agente una revisión a ciegas de un cambio, o que intente romperlo con tests |
| Agente `implementador` | Implementa una tarea ya especificada en su worktree, prueba primero, y reporta con forma fija |
| Agente `revisor-de-redaccion` | Marca las muletillas de texto generado en lo que va a leer otra persona |
| Agente `cazador-de-fallos-silenciosos` | Busca errores que se tragan o que dejan un registro falso |
| Hooks | Piden confirmación antes de commitear o pushear, y anotan quién trabajó, cuándo y en qué rama |

## Instalación

### Claude Code

```text
/plugin marketplace add Huichoman/superdev
/plugin install superdev@superdev --scope local
```

`--scope local` lo activa solo en el proyecto donde lo instalas. Para tenerlo en todos, `--scope user`.

### Antigravity

```text
agy plugin install https://github.com/Huichoman/superdev
```

### Después, en cada proyecto

```text
/superdev:iniciar-proyecto
```

## El día a día

1. Al empezar, `session-resume`. El briefing dice qué quedó, qué no cuadra y cuál es el siguiente paso.
2. Cada tarea en su worktree: `node tools/worktree.mjs crear <tema>`.
3. Prueba primero: el test se ve fallar por la aserción antes de escribir el código.
4. Al terminar, `session-close`. Deja la bitácora lista para quien siga, sea el mismo agente u otro.

Las reglas completas viven en el `AGENTS.md` que siembra `iniciar-proyecto`.

## Parámetros

`superdev.json`, en la raíz de cada proyecto:

| Campo | Para qué |
|---|---|
| `idioma` | Idioma de lo que el agente escribe: documentos, commits, mensajes |
| `agentePrincipal` | `claude` o `antigravity` |
| `segundaOpinion` | El otro agente (`claude` o `antigravity`), o `null` para apagarla. Apagada por defecto: mandar código a otro proveedor lo decide el dueño del proyecto |
| `segundaOpinionModelo` | El modelo que usa el otro agente, o `null` para el suyo por defecto |
| `verificacion` | El comando que deja todo en verde (build, lint, tests) |
| `alRetomar` | Comandos rápidos que prueban que el proyecto arranca, para correr al retomar |
| `ramaBase` | La rama de la que salen y a la que vuelven las ramas de trabajo |
| `prefijoDeTareas` | Cómo se nombra una tarea en ramas y commits, o `null` |
| `adr` | Si el proyecto registra decisiones como ADR |
| `worktree` | Archivos que copiar, puertos y comandos al crear y quitar un worktree |

## Licencia

MIT. Las ideas que se tomaron de otros proyectos están en [CREDITOS.md](CREDITOS.md).
