# Story W2-07: Demo + Retro 模板

**Sprint**: W2  **Size**: S  **Owner**: PjM  **PRD ref**: §7 协作流程

## Narrative

As pjm, I want the W2 demo script and retro template ready before review day, so that the demo runs smoothly and we capture lessons systematically.

## AC

1. Given the file `docs/demos/W2.md`, When I read it on demo day, Then it contains 6 numbered steps with expected screenshots, plus a "fallback" plan for each step in case live data is flaky.
2. Given `docs/retros/W2.md`, When the sprint closes, Then it has 4 sections filled: 顺利 / 不顺 / 学到 / 行动项, each with ≥ 2 entries.
3. Given the retro identifies action items, When they're created, Then each is added to `docs/risks.md` if it's a process risk, or to W3 backlog if it's a tactical follow-up.

## Demo 剧本（草案，demo 当天 pjm 会再润色）

| # | 操作 | 期望 |
|---|---|---|
| 1 | 打开 `/themes` | 空态界面 |
| 2 | 新建「光伏」主题，颜色 = emerald | 卡片出现在列表 |
| 3 | 进入「光伏」，搜「通威」并添加 | 600438 卡片 + 当日价格 |
| 4 | 再添加「隆基绿能」 | 2 张卡片，列表整齐 |
| 5 | 移除「通威」 | 卡片消失，无残留 |
| 6 | 归档「光伏」 | 回到 /themes，列表为空 |

Fallback：如果 yfinance / akshare 抖动 → 切到 mock provider（`QUOTE_PROVIDER=mock`）。

## Retro 模板

```markdown
# W2 Retro · 2026-05-04

## 顺利
- ...

## 不顺
- ...

## 学到
- ...

## 行动项
- [ ] (Owner: ?) 描述 + 截止日
```

## Dependencies

- 所有其他 W2 Story 的实质性进度
