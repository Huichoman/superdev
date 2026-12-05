#!/usr/bin/env node
/**
 * Un worktree por tarea, con sus puertos y lo que git no trae, para trabajar varias a la vez.
 *
 *     node tools/worktree.mjs crear <tema> [--id <id>] [--tipo feat|fix|chore|docs]
 *     node tools/worktree.mjs quitar <tema> [--borrar-rama] [--sin-mergear] [--confirmar]
 *     node tools/worktree.mjs lista
 *
 * El worktree va en una carpeta hermana del repositorio, `../<repo>-<tema>`: dentro del repositorio,
 * las herramientas que recorren carpetas (tests, linters, el propio agente) verían dos copias del
 * código. La configuración sale de `superdev.json` → `worktree`:
 *
 * - `copiar`: archivos que git no trae porque están ignorados (los `.env`). Se copian si existen.
 * - `puertos`: por archivo, las variables de puerto y su valor base. Cada worktree recibe un bloque y
 *   sus puertos se desplazan `pasoDePuertos × bloque`, para que dos worktrees levantados a la vez no
 *   choquen.
 * - `alCrear` / `alQuitar`: comandos que corren dentro del worktree, con los marcadores {tema},
 *   {rama}, {bloque}, {carpeta} y {raiz}. Aquí va lo propio del stack: instalar dependencias, crear
 *   una base propia, aplicar migraciones, borrarla al quitar.
 *
 * `quitar` sin `--confirmar` solo dice lo que haría y qué lo impide. Se niega si se lanza desde
 * dentro del worktree, si tiene cambios sin commitear, si un puerto de su bloque escucha —un proceso
 * vivo deja la carpeta a medias— o si su rama no está mergeada en la rama base; `--sin-mergear` salta
 * esa última guarda y entonces la rama no se borra. Nunca usa `--force`: si git se niega, se ve por
 * qué y decide una persona. Solo borra la rama que `crear` registró para ese tema.
 */

