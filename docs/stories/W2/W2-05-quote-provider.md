# Story W2-05: Quote Provider Hub

**Sprint**: W2  **Size**: L  **Owner**: DE  **PRD ref**: §5.4 数据接入层

## Narrative

As the data engineer, I want an abstract `IQuoteProvider` interface plus yfinance + akshare implementations, so that the rest of the system can fetch quotes / search assets without coupling to any vendor and we can A/B providers later.

## AC

1. Given the interface, When I read `src/server/providers/quote/IQuoteProvider.ts`, Then it defines `search(query): Candidate[]`, `getQuote({symbol, market}): Quote`, `getQuotes(batch): Quote[]`.
2. Given yfinance impl, When I call `getQuote({symbol:"AAPL", market:"US"})`, Then I get `{ price, changePct, asOf, currency }` within 2s p95; `currency = "USD"`.
3. Given akshare impl, When I call `getQuote({symbol:"600519", market:"A"})`, Then I get a CNY-denominated quote with non-null `asOf`.
4. Given any provider call, When inside the rate-limited `p-queue` (5 req/s), Then concurrent bursts of 20 finish in ≥ 4 seconds (sanity for limiter).
5. Given a transient error (5xx, timeout), When the call retries, Then it backs off `[200ms, 600ms, 1.8s]` and gives up after 3 attempts with a `ProviderError`.
6. Given a successful quote, When the call returns, Then a `DataPoint` row is upserted with `(assetId, kind="quote", metric in {"close","change_pct"}, asOf)`.
7. Given the suite, When `pnpm test src/server/providers/quote/*.test.ts` runs, Then ≥ 10 cases pass: search parsing, getQuote happy, batch, retry, rate-limit, A/HK/US round-trip, idempotency, currency mapping, asOf parsing, error wrapping.

## Non-Goals

- Tushare 接入（留 W6 fundamental sync 时一并做，避免 token 验证阻塞 W2 demo）
- WebSocket 实时流（later）
- Cache 层 / Redis（直接读 DataPoint 即可，sqlite 足够）

## Dependencies

- W1 schema（DataPoint, Asset）

## Notes

- 模块组织：
  ```
  src/server/providers/quote/
    IQuoteProvider.ts
    yfinance.provider.ts
    akshare.provider.ts
    quote-hub.ts          ← 选 provider；按 market 路由（A→akshare, US/HK→yfinance fallback akshare）
    rate-limiter.ts       ← p-queue wrapper, 5 req/s/provider
    __tests__/
  ```
- akshare 走 `python -c "import akshare ..."` 子进程？还是 HTTP 包装？**先 HTTP**：后端起一个 Python sidecar 太重。社区有 `akshare-rest` proxy，先用纯 fetch 拉东财公开接口，足够 W2 demo；W6 再考虑全量 sidecar。
- yfinance Node 端没有官方包，用 `yahoo-finance2` npm。

## Day-1 启动

de-agent 第一件事：
1. 落 `IQuoteProvider.ts` 接口 + 类型定义
2. `yfinance.provider.ts` 装 `pnpm add yahoo-finance2` 后实现 `getQuote`
3. `quote-hub.ts` 简单按 market 路由
4. 跑 1 个 happy 单测：`getQuote({symbol:"AAPL",market:"US"})` 返回非空 price
5. 同步 push 给 fe-agent，方便 W2-04 的 server fetch 接进来
