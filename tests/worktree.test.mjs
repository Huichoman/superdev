import { test } from "node:test";
import assert from "node:assert/strict";
import { join, dirname } from "node:path";

import {
  nombreDeRama,
  carpetaDelWorktree,
  siguienteBloque,
  puertosDelBloque,
  conVariables,
  sustituir,
  impedimentosDeQuitar,
  esWorktreeAnidado,
} from "../skills/iniciar-proyecto/semilla/tools/worktree.mjs";

test("la rama lleva tipo, prefijo con id y tema", () => {
  assert.equal(nombreDeRama({ tipo: "feat", tema: "login", id: "12", prefijo: "t-" }), "feat/t-12-login");
});

test("sin id la rama es tipo/tema, aunque haya prefijo", () => {
  assert.equal(nombreDeRama({ tipo: "fix", tema: "login", prefijo: "t-" }), "fix/login");
});

test("sin prefijo el id va solo", () => {
  assert.equal(nombreDeRama({ tipo: "feat", tema: "login", id: "283", prefijo: null }), "feat/283-login");
});

test("un tema que no es kebab-case se rechaza con un error que dice qué hacer", () => {
  assert.throws(() => nombreDeRama({ tipo: "feat", tema: "Login Nuevo" }), /minúsculas.*guiones/);
});

test("un tipo fuera de la lista se rechaza", () => {
  assert.throws(() => nombreDeRama({ tipo: "hotfix", tema: "login" }), /feat, fix, chore, docs/);
});

test("el worktree va en una carpeta hermana con el nombre del repo y el tema", () => {
  const raiz = join("C:", "dev", "miapp");
  assert.equal(carpetaDelWorktree(raiz, "login"), join(dirname(raiz), "miapp-login"));
});

test("el bloque nuevo es el menor que no está en uso, empezando en 1", () => {
  assert.equal(siguienteBloque({}), 1);
  assert.equal(siguienteBloque({ a: { bloque: 1 }, b: { bloque: 3 } }), 2);
});

test("los puertos se desplazan por bloque y paso, archivo por archivo", () => {
  const puertos = { ".env": { PORT: 3000, DB_PORT: 5432 }, "web/.env.local": { PORT: 3001 } };
  assert.deepEqual(puertosDelBloque(puertos, 2, 10), {
    ".env": { PORT: 3020, DB_PORT: 5452 },
    "web/.env.local": { PORT: 3021 },
  });
});

test("las variables se reemplazan si existen y se añaden si no, sin tocar las demás", () => {
  const antes = "A=1\nPORT=3000\n# comentario\n";
  assert.equal(conVariables(antes, { PORT: 3020, NUEVA: "x" }), "A=1\nPORT=3020\n# comentario\nNUEVA=x\n");
});

test("conVariables sobre un archivo vacío deja solo las variables", () => {
  assert.equal(conVariables("", { PORT: 3020 }), "PORT=3020\n");
});

test("los marcadores de un comando se sustituyen y uno desconocido es un error", () => {
  const contexto = { tema: "login", rama: "feat/login", bloque: 2, carpeta: "/x/miapp-login", raiz: "/x/miapp" };
  assert.equal(sustituir("createdb miapp_{tema}_{bloque}", contexto), "createdb miapp_login_2");
  assert.throws(() => sustituir("echo {nada}", contexto), /\{nada\}/);
});

test("quitar se niega con cambios, procesos vivos, desde dentro o sin mergear", () => {
  const limpio = { dentro: false, cambios: [], puertosVivos: [], mergeada: true, sinMergear: false };
  assert.deepEqual(impedimentosDeQuitar(limpio), []);
  const todo = impedimentosDeQuitar({ dentro: true, cambios: ["M a.ts"], puertosVivos: [3020], mergeada: false, sinMergear: false });
  assert.equal(todo.length, 4);
  assert.match(todo.join("\n"), /3020/);
});

test("con --sin-mergear, no estar mergeada deja de impedir", () => {
  assert.deepEqual(
    impedimentosDeQuitar({ dentro: false, cambios: [], puertosVivos: [], mergeada: false, sinMergear: true }),
    [],
  );
});

test("se detecta estar dentro de un worktree enlazado por la diferencia entre git-dir y common-dir", () => {
  assert.equal(esWorktreeAnidado("/r/.git", "/r/.git"), false);
  assert.equal(esWorktreeAnidado("/r/.git/worktrees/login", "/r/.git"), true);
});
