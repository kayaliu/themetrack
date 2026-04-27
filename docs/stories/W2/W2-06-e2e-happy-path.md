# Story W2-06: E2E happy path × 5

**Sprint**: W2  **Size**: S  **Owner**: QA-Int  **PRD ref**: §6 测试策略

## Narrative

As qa-int, I want 5 Playwright scenarios covering the W2 critical path, so that any regression in the theme-monitoring flow is caught before merge.

## AC

1. Given a fresh DB (test DB with seed), When `pnpm e2e w2.spec.ts` runs, Then 5 scenarios all pass within 90s on a M-series Mac.
2. Scenarios:
   - **S1 创建主题**：login → /themes → 新建「光伏」→ 在列表看到该卡片
   - **S2 添加标的**：进入「光伏」→ 搜「通威」→ 加入 → 详情页看到 600438 卡片，价格非空
   - **S3 移除标的**：S2 之后 → 移除 600438 → 卡片消失 → 刷新仍消失
   - **S4 归档主题**：S1 之后 → 归档「光伏」→ /themes 列表不可见 → `?includeArchived=1` 可见
   - **S5 价格刷新**：S2 之后等 6 分钟（用 fake timer 推进）→ 卡片时间戳更新
3. Given any scenario fails, When CI runs, Then artifact uploads include the trace.zip and screenshot for debugging.
4. Given scenario S5 uses fake timers, When test ends, Then real timers are restored (no leakage between tests).

## Non-Goals

- 负面场景（错误输入、并发冲突等）qa-func 单测层面已覆盖
- Mobile viewport 测试（W14 release 前补）

## Dependencies

- W2-02, W2-03, W2-04, W2-05 完成
- 测试数据库 fixture：`tests/e2e/fixtures/seed.ts`

## Notes

- 用 Playwright 自带的 `test.beforeAll` 起一个独立的 sqlite test DB（`data/themetrack.test.db`），通过 `DATABASE_URL` env 切换。
- Provider 层在 e2e 用 `MockQuoteProvider`：注入固定的「通威 600438 = 24.50」「隆基 601012 = 18.30」，避免外网依赖。
- 注入方式：`process.env.QUOTE_PROVIDER=mock`，`quote-hub.ts` 读取 env 切换。
