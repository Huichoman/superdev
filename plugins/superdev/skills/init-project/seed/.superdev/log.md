# Session log

One entry per session, newest on top. `session-close` writes it in this shape:

```
## YYYY-MM-DD · <session title>

**Agent:** <claude | antigravity> · **Branch:** <branch> · **Status:** <closed | half-done>
**Environment:** <what runs, verification and CI>

- <what was done, with the evidence>

**Decisions:** <the ones taken, and with whom>
**Discarded:** <what was tried and not, and why>
**Checked and clean:** <what was verified> · **Never checked:** <what was not>
**Next:** <the concrete task>
**Risks and loose ends:** <or "none">
```
