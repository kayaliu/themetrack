---
description: Start a new Sprint — PjM reads the plan, creates tasks per agent, broadcasts kickoff doc
argument-hint: <week-number> (e.g., 1 for W1)
allowed-tools: Read, Write, Bash, TaskCreate, TaskUpdate, TaskList
---

Start Sprint W$1.

Steps:
1. Read `../ThemeTrack_执行计划_v1.0.docx` §5 for W$1 goal & per-role swim-lanes.
2. For each role row (FE / BE / DE / IE / QA), create 1–3 Story tickets via `TaskCreate`:
   - subject: `W$1-<seq>: <short goal>`
   - owner: agent code
   - add `addBlockedBy` if a prior W task is prerequisite
3. Write `docs/status/W$1-kickoff.md` with the full backlog, owners, and target days (M/T/W/Th).
4. Summarize in 5 lines in chat for kaya.
