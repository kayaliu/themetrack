# Story W2-01: ThemeService + tRPC router

**Sprint**: W2  **Size**: M  **Owner**: BE  **PRD ref**: §3.1 主题管理

## Narrative

As the backend, I want a `ThemeService` (pure domain, Prisma-backed) plus a tRPC router exposing CRUD operations under `themes.*`, so that FE can manage themes via type-safe RPC and BE keeps business rules in one place.

## AC

1. Given an authenticated user, When I call `themes.create({ name, description?, color? })`, Then a Theme is created with `userId = ctx.user.id` and returned with its id.
2. Given an authenticated user with N themes, When I call `themes.list({ includeArchived?: boolean })`, Then I receive only that user's themes; archived ones excluded by default.
3. Given an existing theme, When I call `themes.update({ id, ...patch })`, Then only fields in the input are updated and `updatedAt` advances; calling with another user's id throws `FORBIDDEN`.
4. Given an existing theme, When I call `themes.archive({ id })` or `themes.unarchive({ id })`, Then `isArchived` toggles correctly; `themes.list` reflects within the same request.
5. Given any input failing the zod schema (empty `name`, color not in palette, etc.), When the procedure runs, Then it throws `BAD_REQUEST` with field-level messages and DB is untouched.
6. Given the suite, When `pnpm test src/server/services/theme.test.ts` runs, Then ≥ 8 cases pass (CRUD happy + 2 negative + 2 isolation).

## Non-Goals

- Tag CRUD（`Tag` / `ThemeTag`）lands in W3
- Hard delete: not in W2 (use archive instead)
- 多用户邀请 / 共享：solo deployment 没有这个场景

## Dependencies

- W1 schema（Theme + ThemeItem 表已建）
- `src/server/trpc.ts`（ctx + protectedProcedure 已就绪）

## Notes

- 颜色调色板限定 6 个 tailwind tokens：`blue-500 / emerald-500 / amber-500 / violet-500 / rose-500 / slate-500`，由 `src/lib/theme-palette.ts` 导出，FE 与 BE 共用。
- Service 层暴露 `archive(id, userId)` 而非直接 update，方便 W12 加触发审计日志。
- 错误用 `DomainError` 子类抛，由 tRPC middleware 转换成对应 code。

## Day-1 启动

be-agent 第一件事：
1. 新建 `src/server/services/theme.service.ts`（class 或纯函数都行，统一）
2. 新建 `src/server/routers/themes.router.ts`，先实现 `create + list`，跑通一个端到端调用（curl 或 trpc client 单测）
3. 把 `themes.router` 挂进 `appRouter`，并补上对应的 zod input schema
4. `pnpm test` 至少跑过 1 个 happy path
