# Tool stumbles

Tool and stack errors that already cost time once, with what solves them. **Read before starting, not
when you trip**: before a task, the sections for the tools it touches; before pushing a branch, the ones
for git and the secret scan. An hour lost on a command is cheap the first time and expensive the third,
and some stumbles give no warning locally.

**How to search:** by the **literal symptom** —the error message or what shows on screen—. That is why
each entry starts there and not with the explanation.

**How to write an entry:** only once the problem is solved and verified, under its tool, with three
fields and nothing else: symptom, cause, fix. Without narrating the session it happened in: **each entry
reads on its own and can be taken to another project**. The `log-stumble` skill writes it in this shape.

**What does not go here:** architecture decisions (`docs/adr/`), business rules (specification and
tests), and defects in the project's code, which get fixed, not documented.

---

<!--
## <Tool>

### <The literal symptom: the error message or what you see>

**Cause:** <why it happens>.

**Fix:** <the command or change that solves it, verified>.
-->

## Antigravity

### `tool call denied by pre-tool hook: ` on every `run_command`, with an empty reason

**Cause:** Antigravity's `PreToolUse` contract requires the `decision` field (`"allow"`, `"deny"`,
`"ask"` or `"force_ask"`). A hook that answers `{}` to stay out of it gets the command rejected, not let
through.

**Fix:** answer `{ "decision": "allow" }` on `PreToolUse` for every command the hook does not stop,
including from its error path if it is meant to fail open, and keep `{ "decision": "ask", "reason": "…" }`
for the ones that need confirmation. `{}` is fine only on events that expect it, such as `Stop`.
