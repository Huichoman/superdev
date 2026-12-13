import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

// The repository is the marketplace and the plugin's development repository at once. Whoever installs
// the plugin gets only its folder, so the method this repository runs on (AGENTS.md, docs/, tools/)
// stays at the root and out of the plugin. See docs/adr/0002.
const root = fileURLToPath(new URL("..", import.meta.url));
const pluginDir = join(root, "plugins", "superdev");
const read = (path) => readFileSync(path, "utf8");

test("the marketplace points to the plugin's own folder, not to the repository root", () => {
  const marketplace = JSON.parse(read(join(root, ".claude-plugin", "marketplace.json")));
  const entry = marketplace.plugins.find((plugin) => plugin.name === "superdev");
  assert.equal(entry.source, "./plugins/superdev");
});

test("the plugin folder holds both manifests and everything its own files point to", () => {
  for (const path of [
    ".claude-plugin/plugin.json",
    ".antigravity-plugin/plugin.json",
    "hooks/hooks.json",
    "hooks.json",
    "scripts/hooks/superdev-hook.mjs",
    "agents/implementer.md",
    "skills/init-project/seed/AGENTS.md",
    // session-resume and init-project read the CHANGELOG two folders up from their own folder.
    "CHANGELOG.md",
  ]) {
    assert.ok(existsSync(join(pluginDir, path)), `missing in the plugin: ${path}`);
  }
});

test("the plugin ships the license, the same text as the repository's", () => {
  const pluginLicense = join(pluginDir, "LICENSE");
  assert.ok(existsSync(pluginLicense), "the plugin has no LICENSE");
  assert.equal(read(pluginLicense), read(join(root, "LICENSE")));
});

test("the repository root is no longer a plugin, and the plugin carries none of the repository's method", () => {
  for (const path of [".claude-plugin/plugin.json", ".antigravity-plugin", "hooks.json", "skills", "agents"]) {
    assert.ok(!existsSync(join(root, path)), `still at the repository root: ${path}`);
  }
  for (const path of ["AGENTS.md", "CLAUDE.md", "superdev.json", "docs", "tools", "tests", ".superdev"]) {
    assert.ok(!existsSync(join(pluginDir, path)), `development file inside the plugin: ${path}`);
  }
});
