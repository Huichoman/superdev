---
name: log-stumble
description: Records in docs/stumbles.md a tool or stack error that already cost time and is solved and verified, with its literal symptom, cause and fix, under its tool. Checks first that it is not already recorded. Use it when closing a session or right after solving a stumble.
---

You record a stumble in `docs/stumbles.md`, in the `language` of `superdev.json`.

## 1. Does it belong here?

Only if all three hold:

- **It is solved and verified**: the fix was tried and worked. What is still open goes to
  `.superdev/debt.md`.
- **It is about a tool or the stack**, not a defect in the project's code (that gets fixed) nor a decision
  (that goes to an ADR or `decisions.md`).
- **It can happen again to someone**, in this project or another with a similar stack.

## 2. Is it already there?

Search the file for the symptom: the literal error message or its distinctive part. If there is already an
entry, **that one is corrected** —add the variant, sharpen the cause— instead of writing another.

## 3. The entry

Under its tool's section (`## Git`, `## Docker`, `## Prisma`…); if it does not exist, create it. In this
shape and nothing more:

```markdown
### <The literal symptom: the error message or what shows on screen>

**Cause:** <why it happens, in one or two sentences>.

**Fix:** <the command or change that solves it, as it was verified>.
```

- **The title is the symptom, not the explanation**: it is what someone will search for when it happens to
  them.
- **Without narrating the session** it happened in, and without names of people or of the project: each
  entry reads on its own and can be taken to another project.
- If the fix depends on a version, say which.

## 4. Close

Show the written entry and which section it went into.
