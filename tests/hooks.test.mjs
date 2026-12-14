import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import {
  normalize,
  isShellCommand,
  publishesToGit,
  response,
  activityLine,
  shouldLog,
} from "../plugins/superdev/scripts/hooks/superdev-hook.mjs";

test("Claude Code input is recognized by its snake_case fields", () => {
  const input = { hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "git commit -m x" }, cwd: "/r" };
  assert.deepEqual(normalize(input), {
    agent: "claude", event: "PreToolUse", tool: "Bash", command: "git commit -m x", cwd: "/r",
  });
});

test("Antigravity input is recognized by its camelCase fields", () => {
  const input = {
    hookEventName: "PreToolUse",
    toolCall: { id: "1", name: "run_command", args: { command: "git push" } },
    workspacePaths: ["/w"],
  };
  assert.deepEqual(normalize(input), {
    agent: "antigravity", event: "PreToolUse", tool: "run_command", command: "git push", cwd: "/w",
  });
});

test("input from neither agent returns null", () => {
  assert.equal(normalize({ something: 1 }), null);
});

test("shell tools are Bash and PowerShell in Claude and run_command in Antigravity", () => {
  assert.equal(isShellCommand("claude", "Bash"), true);
  assert.equal(isShellCommand("claude", "PowerShell"), true);
  assert.equal(isShellCommand("claude", "Edit"), false);
  assert.equal(isShellCommand("antigravity", "run_command"), true);
  assert.equal(isShellCommand("antigravity", "write_file"), false);
});

test("commit and push are recognized even with git options in front or chained", () => {
  assert.equal(publishesToGit("git commit -m 'x'"), true);
  assert.equal(publishesToGit("git -C ../other push origin main"), true);
  assert.equal(publishesToGit("pnpm test && git push"), true);
  assert.equal(publishesToGit("git -c user.name=x commit --amend"), true);
});

test("commands that only read or mention commit do not ask for confirmation", () => {
  assert.equal(publishesToGit("git log --grep commit"), false);
  assert.equal(publishesToGit("git status"), false);
  assert.equal(publishesToGit("echo 'git commit'"), false);
  assert.equal(publishesToGit("gh pr view 12"), false);
});

test("asking for confirmation in Claude uses permissionDecision ask inside hookSpecificOutput", () => {
  assert.deepEqual(response("claude", "PreToolUse", { ask: true, reason: "m" }), {
    hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: "m" },
  });
});

test("asking for confirmation in Antigravity uses decision ask", () => {
  assert.deepEqual(response("antigravity", "PreToolUse", { ask: true, reason: "m" }), { decision: "ask", reason: "m" });
});

// Antigravity rejects a PreToolUse answer without `decision`: an empty object blocks every command.
test("letting a command through in Antigravity uses decision allow", () => {
  assert.deepEqual(response("antigravity", "PreToolUse", { ask: false }), { decision: "allow" });
});

test("if the hook fails on an Antigravity PreToolUse, it lets the command through", () => {
  const hook = fileURLToPath(new URL("../plugins/superdev/scripts/hooks/superdev-hook.mjs", import.meta.url));
  // A command that is not a string makes publishesToGit throw, which reaches the catch.
  const input = JSON.stringify({ hookEventName: "PreToolUse", toolCall: { name: "run_command", args: { command: {} } } });
  const output = execFileSync(process.execPath, [hook], { input, encoding: "utf8" });
  assert.deepEqual(JSON.parse(output), { decision: "allow" });
});

test("with nothing to say, Claude writes nothing and Antigravity writes an empty object", () => {
  assert.equal(response("claude", "Stop", {}), null);
  assert.deepEqual(response("antigravity", "Stop", {}), {});
});

test("Claude's session start context goes in additionalContext", () => {
  assert.deepEqual(response("claude", "SessionStart", { context: "c" }), {
    hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: "c" },
  });
});

test("the activity line has an ISO date, the agent and the branch separated by tabs", () => {
  assert.equal(
    activityLine({ date: new Date("2026-12-05T10:00:00Z"), agent: "claude", branch: "main" }),
    "2026-12-05T10:00:00.000Z\tclaude\tmain",
  );
});

test("no new line is logged if the same agent stays on the same branch less than 30 minutes later", () => {
  const now = new Date("2026-12-05T10:20:00Z");
  assert.equal(shouldLog("2026-12-05T10:00:00.000Z\tclaude\tmain", { agent: "claude", branch: "main", date: now }), false);
  assert.equal(shouldLog("2026-12-05T09:40:00.000Z\tclaude\tmain", { agent: "claude", branch: "main", date: now }), true);
  assert.equal(shouldLog("2026-12-05T10:00:00.000Z\tclaude\tmain", { agent: "antigravity", branch: "main", date: now }), true);
  assert.equal(shouldLog("2026-12-05T10:00:00.000Z\tclaude\tmain", { agent: "claude", branch: "feat/x", date: now }), true);
  assert.equal(shouldLog(undefined, { agent: "claude", branch: "main", date: now }), true);
});
