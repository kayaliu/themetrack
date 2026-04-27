# Sprint W2 · 主题监控 MVP

**周期**：2026-04-28 ～ 2026-05-04（按计划，可前后浮动 1–2 天）
**Sprint Goal**：kaya 能在 ThemeTrack 创建主题、往主题里加自选股，并在主题面板看到每个标的的最新价 + 当日涨跌幅。

## Stories

| # | 名称 | Owner | Size | 依赖 |
|---|---|---|---|---|
| W2-01 | ThemeService + tRPC router | be | M | W1 schema |
| W2-02 | 主题列表页 + 新建对话框 | fe | M | W2-01 (类型) |
| W2-03 | 资产搜索 + 加入主题 | fe + de | L | W2-01, W2-05 (interface) |
| W2-04 | 主题详情页 · 标的卡片 | fe + be | L | W2-01, W2-05 |
| W2-05 | Quote Provider Hub | de | L | W1 schema |
| W2-06 | E2E happy path（5 个） | qa-int | S | W2-02 ~ W2-05 |
| W2-07 | Demo + Retro 模板 | pjm | S | 全部 |

## Critical Path

```
W2-01 (be) ─┬─► W2-02 (fe) ──┐
            ├─► W2-03 (fe+de) ─┐
            └─► W2-04 (fe+be) ─┼─► W2-06 (qa-int) ─► W2-07 (pjm)
W2-05 (de) ─────────────────┘
```

W2-01 与 W2-05 是两条独立起点，**Day 1 同时启动**。FE 在 Day 1 只做"无依赖"的 skeleton（路由、空态组件、Card 模板）。

## DoD（Definition of Done）
1. 所有 Story AC 全部 ✅，且 qa-func 单测覆盖 ≥ 80%
2. W2-06 的 5 个 Playwright 场景全绿（`pnpm e2e`）
3. `pnpm typecheck` + `pnpm lint` 全 0
4. Lighthouse `/themes/[id]` ≥ 85（性能 + a11y + best-practices）
5. demo 视频或截图 sequence 收录到 `docs/demos/W2.md`
6. retro 写完，risks.md 更新

## Capacity & Risks
- **风险 R-A2**：yfinance / akshare 在国内访问偶发抖动，可能影响 W2-05 单测稳定性。Mitigation：单测用 mock provider；集成测试允许 retry 2 次。
- **风险 R-A3**：A 股 / 港股 / 美股 symbol 命名空间冲突（`600519` vs `600519.SS`）。Mitigation：Asset `@@unique([symbol, market])` 已建，全链路统一传 `{symbol, market}` 二元组。
- **风险 R-A4**：单人多 agent 并行导致代码冲突。Mitigation：每条 PR 体积 ≤ 400 行；fe / be 各自独立目录（`src/server/services/theme.ts` vs `src/app/themes/*`）。

## Demo 时间
**2026-05-04 (周一) 21:00**，跑 `docs/demos/W2.md` 里的 6 步剧本。
