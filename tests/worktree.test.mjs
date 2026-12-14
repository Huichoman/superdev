import { test } from "node:test";
import assert from "node:assert/strict";
import { join, dirname } from "node:path";

import {
  branchName,
  worktreeDir,
  nextBlock,
  blockPorts,
  withVariables,
  substitute,
  removalBlockers,
  isLinkedWorktree,
} from "../plugins/superdev/skills/init-project/seed/tools/worktree.mjs";

test("the branch carries type, prefix with id, and topic", () => {
  assert.equal(branchName({ type: "feat", topic: "login", id: "12", prefix: "t-" }), "feat/t-12-login");
});

test("without an id the branch is type/topic, even with a prefix", () => {
  assert.equal(branchName({ type: "fix", topic: "login", prefix: "t-" }), "fix/login");
});

test("without a prefix the id goes alone", () => {
  assert.equal(branchName({ type: "feat", topic: "login", id: "283", prefix: null }), "feat/283-login");
});

test("a topic that is not kebab-case is rejected with an error that says what to do", () => {
  assert.throws(() => branchName({ type: "feat", topic: "New Login" }), /lowercase.*hyphens/);
});

test("a type outside the list is rejected", () => {
  assert.throws(() => branchName({ type: "hotfix", topic: "login" }), /feat, fix, chore, docs/);
});

test("the worktree goes in a sibling folder named after the repo and the topic", () => {
  const root = join("C:", "dev", "myapp");
  assert.equal(worktreeDir(root, "login"), join(dirname(root), "myapp-login"));
});

test("the new block is the smallest one not in use, starting at 1", () => {
  assert.equal(nextBlock({}), 1);
  assert.equal(nextBlock({ a: { block: 1 }, b: { block: 3 } }), 2);
});

test("ports shift by block and step, file by file", () => {
  const ports = { ".env": { PORT: 3000, DB_PORT: 5432 }, "web/.env.local": { PORT: 3001 } };
  assert.deepEqual(blockPorts(ports, 2, 10), {
    ".env": { PORT: 3020, DB_PORT: 5452 },
    "web/.env.local": { PORT: 3021 },
  });
});

test("variables are replaced if present and appended if not, leaving the rest untouched", () => {
  const before = "A=1\nPORT=3000\n# comment\n";
  assert.equal(withVariables(before, { PORT: 3020, NEW: "x" }), "A=1\nPORT=3020\n# comment\nNEW=x\n");
});

test("withVariables on an empty file leaves only the variables", () => {
  assert.equal(withVariables("", { PORT: 3020 }), "PORT=3020\n");
});

test("command placeholders are substituted and an unknown one is an error", () => {
  const context = { topic: "login", branch: "feat/login", block: 2, dir: "/x/myapp-login", root: "/x/myapp" };
  assert.equal(substitute("createdb myapp_{topic}_{block}", context), "createdb myapp_login_2");
  assert.throws(() => substitute("echo {nothing}", context), /\{nothing\}/);
});

test("remove refuses with changes, live processes, from inside, or unmerged", () => {
  const clean = { inside: false, changes: [], livePorts: [], merged: true, allowUnmerged: false };
  assert.deepEqual(removalBlockers(clean), []);
  const all = removalBlockers({ inside: true, changes: ["M a.ts"], livePorts: [3020], merged: false, allowUnmerged: false });
  assert.equal(all.length, 4);
  assert.match(all.join("\n"), /3020/);
});

test("with --unmerged, not being merged no longer blocks", () => {
  assert.deepEqual(
    removalBlockers({ inside: false, changes: [], livePorts: [], merged: false, allowUnmerged: true }),
    [],
  );
});

test("being inside a linked worktree is detected by git-dir differing from common-dir", () => {
  assert.equal(isLinkedWorktree("/r/.git", "/r/.git"), false);
  assert.equal(isLinkedWorktree("/r/.git/worktrees/login", "/r/.git"), true);
});

test("the tool reports its version, the same one it exports, so a seeded copy can be compared with the plugin's", async () => {
  const { execFileSync } = await import("node:child_process");
  const { fileURLToPath } = await import("node:url");
  const tool = fileURLToPath(new URL("../plugins/superdev/skills/init-project/seed/tools/worktree.mjs", import.meta.url));
  const { VERSION } = await import("../plugins/superdev/skills/init-project/seed/tools/worktree.mjs");
  assert.match(VERSION ?? "", /^\d+\.\d+\.\d+$/);
  assert.equal(execFileSync("node", [tool, "--version"], { encoding: "utf8" }).trim(), VERSION);
});
