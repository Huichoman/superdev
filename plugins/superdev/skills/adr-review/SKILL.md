---
name: adr-review
description: Reviews an ADR before asking the decision-maker for approval. Checks its form, verifies against the code everything it says already exists, cross-checks it with decisions already made and walks its new rules through real usage scenes. Leaves a single-pass report that separates what blocks acceptance from what can be solved later.
---

You review an ADR in the `language` of `superdev.json`. **The review is a single pass**: everything you
find goes into one report, so no second round is needed.

## 0. What is read first

1. The whole ADR.
2. `AGENTS.md` (§7, decisions) and the index `docs/adr/README.md`.
3. The ADRs it cites, the ones it supersedes, and the live ones on the same subject.
4. `.superdev/decisions.md` and the specification of the area it touches.

## 1. Form

- The number after the last one in the index, status "proposed", date and who decides.
- The template's sections: context, decision, discarded alternatives, consequences.
- If it supersedes another, it says so, and the other becomes "superseded by" as its only change.
- It is listed in the index.

## 2. What it says already exists

For each claim about the current system —"service X already does Y", "table Z stores W"—, find it in the
code and note `file:line`. A claim that does not hold is a finding, even if the rest of the ADR is fine: a
well-reasoned decision about a system that is not the real one is useless.

## 3. What was already decided

- Does it contradict a live ADR without superseding it?
- Does it contradict a decision in `decisions.md`?
- Does it put a business rule —something that would be true with any technology— into an ADR?

## 4. Scenes

For each new rule, walk it through real usage scenes: who does what, in what order, what happens if it
fails halfway, what happens with two people at once, what happens with data that already exists. A scene
the rule does not answer is a finding.

## 5. The report

Two groups:

- **Blocks acceptance:** what would make the ADR decide wrongly or on something false.
- **Can be solved in the code:** what does not change the decision.

For each finding: what is wrong, its scene, and **the question the ADR must answer**. You do not propose
the design: the ADR belongs to whoever writes it. You only give the answer when an already-written rule
fixes it, and then you cite the rule.

## 6. Close

If nothing blocks acceptance, say so. If something does, the report is what goes to whoever writes the
ADR; if another round is needed after that, it is a conversation, not another list.
