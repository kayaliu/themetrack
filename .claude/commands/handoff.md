---
description: Write a cross-agent handoff doc when A finishes work that unblocks B
argument-hint: <sprint> <ticket> <from-agent> <to-agent>
allowed-tools: Read, Write, Bash, Grep
---

Write a handoff from $3 to $4 for ticket $2 in Sprint W$1.

Read:
- The ticket's acceptance criteria from `docs/stories/W$1/$2.md`
- The commits touched by $3 this sprint: `git log --author=... --since=Sprint-start`

Then create `docs/handoff/W$1/$2-$3-to-$4.md`:

```markdown
# Handoff · $2 · $3 → $4
**Date**: <date>  **Sprint**: W$1

## What was built
- <file:line> — one-liner
- ...

## How to call it
```ts
// minimal usage example
```

## Known limitations
- ...

## Open follow-ups
- ...

## Links
- Commits: <SHAs>
- Tests: tests/unit/<...>
```

End by noting which new tasks (if any) $4 should pick up next.
