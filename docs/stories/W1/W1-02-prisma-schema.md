# Story W1-02: Prisma 22 实体 schema

**Sprint**: W1  **Size**: L  **Owner**: BE  **PRD ref**: §4.2 数据模型

## Narrative
As the backend, I want all 22 entities from PRD v0.3 (13 prior + 9 new in §3.9/§3.10) modeled in Prisma with SQLite dialect, so that downstream services can start building on a stable schema.

## AC
1. Given `prisma/schema.prisma`, When I run `pnpm prisma format`, Then formatter exits 0 with no changes required.
2. Given the schema, When I run `pnpm prisma migrate dev --name w1_init`, Then all 22 tables are created.
3. Given the created DB, When I run `pnpm seed`, Then a built-in user, an active AllocationPlan, and 6 AllocationTargets exist.
4. Given the schema, Every entity has an `@id`; foreign keys have ON DELETE rules defined; polymorphic JSON fields are clearly typed in comments.
5. Given `prisma studio`, When I open each table, Then I can see at least 1 seed row where applicable.

## Non-Goals
- No sqlite-vec virtual table yet (lands in W8 with KG)
- No performance tuning for large datasets (lands in W14)

## Dependencies
- W1-01 scaffold

## Entity coverage checklist
- [x] User, Theme, ThemeItem, Tag, ThemeTag
- [x] Asset, Account, Holding, Position
- [x] FxRate
- [x] TriggerRule, Signal
- [x] Report, DataPoint
- [x] Job, JobRun
- [x] Notification, ImportBatch
- [x] Analyst, AnalystKnowledge, AnalystTool
- [x] AllocationPlan, AllocationTarget, RebalanceSuggestion
