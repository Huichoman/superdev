#!/usr/bin/env node
/**
 * El hook de superdev, uno solo para Claude Code y para Antigravity. Lee el evento por stdin, sabe de
 * qué agente viene por la forma de sus campos y contesta en el formato de ese agente.
 *
 * - **PreToolUse** sobre un comando de shell: si el comando commitea o pushea, pide confirmación. Es la
 *   regla «nada se commitea ni se pushea sin pedirlo» hecha mecánica: un recordatorio que el agente no
 *   puede olvidar, no una barrera de seguridad.
 * - **Stop**: anota en `.superdev/actividad.log` quién trabajó, cuándo y en qué rama, para que la
 *   siguiente sesión sepa de dónde viene aunque nadie haya cerrado.
 * - **SessionStart** (solo Claude Code): recuerda que la memoria del proyecto está en `.superdev/`.
 *
 * Nunca rompe la sesión: ante cualquier error termina con 0 y sin opinión. En los dos agentes un hook
 * que no decide deja pasar la acción, así que fallar aquí equivale a no tener el hook, no a bloquear.
 */

import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MINUTOS_SIN_REPETIR = 30;
const MOTIVO_DE_GIT =
  "superdev: commitear o pushear se hace solo cuando se pidió. Confirma si esta vez sí se pidió.";

export function normalizar(entrada) {
  if (typeof entrada?.hook_event_name === "string") {
    return {
      agente: "claude",
      evento: entrada.hook_event_name,
      herramienta: entrada.tool_name ?? null,
      comando: entrada.tool_input?.command ?? null,
      cwd: entrada.cwd ?? null,
    };
  }
  if (typeof entrada?.hookEventName === "string") {
    const argumentos = entrada.toolCall?.args ?? {};
    return {
      agente: "antigravity",
      evento: entrada.hookEventName,
      herramienta: entrada.toolCall?.name ?? null,
      comando: argumentos.command ?? argumentos.CommandLine ?? argumentos.commandLine ?? null,
      cwd: entrada.cwd ?? entrada.workspacePaths?.[0] ?? null,
    };
  }
  return null;
}

export function esComandoDeShell(agente, herramienta) {
  if (agente === "claude") return herramienta === "Bash" || herramienta === "PowerShell";
  if (agente === "antigravity") return herramienta === "run_command";
  return false;
}

/** Opciones de git que llevan su valor en el token siguiente: `git -C <ruta> commit`. */
const OPCIONES_CON_VALOR = new Set(["-C", "-c", "--git-dir", "--work-tree", "--namespace"]);

export function publicaEnGit(comando) {
  for (const segmento of comando.split(/&&|\|\||;|\||\n/)) {
    const tokens = segmento.match(/"[^"]*"|'[^']*'|\S+/g) ?? [];
    let i = 0;
    while (i < tokens.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(tokens[i])) i++;
    if (tokens[i] !== "git") continue;
    i++;
    while (i < tokens.length && tokens[i].startsWith("-")) {
      i += OPCIONES_CON_VALOR.has(tokens[i]) ? 2 : 1;
    }
    if (tokens[i] === "commit" || tokens[i] === "push") return true;
  }
  return false;
}

export function respuesta(agente, evento, { pedir = false, motivo = MOTIVO_DE_GIT, contexto } = {}) {
  if (agente === "claude") {
    if (evento === "PreToolUse" && pedir) {
      return {
        hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: motivo },
      };
    }
    if (evento === "SessionStart" && contexto) {
      return { hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: contexto } };
    }
    return null;
  }
  if (agente === "antigravity") {
    if (evento === "PreToolUse" && pedir) return { decision: "ask", reason: motivo };
    return {};
  }
  return null;
}

export function lineaDeActividad({ fecha, agente, rama }) {
  return `${fecha.toISOString()}\t${agente}\t${rama}`;
}

export function debeAnotar(ultimaLinea, { agente, rama, fecha }) {
  if (!ultimaLinea) return true;
  const [cuando, agenteAnterior, ramaAnterior] = ultimaLinea.split("\t");
  if (agenteAnterior !== agente || ramaAnterior !== rama) return true;
  return fecha.getTime() - new Date(cuando).getTime() >= MINUTOS_SIN_REPETIR * 60_000;
}

// ── Lo que toca el disco y git ────────────────────────────────────────────────────────────────────

function raizDelRepositorio(cwd) {
  return execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
}

/** `symbolic-ref` funciona en un repositorio sin commits, donde `rev-parse --abbrev-ref` falla. */
function ramaActual(cwd) {
  const opciones = { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] };
  try {
    return execFileSync("git", ["symbolic-ref", "--short", "HEAD"], opciones).trim();
  } catch {
    return `sin-rama@${execFileSync("git", ["rev-parse", "--short", "HEAD"], opciones).trim()}`;
  }
}

/** Si el proyecto no usa superdev (no tiene `.superdev/`), el hook no hace nada. */
function carpetaDeMemoria(cwd) {
  const carpeta = join(raizDelRepositorio(cwd), ".superdev");
  return existsSync(carpeta) ? carpeta : null;
}

function anotarActividad(evento) {
  const memoria = carpetaDeMemoria(evento.cwd);
  if (memoria === null) return;
  const archivo = join(memoria, "actividad.log");
  const nueva = { fecha: new Date(), agente: evento.agente, rama: ramaActual(evento.cwd) };
  const ultima = existsSync(archivo) ? readFileSync(archivo, "utf8").trimEnd().split("\n").at(-1) : undefined;
  if (debeAnotar(ultima, nueva)) appendFileSync(archivo, `${lineaDeActividad(nueva)}\n`);
}

function decidir(evento) {
  if (evento.evento === "PreToolUse" && esComandoDeShell(evento.agente, evento.herramienta) && evento.comando) {
    return respuesta(evento.agente, "PreToolUse", { pedir: publicaEnGit(evento.comando) });
  }
  if (evento.evento === "Stop") {
    anotarActividad(evento);
    return respuesta(evento.agente, "Stop");
  }
  if (evento.evento === "SessionStart" && carpetaDeMemoria(evento.cwd) !== null) {
    return respuesta(evento.agente, "SessionStart", {
      contexto:
        "Este proyecto usa superdev: el método está en AGENTS.md y la memoria del proyecto en .superdev/ " +
        "(estado, decisiones, deuda, entorno y bitácora). La sesión se retoma con la skill session-resume.",
    });
  }
  return respuesta(evento.agente, evento.evento);
}

function leerStdin() {
  try {
    return readFileSync(0, "utf8");
  } catch {
    return "";
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let agente = null;
  try {
    const evento = normalizar(JSON.parse(leerStdin() || "{}"));
    agente = evento?.agente ?? null;
    const salida = evento === null ? null : decidir({ ...evento, cwd: evento.cwd ?? process.cwd() });
    if (salida !== null) process.stdout.write(JSON.stringify(salida));
  } catch {
    if (agente === "antigravity") process.stdout.write("{}");
  }
  process.exitCode = 0;
}