import { execFileSync, execSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { connect } from "node:net";
import { basename, dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const TIPOS = ["feat", "fix", "chore", "docs"];
const TEMA_VALIDO = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function nombreDeRama({ tipo = "feat", tema, id, prefijo }) {
  if (!TIPOS.includes(tipo)) {
    throw new Error(`El tipo «${tipo}» no existe. Usa uno de: ${TIPOS.join(", ")}.`);
  }
  if (!TEMA_VALIDO.test(tema ?? "")) {
    throw new Error(`El tema «${tema}» tiene que ir en minúsculas y con guiones, como «login-con-google».`);
  }
  if (id === undefined || id === null || id === "") return `${tipo}/${tema}`;
  return `${tipo}/${prefijo ?? ""}${id}-${tema}`;
}

export function carpetaDelWorktree(raiz, tema) {
  return join(dirname(raiz), `${basename(raiz)}-${tema}`);
}

export function siguienteBloque(registro) {
  const usados = new Set(Object.values(registro).map((entrada) => entrada.bloque));
  let bloque = 1;
  while (usados.has(bloque)) bloque++;
  return bloque;
}

export function puertosDelBloque(puertos, bloque, paso) {
  const resultado = {};
  for (const [archivo, variables] of Object.entries(puertos)) {
    resultado[archivo] = {};
    for (const [nombre, base] of Object.entries(variables)) {
      resultado[archivo][nombre] = Number(base) + bloque * paso;
    }
  }
  return resultado;
}

export function conVariables(texto, valores) {
  const pendientes = new Map(Object.entries(valores));
  const lineas = texto === "" ? [] : texto.replace(/\n$/, "").split("\n");
  const nuevas = lineas.map((linea) => {
    const nombre = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=/.exec(linea)?.[1];
    if (nombre === undefined || !pendientes.has(nombre)) return linea;
    const valor = pendientes.get(nombre);
    pendientes.delete(nombre);
    return `${nombre}=${valor}`;
  });
  for (const [nombre, valor] of pendientes) nuevas.push(`${nombre}=${valor}`);
  return `${nuevas.join("\n")}\n`;
}

export function sustituir(comando, contexto) {
  return comando.replace(/\{([a-zA-Z]+)\}/g, (marca, nombre) => {
    if (!(nombre in contexto)) {
      throw new Error(
        `El comando «${comando}» usa ${marca}, que no existe. Marcadores: {tema}, {rama}, {bloque}, {carpeta}, {raiz}.`,
      );
    }
    return String(contexto[nombre]);
  });
}

export function impedimentosDeQuitar({ dentro, cambios, puertosVivos, mergeada, sinMergear }) {
  const impedimentos = [];
  if (dentro) impedimentos.push("Se lanzó desde dentro del worktree: sal a la carpeta principal y repite.");
  if (cambios.length > 0) {
    impedimentos.push(`El worktree tiene cambios sin commitear:\n  ${cambios.join("\n  ")}`);
  }
  if (puertosVivos.length > 0) {
    impedimentos.push(`Hay procesos escuchando en los puertos ${puertosVivos.join(", ")}: páralos antes de quitarlo.`);
  }
  if (!mergeada && !sinMergear) {
    impedimentos.push(
      "La rama no está mergeada en la rama base. Si es a propósito, repite con --sin-mergear (la rama no se borrará).",
    );
  }
  return impedimentos;
}

export function esWorktreeAnidado(gitDir, commonDir) {
  return resolve(gitDir) !== resolve(commonDir);
}

// ── Lo que toca el disco, git y la red ────────────────────────────────────────────────────────────

function git(argumentos, cwd) {
  return execFileSync("git", argumentos, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

function intentarGit(argumentos, cwd) {
  try {
    return { ok: true, salida: git(argumentos, cwd) };
  } catch (error) {
    return { ok: false, salida: String(error.stderr ?? error.message).trim() };
  }
}

function raizPrincipal(cwd) {
  return dirname(resolve(cwd, git(["rev-parse", "--git-common-dir"], cwd)));
}

function leerConfiguracion(raiz) {
  const ruta = join(raiz, "superdev.json");
  if (!existsSync(ruta)) throw new Error(`No encuentro ${ruta}. Corre antes iniciar-proyecto.`);
  const config = JSON.parse(readFileSync(ruta, "utf8"));
  return {
    ramaBase: config.ramaBase ?? "main",
    prefijo: config.prefijoDeTareas ?? null,
    copiar: config.worktree?.copiar ?? [],
    puertos: config.worktree?.puertos ?? {},
    paso: config.worktree?.pasoDePuertos ?? 10,
    alCrear: config.worktree?.alCrear ?? [],
    alQuitar: config.worktree?.alQuitar ?? [],
  };
}

function rutaDelRegistro(raiz) {
  return join(raiz, ".superdev", "worktrees.json");
}

function leerRegistro(raiz) {
  const ruta = rutaDelRegistro(raiz);
  return existsSync(ruta) ? JSON.parse(readFileSync(ruta, "utf8")) : {};
}

function guardarRegistro(raiz, registro) {
  mkdirSync(join(raiz, ".superdev"), { recursive: true });
  writeFileSync(rutaDelRegistro(raiz), `${JSON.stringify(registro, null, 2)}\n`);
}

function puertoEscucha(puerto) {
  return new Promise((listo) => {
    const socket = connect({ host: "127.0.0.1", port: puerto });
    socket.setTimeout(500);
    socket.once("connect", () => {
      socket.destroy();
      listo(true);
    });
    socket.once("timeout", () => {
      socket.destroy();
      listo(false);
    });
    socket.once("error", () => listo(false));
  });
}

function correr(comandos, contexto, cwd) {
  for (const plantilla of comandos) {
    const comando = sustituir(plantilla, contexto);
    console.log(`   $ ${comando}`);
    execSync(comando, { cwd, stdio: "inherit" });
  }
}

/** Para que Claude Code trabaje en la carpeta hermana sin pedir permiso por cada archivo. */
function permisoDeClaude(raiz, carpeta, poner) {
  if (!existsSync(join(raiz, ".claude"))) return;
  const ruta = join(raiz, ".claude", "settings.local.json");
  const ajustes = existsSync(ruta) ? JSON.parse(readFileSync(ruta, "utf8")) : {};
  const actuales = new Set(ajustes.permissions?.additionalDirectories ?? []);
  if (poner) actuales.add(carpeta);
  else actuales.delete(carpeta);
  ajustes.permissions = { ...(ajustes.permissions ?? {}), additionalDirectories: [...actuales] };
  writeFileSync(ruta, `${JSON.stringify(ajustes, null, 2)}\n`);
}

function opciones(argumentos) {
  const resultado = { sueltos: [] };
  for (let i = 0; i < argumentos.length; i++) {
    const actual = argumentos[i];
    if (!actual.startsWith("--")) {
      resultado.sueltos.push(actual);
      continue;
    }
    const nombre = actual.slice(2);
    const siguiente = argumentos[i + 1];
    if (["id", "tipo"].includes(nombre) && siguiente !== undefined && !siguiente.startsWith("--")) {
      resultado[nombre] = siguiente;
      i++;
    } else {
      resultado[nombre] = true;
    }
  }
  return resultado;
}

async function crear(tema, op) {
  const cwd = process.cwd();
  const gitDir = resolve(cwd, git(["rev-parse", "--git-dir"], cwd));
  const comun = resolve(cwd, git(["rev-parse", "--git-common-dir"], cwd));
  if (esWorktreeAnidado(gitDir, comun)) {
    throw new Error("Estás dentro de un worktree. Crea los worktrees desde la carpeta principal del repositorio.");
  }
  const raiz = raizPrincipal(cwd);
  const config = leerConfiguracion(raiz);
  const rama = nombreDeRama({ tipo: op.tipo ?? "feat", tema, id: op.id, prefijo: config.prefijo });
  const carpeta = carpetaDelWorktree(raiz, tema);
  const registro = leerRegistro(raiz);
  if (registro[tema] !== undefined || existsSync(carpeta)) {
    throw new Error(`Ya existe un worktree para «${tema}» (${carpeta}). Usa otro tema o quítalo antes.`);
  }
  if (intentarGit(["rev-parse", "--verify", `refs/heads/${rama}`], raiz).ok) {
    throw new Error(`La rama ${rama} ya existe. Una rama vive en un solo worktree.`);
  }

  const remota = intentarGit(["fetch", "origin", config.ramaBase], raiz).ok;
  const origen = remota ? `origin/${config.ramaBase}` : config.ramaBase;
  const bloque = siguienteBloque(registro);
  console.log(`── crear ${tema}\n   rama ${rama} desde ${origen}\n   carpeta ${carpeta}\n   bloque de puertos ${bloque}`);
  git(["worktree", "add", "-b", rama, carpeta, origen], raiz);

  for (const archivo of config.copiar) {
    const desde = join(raiz, archivo);
    if (!existsSync(desde)) continue;
    mkdirSync(dirname(join(carpeta, archivo)), { recursive: true });
    copyFileSync(desde, join(carpeta, archivo));
    console.log(`   copiado ${archivo}`);
  }
  for (const [archivo, valores] of Object.entries(puertosDelBloque(config.puertos, bloque, config.paso))) {
    const ruta = join(carpeta, archivo);
    const antes = existsSync(ruta) ? readFileSync(ruta, "utf8") : "";
    mkdirSync(dirname(ruta), { recursive: true });
    writeFileSync(ruta, conVariables(antes, valores));
    console.log(`   ${archivo}: ${Object.entries(valores).map(([n, v]) => `${n}=${v}`).join(" ")}`);
  }

  registro[tema] = { rama, carpeta, bloque, creadoEn: new Date().toISOString() };
  guardarRegistro(raiz, registro);
  permisoDeClaude(raiz, carpeta, true);
  correr(config.alCrear, { tema, rama, bloque, carpeta, raiz }, carpeta);
  console.log(`✓ worktree listo en ${carpeta}`);
}

async function quitar(tema, op) {
  const cwd = process.cwd();
  const raiz = raizPrincipal(cwd);
  const config = leerConfiguracion(raiz);
  const registro = leerRegistro(raiz);
  const entrada = registro[tema];
  if (entrada === undefined) {
    throw new Error(`No hay ningún worktree registrado con el tema «${tema}». \`lista\` muestra los que hay.`);
  }
  const { rama, carpeta, bloque } = entrada;
  const rel = relative(carpeta, cwd);
  const dentro = rel === "" || (!rel.startsWith("..") && !isAbsolute(rel));
  const estado = existsSync(carpeta)
    ? intentarGit(["status", "--porcelain", "-uall"], carpeta)
    : { ok: true, salida: "" };
  const cambios = estado.salida === "" ? [] : estado.salida.split("\n");
  const puertos = Object.values(puertosDelBloque(config.puertos, bloque, config.paso)).flatMap(Object.values);
  const puertosVivos = [];
  for (const puerto of puertos) if (await puertoEscucha(puerto)) puertosVivos.push(puerto);
  intentarGit(["fetch", "origin", config.ramaBase], raiz);
  const base = intentarGit(["rev-parse", "--verify", `origin/${config.ramaBase}`], raiz).ok
    ? `origin/${config.ramaBase}`
    : config.ramaBase;
  const mergeada = intentarGit(["merge-base", "--is-ancestor", rama, base], raiz).ok;
  const sinMergear = op["sin-mergear"] === true;
  const impedimentos = impedimentosDeQuitar({ dentro, cambios, puertosVivos, mergeada, sinMergear });
  const borrarRama = op["borrar-rama"] === true && mergeada;

  console.log(`── quitar ${tema}\n   carpeta ${carpeta}\n   rama ${rama} (${mergeada ? "mergeada" : "sin mergear"} en ${base})`);
  console.log(`   ${borrarRama ? "se borrará la rama" : "la rama se queda"}`);
  if (impedimentos.length > 0) {
    console.log(`\n✗ No se puede quitar:\n- ${impedimentos.join("\n- ")}`);
    process.exitCode = 1;
    return;
  }
  if (op.confirmar !== true) {
    console.log("\nNo se borró nada. Repite con --confirmar para hacerlo.");
    return;
  }
  correr(config.alQuitar, { tema, rama, bloque, carpeta, raiz }, existsSync(carpeta) ? carpeta : raiz);
  if (existsSync(carpeta)) {
    const quitado = intentarGit(["worktree", "remove", carpeta], raiz);
    if (!quitado.ok) {
      console.log(`\n✗ git se negó a quitar el worktree, y no se fuerza:\n${quitado.salida}`);
      process.exitCode = 1;
      return;
    }
  }
  if (borrarRama) {
    const borrada = intentarGit(["branch", "-d", rama], raiz);
    console.log(borrada.ok ? `   rama ${rama} borrada` : `   la rama no se borró: ${borrada.salida}`);
  }
  delete registro[tema];
  guardarRegistro(raiz, registro);
  permisoDeClaude(raiz, carpeta, false);
  console.log(`✓ worktree ${tema} quitado`);
}

function lista() {
  const registro = leerRegistro(raizPrincipal(process.cwd()));
  const temas = Object.entries(registro);
  if (temas.length === 0) {
    console.log("No hay worktrees registrados.");
    return;
  }
  for (const [tema, { rama, carpeta, bloque }] of temas) console.log(`${tema}\t${rama}\tbloque ${bloque}\t${carpeta}`);
}

async function principal(argumentos) {
  const [orden, ...resto] = argumentos;
  const op = opciones(resto);
  const tema = op.sueltos[0];
  if (orden === "crear" && tema) return crear(tema, op);
  if (orden === "quitar" && tema) return quitar(tema, op);
  if (orden === "lista") return lista();
  console.error(
    "Uso: node tools/worktree.mjs crear <tema> [--id <id>] [--tipo feat|fix|chore|docs]\n" +
      "     node tools/worktree.mjs quitar <tema> [--borrar-rama] [--sin-mergear] [--confirmar]\n" +
      "     node tools/worktree.mjs lista",
  );
  process.exitCode = 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  principal(process.argv.slice(2)).catch((error) => {
    console.error(`✗ ${error.message}`);
    process.exitCode = 1;
  });
}
