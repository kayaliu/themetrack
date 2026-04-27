# Story W2-02: 主题列表页 + 新建对话框

**Sprint**: W2  **Size**: M  **Owner**: FE  **PRD ref**: §3.1 主题管理

## Narrative

As kaya, I want a `/themes` page that lists all my themes as cards plus a「新建主题」button that opens a dialog, so that I can quickly organize new investment focuses (光伏、半导体、SpaceX 链…).

## AC

1. Given I navigate to `/themes`, When the page loads, Then themes are fetched server-side via `themes.list` and rendered as a responsive grid (1 col mobile / 2 col tablet / 3 col desktop).
2. Given I have no themes, When the page loads, Then I see an empty state with illustration + "创建你的第一个主题" CTA that triggers the dialog.
3. Given I click "新建主题", When the dialog opens, Then I see fields: `名称*` (required), `描述`, `颜色` (6-token palette swatches), with a "创建" button disabled until name is non-empty.
4. Given I submit a valid form, When the mutation succeeds, Then the dialog closes, the list refreshes (router.refresh), and a toast confirms creation.
5. Given I click any card, When the click resolves, Then I navigate to `/themes/[id]`.
6. Given I'm on the page, When I open Lighthouse, Then performance ≥ 85, a11y ≥ 95.
7. Given I press `Cmd+K`, When the shortcut fires, Then the same dialog opens (developer-friendly shortcut, no separate spec yet).

## Non-Goals

- 拖拽排序、批量删除（later）
- 主题封面图、图标库（暂用纯色 token）
- 归档主题的入口在详情页头部，不在卡片上

## Dependencies

- W2-01（tRPC 类型）
- shadcn `Dialog` / `Card` / `Input` / `Textarea` / `Button` / `Toast` 已 generate（IE 在 W1 已经引入了 components/ui/）

## Notes

- 卡片 hover 状态：subtle elevation + border color tint = 主题 color。
- 颜色 swatch 用 `bg-{token}` + `ring-2 ring-offset-2` 选中态。
- 列表用 RSC 直拉数据，不用客户端 query；mutation 用 client-side trpc（`useMutation`）+ `router.refresh()`。
- 复用 `src/components/themes/ThemeCard.tsx`（也会被 dashboard 用）。

## Day-1 启动

fe-agent 第一件事（W2-01 还在 done in progress）：
1. 新建 `src/app/themes/page.tsx` 路由，先 hard-code 假数据展示 grid + empty state 两个分支
2. 新建 `src/components/themes/ThemeCard.tsx` + `NewThemeDialog.tsx`（先 mock 提交逻辑）
3. 待 be-agent 把 `themes.list / themes.create` 暴露后，把假数据换成真 RPC，10 分钟搞定
