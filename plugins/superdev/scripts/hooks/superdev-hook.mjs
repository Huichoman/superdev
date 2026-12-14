#!/usr/bin/env node
/**
 * The superdev hook, a single one for Claude Code and for Antigravity. It reads the event from stdin,
 * tells which agent it comes from by the shape of its fields, and answers in that agent's format.
 *
 * - **PreToolUse** on a shell command: if the command commits or pushes, it asks for confirmation. It
 *   is the rule "nothing is committed or pushed unless asked" made mechanical: a reminder the agent
 *   cannot forget, not a security barrier.
 * - **Stop**: logs to `.superdev/activity.log` who worked, when and on which branch, so the next
 *   session knows where things stand even if nobody closed.
 * - **SessionStart** (Claude Code only): reminds that the project memory is in `.superdev/`.
 *
 * It never breaks the session: on any error it exits 0 and lets the action through, so failing here
 * equals not having the hook, not blocking. In Claude Code that means writing nothing. Antigravity
 * rejects a PreToolUse answer without `decision`, so there it says `allow` explicitly.
 */

import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MINUTES_WITHOUT_REPEATING = 30;
const GIT_REASON = "superdev: committing or pushing happens only when it was asked for. Confirm whether it was asked for this time.";

export function normalize(input) {
  if (typeof input?.hook_event_name === "string") {
    return {
      agent: "claude",
      event: input.hook_event_name,
      tool: input.tool_name ?? null,
      command: input.tool_input?.command ?? null,
      cwd: input.cwd ?? null,
    };
  }
  if (typeof input?.hookEventName === "string") {
    const args = input.toolCall?.args ?? {};
    return {
      agent: "antigravity",
      event: input.hookEventName,
      tool: input.toolCall?.name ?? null,
      command: args.command ?? args.CommandLine ?? args.commandLine ?? null,
      cwd: input.cwd ?? input.workspacePaths?.[0] ?? null,
    };
  }
  return null;
}

export function isShellCommand(agent, tool) {
  if (agent === "claude") return tool === "Bash" || tool === "PowerShell";
  if (agent === "antigravity") return tool === "run_command";
  return false;
}

/** git options that take their value in the next token: `git -C <path> commit`. */
const OPTIONS_WITH_VALUE = new Set(["-C", "-c", "--git-dir", "--work-tree", "--namespace"]);

export function publishesToGit(command) {
  for (const segment of command.split(/&&|\|\||;|\||\n/)) {
    const tokens = segment.match(/"[^"]*"|'[^']*'|\S+/g) ?? [];
    let i = 0;
    while (i < tokens.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(tokens[i])) i++;
    if (tokens[i] !== "git") continue;
    i++;
    while (i < tokens.length && tokens[i].startsWith("-")) {
      i += OPTIONS_WITH_VALUE.has(tokens[i]) ? 2 : 1;
    }
    if (tokens[i] === "commit" || tokens[i] === "push") return true;
  }
  return false;
}

export function response(agent, event, { ask = false, reason = GIT_REASON, context } = {}) {
  if (agent === "claude") {
    if (event === "PreToolUse" && ask) {
      return { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: reason } };
    }
    if (event === "SessionStart" && context) {
      return { hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: context } };
    }
    return null;
  }
  if (agent === "antigravity") {
    if (event === "PreToolUse") return ask ? { decision: "ask", reason } : { decision: "allow" };
    return {};
  }
  return null;
}

export function activityLine({ date, agent, branch }) {
  return `${date.toISOString()}\t${agent}\t${branch}`;
}

export function shouldLog(lastLine, { agent, branch, date }) {
  if (!lastLine) return true;
  const [when, previousAgent, previousBranch] = lastLine.split("\t");
  if (previousAgent !== agent || previousBranch !== branch) return true;
  return date.getTime() - new Date(when).getTime() >= MINUTES_WITHOUT_REPEATING * 60_000;
}

// ── What touches the disk and git ─────────────────────────────────────────────────────────────────

function repositoryRoot(cwd) {
  return execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
}

/** `symbolic-ref` works in a repository with no commits, where `rev-parse --abbrev-ref` fails. */
function currentBranch(cwd) {
  const options = { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] };
  try {
    return execFileSync("git", ["symbolic-ref", "--short", "HEAD"], options).trim();
  } catch {
    return `detached@${execFileSync("git", ["rev-parse", "--short", "HEAD"], options).trim()}`;
  }
}

/** If the project does not use superdev (it has no `.superdev/`), the hook does nothing. */
function memoryDir(cwd) {
  const dir = join(repositoryRoot(cwd), ".superdev");
  return existsSync(dir) ? dir : null;
}

function logActivity(event) {
  const memory = memoryDir(event.cwd);
  if (memory === null) return;
  const file = join(memory, "activity.log");
  const entry = { date: new Date(), agent: event.agent, branch: currentBranch(event.cwd) };
  const last = existsSync(file) ? readFileSync(file, "utf8").trimEnd().split("\n").at(-1) : undefined;
  if (shouldLog(last, entry)) appendFileSync(file, `${activityLine(entry)}\n`);
}

function decide(event) {
  if (event.event === "PreToolUse" && isShellCommand(event.agent, event.tool) && event.command) {
    return response(event.agent, "PreToolUse", { ask: publishesToGit(event.command) });
  }
  if (event.event === "Stop") {
    logActivity(event);
    return response(event.agent, "Stop");
  }
  if (event.event === "SessionStart" && memoryDir(event.cwd) !== null) {
    return response(event.agent, "SessionStart", {
      context:
        "This project uses superdev: the method is in AGENTS.md and the project memory in .superdev/ " +
        "(state, decisions, debt, environment and log). The session is resumed with the session-resume skill.",
    });
  }
  return response(event.agent, event.event);
}

function readStdin() {
  try {
    return readFileSync(0, "utf8");
  } catch {
    return "";
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let agent = null;
  let hookEvent = null;
  try {
    const event = normalize(JSON.parse(readStdin() || "{}"));
    agent = event?.agent ?? null;
    hookEvent = event?.event ?? null;
    const output = event === null ? null : decide({ ...event, cwd: event.cwd ?? process.cwd() });
    if (output !== null) process.stdout.write(JSON.stringify(output));
  } catch {
    if (agent === "antigravity") process.stdout.write(JSON.stringify(response(agent, hookEvent ?? "")));
  }
  process.exitCode = 0;
}
