# W2 · Day 1 任务分配

**日期**：2026-04-28（周二）
**目标**：把 W2-01 + W2-05 两条 critical path 起点都启动到「能跑通最小调用」状态。FE / QA 并行做无依赖的 skeleton。

## 各 agent 第一件事

### be-agent — W2-01 ThemeService skeleton (≈3h)
1. 在 `src/server/services/theme.service.ts` 落 `createTheme / listThemes / archiveTheme` 三个函数，参数用 zod schema
2. 在 `src/server/routers/themes.router.ts` 暴露对应 procedure，挂到 `appRouter`
3. 写一个 happy path 单测：`pnpm test theme.service.test.ts` 通
4. **EOD 同步给 fe-agent**：给一段 trpc client snippet 让 FE 直接 copy
5. EOD 状态：listThemes / createTheme 跑通，archiveTheme 留到 Day 2

### de-agent — W2-05 IQuoteProvider 骨架 (≈4h)
1. `pnpm add yahoo-finance2`
2. 落 `src/server/providers/quote/IQuoteProvider.ts` 接口
3. `yfinance.provider.ts` 实现 `getQuote`（暂时不限流，先跑通）
4. `quote-hub.ts` 按 market 路由（A→TODO, US/HK→yfinance）
5. 写 1 个单测：`getQuote AAPL` 返回非空 price
6. **EOD 同步给 fe-agent**：给一个 sample response 让 FE 写 mock 数据
7. EOD 状态：US 标的 quote 跑通，A/HK 留到 Day 2

### fe-agent — W2-02 + W2-04 静态 skeleton (≈3h)
1. 新建 `src/app/themes/page.tsx`：grid + empty state，**用 hard-code 假数据**
2. 新建 `src/components/themes/ThemeCard.tsx + NewThemeDialog.tsx`，dialog 提交先 mock
3. 新建 `src/app/themes/[id]/page.tsx + AssetCard.tsx`，5 个假标的
4. **不要等 BE，纯 UI 走通**
5. EOD 状态：两个页面 visual 完成，挂上 storybook（可选）或截图存到 `docs/demos/W2-skeleton.png`
6. Day 2：把假数据替换成 trpc 调用

### qa-int-agent — Playwright 脚手架 (≈1h)
1. `tests/e2e/fixtures/seed.ts` 写好测试 DB seed
2. 新建 `tests/e2e/w2.spec.ts`，把 5 个 scenario 用 `test.skip` 占位（结构先定）
3. 跑 `pnpm e2e --list`，确认 5 个 case 显示

### qa-func-agent — 单测 fixture 准备 (≈0.5h)
1. 准备 `tests/unit/fixtures/themes.ts`：5 个示例 Theme 对象
2. 准备 `tests/unit/fixtures/quotes.ts`：通威 / 隆基 / AAPL 的固定 mock quote
3. 等 be-agent 落完 W2-01，立刻补满 8 条单测（W2-01 AC 6）

### pm-agent — Story 验收
1. 读完 7 份 W2 Story 文档
2. 对 W2-01 + W2-05 的 AC 提任何能想到的 edge case 补丁（比如「A 股交易所代码 `.SH` vs `.SS`」）
3. 把补丁直接 PR 到对应 Story 文件

### pjm-agent — 协调 (≈持续)
1. 起 sprint 看板（Issue 或 Linear，可选；目前文件版即可）
2. 每天 21:00 写 standup 到 `docs/standups/2026-04-XX.md`
3. 监控 critical path 阻塞

### ie-agent — 待命
本 Sprint 没有直接交付，但需要：
1. 确保 `pnpm install` 添加 `yahoo-finance2` 后 lock 文件提交
2. 准备 W3 之前把 `argon2` 在 Docker 镜像里编译跑通的脚本

---

## Day-1 EOD 验收清单

- [ ] be: `themes.create` + `themes.list` 端到端跑通，单测 ≥ 1 条
- [ ] de: `getQuote AAPL` 返回真实数据，写入 DataPoint
- [ ] fe: 两个页面 visual 完成，等 RPC 接入
- [ ] qa-int: e2e 文件结构 5 个 case 占位
- [ ] qa-func: fixture 文件就位
- [ ] pjm: standup 文档落地

任何一项卡住超过 90 分钟就升级到 pjm，pjm 评估是否需要拆 Story。
