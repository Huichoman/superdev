import { test } from "node:test";
import assert from "node:assert/strict";

import {
  normalizar,
  esComandoDeShell,
  publicaEnGit,
  respuesta,
  lineaDeActividad,
  debeAnotar,
} from "../scripts/hooks/superdev-hook.mjs";

test("la entrada de Claude Code se reconoce por sus campos en snake_case", () => {
  const entrada = {
    hook_event_name: "PreToolUse",
    tool_name: "Bash",
    tool_input: { command: "git commit -m x" },
    cwd: "/r",
  };
  assert.deepEqual(normalizar(entrada), {
    agente: "claude", evento: "PreToolUse", herramienta: "Bash", comando: "git commit -m x", cwd: "/r",
  });
});

test("la entrada de Antigravity se reconoce por sus campos en camelCase", () => {
  const entrada = {
    hookEventName: "PreToolUse",
    toolCall: { id: "1", name: "run_command", args: { command: "git push" } },
    workspacePaths: ["/w"],
  };
  assert.deepEqual(normalizar(entrada), {
    agente: "antigravity", evento: "PreToolUse", herramienta: "run_command", comando: "git push", cwd: "/w",
  });
});

test("una entrada que no es de ninguno de los dos devuelve null", () => {
  assert.equal(normalizar({ algo: 1 }), null);
});

test("las herramientas de shell son Bash y PowerShell en Claude y run_command en Antigravity", () => {
  assert.equal(esComandoDeShell("claude", "Bash"), true);
  assert.equal(esComandoDeShell("claude", "PowerShell"), true);
  assert.equal(esComandoDeShell("claude", "Edit"), false);
  assert.equal(esComandoDeShell("antigravity", "run_command"), true);
  assert.equal(esComandoDeShell("antigravity", "write_file"), false);
});

test("commit y push se reconocen aunque lleven opciones de git delante o vayan encadenados", () => {
  assert.equal(publicaEnGit("git commit -m 'x'"), true);
  assert.equal(publicaEnGit("git -C ../otro push origin main"), true);
  assert.equal(publicaEnGit("pnpm test && git push"), true);
  assert.equal(publicaEnGit("git -c user.name=x commit --amend"), true);
});

test("lo que solo lee o menciona commit no pide confirmación", () => {
  assert.equal(publicaEnGit("git log --grep commit"), false);
  assert.equal(publicaEnGit("git status"), false);
  assert.equal(publicaEnGit("echo 'git commit'"), false);
  assert.equal(publicaEnGit("gh pr view 12"), false);
});

test("pedir confirmación en Claude usa permissionDecision ask dentro de hookSpecificOutput", () => {
  assert.deepEqual(respuesta("claude", "PreToolUse", { pedir: true, motivo: "m" }), {
    hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: "m" },
  });
});

test("pedir confirmación en Antigravity usa decision ask", () => {
  assert.deepEqual(respuesta("antigravity", "PreToolUse", { pedir: true, motivo: "m" }), { decision: "ask", reason: "m" });
});

test("sin nada que decir, Claude no escribe nada y Antigravity escribe un objeto vacío", () => {
  assert.equal(respuesta("claude", "Stop", {}), null);
  assert.deepEqual(respuesta("antigravity", "Stop", {}), {});
});

test("el contexto de inicio de sesión de Claude va en additionalContext", () => {
  assert.deepEqual(respuesta("claude", "SessionStart", { contexto: "c" }), {
    hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: "c" },
  });
});

test("la línea de actividad lleva fecha ISO, agente y rama separados por tabuladores", () => {
  assert.equal(
    lineaDeActividad({ fecha: new Date("2026-12-05T10:00:00Z"), agente: "claude", rama: "main" }),
    "2026-12-05T10:00:00.000Z\tclaude\tmain",
  );
});

test("no se anota otra línea si el mismo agente sigue en la misma rama hace menos de 30 minutos", () => {
  const ahora = new Date("2026-12-05T10:20:00Z");
  assert.equal(debeAnotar("2026-12-05T10:00:00.000Z\tclaude\tmain", { agente: "claude", rama: "main", fecha: ahora }), false);
  assert.equal(debeAnotar("2026-12-05T09:40:00.000Z\tclaude\tmain", { agente: "claude", rama: "main", fecha: ahora }), true);
  assert.equal(debeAnotar("2026-12-05T10:00:00.000Z\tclaude\tmain", { agente: "antigravity", rama: "main", fecha: ahora }), true);
  assert.equal(debeAnotar("2026-12-05T10:00:00.000Z\tclaude\tmain", { agente: "claude", rama: "feat/x", fecha: ahora }), true);
  assert.equal(debeAnotar(undefined, { agente: "claude", rama: "main", fecha: ahora }), true);
});
