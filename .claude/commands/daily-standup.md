---
description: Generate today's standup from TaskList + git log. PjM owns this.
allowed-tools: Read, Write, Bash, TaskList, TaskGet
---

Produce today's standup.

1. `TaskList` → group by owner, separate in_progress vs completed_yesterday.
2. `git log --since=yesterday --pretty=format:"%h %an %s"` → map commits to tasks (via Story ID in subject).
3. Identify stale tasks (in_progress > 24h without commit) → flag as blockers.
4. Write `docs/standup/$(date +%Y%m%d).md`:
   ```markdown
   # Standup <date>
   ## Yesterday
   - [FE] completed <story> (<commit>)
   - ...
   ## Today
   - [FE] working on <story>
   - ...
   ## Blockers
   - [<agent>] <story> — <reason> (owner to resolve: <who>)
   ```
5. If any blocker > 48h, append a `Escalation` section and tag kaya.
