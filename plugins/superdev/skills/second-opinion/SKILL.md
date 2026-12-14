---
name: second-opinion
description: Asks the other coding agent for a second opinion on the current change — a blind review of the diff against its specification, or an attempt to break the implementation with tests in a separate worktree. Runs only if superdev.json turns it on. What comes back is classified and verified against the code before being believed.
disable-model-invocation: true
---

You ask the other agent for a second opinion, in the `language` of `superdev.json`.

## 0. Is it allowed?

1. Read `secondOpinion` in `superdev.json`. **If it is `null`, stop**: say it is off and that it is turned
   on in that file. Sending code to another provider is a decision for the project's owner, not for the
   agent.
2. Check that the other agent is installed and logged in: `agy --version` or `claude --version`.
3. **No secret leaves.** Review the diff you are about to send: if it carries a `.env`, a key or a token,
   stop and say so.

## 1. The mode

- **`review`** (default): the other agent reads the diff and the specification, writing nothing, and looks
  for what is wrong.
- **`break`**: the other agent writes tests that try to break the change, in a separate worktree.

## 2. The brief

Create `.superdev/second-opinion/<YYYY-MM-DD>-<topic>/` with:

- `diff.patch`: `git diff <baseBranch>...HEAD` plus whatever is uncommitted.
- `brief.md`: the template for the mode, from this skill's `prompts/` folder, with its placeholders filled
  in: the specification (paths, not summaries), the diff, and what is expected back.

**Do not put your conclusion in the brief** —neither "I think it is fine" nor where you suspect it fails—.
If the reviewer knows it, it hands it back confirmed.

## 3. Running it

From the project root (in `break`, from the separate worktree, created with
`node tools/worktree.mjs create second-opinion-<topic> --type chore`):

| Other agent | `review` | `break` |
|---|---|---|
| `antigravity` | `agy -p "Read <path>/brief.md and follow its instructions." --output-format json` | the same, from the worktree |
| `claude` | `claude -p "Read <path>/brief.md and follow its instructions." --output-format json --permission-mode plan` | `claude -p "…" --output-format json --permission-mode acceptEdits --max-turns 30`, from the worktree |

If `superdev.json` has `secondOpinionModel`, add `--model <model>`. Save the raw output to `response.json`.

**Check that it really ran.** In `agy`, the `status` field must be `SUCCESS`, and stderr must not carry
warnings about rejected actions: in headless mode, whatever needs approval is silently rejected and it
still exits with 0. In `claude`, the text is in `result`. If it did not run properly, say so and do not
make up the opinion.

## 4. What comes back

**In `review`**, classify each finding:

| Class | What it is | What is done |
|---|---|---|
| Misread contract | The reviewer misunderstood the specification | Discarded, noting whether the specification is ambiguous |
| Actionable | A real defect | Checked against the code with `file:line` before accepting it |
| Trade-off | A reasonable alternative, not a defect | Taken to whoever decides if it matters |
| Noise | Style, taste, what does not apply | Discarded |

**In `break`**, run its tests yourself. A test that fails **on its assertion** against the specified
behavior is a real finding; one that fails to compile or tests something outside the specification is not.

At most **two rounds** on the same change: more rounds are review theater.

## 5. The report

- What was sent (paths) and to which agent.
- The **actionable, verified** findings, with `file:line` and their scene.
- The trade-offs worth deciding.
- What was discarded, one line per class.

When done, remove the `break` worktree if there is nothing to keep.
