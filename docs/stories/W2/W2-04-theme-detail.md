# Story W2-04: 主题详情页 · 标的卡片

**Sprint**: W2  **Size**: L  **Owner**: FE + BE  **PRD ref**: §3.2 主题面板

## Narrative

As kaya, I want `/themes/[id]` to show the theme header and all stocks under it as cards, each with last price, day change %, and a remove button, so that I can monitor a theme at a glance.

## AC

1. Given a theme has N items, When I open `/themes/[id]`, Then I see header (name, description, color tint, asset count) + grid of N cards.
2. Given each card, Then it shows: 中文名 / 代码 / 市场 badge / 最新价 / 当日涨跌 % (绿涨红跌按 A 股惯例) / 价格更新时间.
3. Given the price was last fetched > 15 min ago, Then the card shows a "陈旧" badge in amber.
4. Given I click "移除" on a card, When the confirm dialog says yes, Then the `ThemeItem` is deleted; the card animates out; a toast says "已移除".
5. Given the page is visible, When 5 minutes elapse, Then prices auto-refresh in the background via `useQuery({ refetchInterval: 5*60*1000 })`; refetch pauses when tab is hidden.
6. Given the page is opened, When initial render lands, Then the first paint is RSC with the latest cached prices; client-side query takes over for refreshes.
7. Given there's 1+ asset, When BE serves `/themes/[id]`, Then it triggers `quotes.fetchIfStale` so user always gets fresh-ish data on cold load.

## Non-Goals

- 分时图 / K 线（W4）
- 单只标的笔记 / 评论（later）
- 价格警报阈值（W4 trigger UI）

## Dependencies

- W2-01（Theme 数据）
- W2-05（QuoteProvider）
- W2-03（ThemeItem 已存在）

## Notes

- 涨跌色：A 股 / 港股 = 红涨绿跌；美股 = 绿涨红跌（PRD §3.2 已定）。封装到 `src/lib/price-color.ts`。
- 卡片右上角 ⋮ 菜单：移除 / 跳转外部行情（雪球链接，W6 才上）。
- 服务端 RSC 拉数据用 `prisma + src/server/services/theme-detail.ts`，**不要**直接调 tRPC（避免双跳）。
- header 的归档按钮：复用 W2-01 的 archive mutation；归档后路由到 `/themes`。

## Day-1 启动

fe-agent 在 W2-02 落完后开始 skeleton：
1. 新建 `src/app/themes/[id]/page.tsx`，先 hard-code 5 个假标的 + 假价格
2. 新建 `src/components/themes/AssetCard.tsx`
3. 等 W2-05 / W2-03 都通了，再换真数据
