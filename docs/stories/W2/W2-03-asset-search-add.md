# Story W2-03: 资产搜索 + 加入主题

**Sprint**: W2  **Size**: L  **Owner**: FE + DE  **PRD ref**: §3.2 自选标的

## Narrative

As kaya, I want to search a stock by symbol or Chinese/English name in the theme detail page and click to add it to the theme, so that I can build the watchlist without manually typing market codes.

## AC

1. Given I'm on `/themes/[id]`, When I focus the search input and type 2+ chars, Then after 300ms debounce, I see top-10 candidates with `名称 / 代码 / 市场 / 行业`.
2. Given a candidate result, When I click it, Then `Asset` is upsert-ed by `(symbol, market)`, a `ThemeItem` is created linking to the current theme, and the result list closes.
3. Given the asset is already in this theme, When I click an existing candidate, Then no duplicate `ThemeItem` is created; a toast says "已在主题中".
4. Given the search returns 0 results, When the response lands, Then I see "未找到，试试代码（如 600519）".
5. Given network/provider failure, When the call rejects, Then a toast says "搜索失败，稍后重试" and the input remains usable; logs include provider error.
6. Given the search uses both yfinance + akshare in parallel, When provider A returns first, Then we render those immediately and merge B's results when available（progressive enhancement）.

## Non-Goals

- Bulk add via CSV / Excel（W3 import）
- 自定义搜索权重 / 偏好
- 港股、美股的 GICS 行业精度（W6 fundamental sync 时再做）

## Dependencies

- W2-01（ThemeItem 关系）
- W2-05（IQuoteProvider.search 接口）

## Notes

- BE 暴露 `themes.addAsset({ themeId, symbol, market })`，内部调 `assets.upsert` + `themeItems.create`。
- FE 用 `react-query` debounce + cancel previous query 模式，避免 race。
- 搜索结果有 `assetId`（已存在）或 `assetMeta`（待 upsert）两种形态，BE 决定。
- 港股代码归一：用户输入 `00700` → 自动补成 `0700.HK`；A 股 `600519` 同理。`src/lib/symbol-normalize.ts` 由 de-agent 落。

## Day-1 启动

de-agent 拿到 W2-05 的 IQuoteProvider 接口后，第二件事是 `search()` 实现 + symbol-normalize。
fe-agent 在 W2-04 落完后开始。
