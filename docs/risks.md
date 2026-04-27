# 风险登记册

> 从执行计划 §7 拷出，随项目推进更新。每条风险有 Owner 和当前状态。

| ID | 风险 | 概率 | 影响 | 缓解措施 | Owner | 状态 | 最后更新 |
|---|---|---|---|---|---|---|---|
| R-01 | 本地 LLM 回答质量不足 | 高 | 高 | 关键路径保留 Claude API 双通道；提示词库沉淀；RAG 补足上下文 | IE | Open | 2026-04-23 |
| R-02 | Tushare Token 被限流 | 中 | 中 | 本地缓存 + akshare 降级 + 夜间批量抓取 | DE | Open | 2026-04-23 |
| R-03 | 家庭 NAS 磁盘故障 | 低 | 高 | 每日 cron 备份 .db + 附件；月度远程快照 | IE | Open | 2026-04-23 |
| R-04 | Prisma SQLite 方言限制 | 中 | 中 | JSON 字段谨慎；复杂查询写 SQL view | BE | Open | 2026-04-23 |
| R-05 | W8 KG 抽取未达质量门槛 | 中 | 高 | 先跑 1957–1965 子集；滚雪球扩充；人工抽检 | DE | Open | 2026-04-23 |
| R-06 | 范围膨胀（反复加需求） | 高 | 中 | PM 守 RICE；变更走 Sprint 边界；超期进 Later | PM | Open | 2026-04-23 |
| R-07 | 单人开发专注度不足 | 中 | 中 | 每日 standup + 每周 Demo 强制闭环；3 天无提交预警 | PjM | Open | 2026-04-23 |
| R-08 | 第三方 Skill 协议变化 | 中 | 低 | 只用官方 Claude Code plugin 协议；对外保持接口抽象 | IE | Open | 2026-04-23 |
| R-09 | W2 占位 auth (x-auth-user-id header) 上线前未替换 | 中 | 高 | W3-01 必须用 session 替换；qa-int 在 W3 增加"无 header → 401"用例；PR 检查列出占位代码 grep 结果 | BE | Open | 2026-04-27 |

## 状态定义
- **Open**：风险存在，缓解措施未完全到位
- **Mitigated**：缓解措施已落地，仅需监控
- **Realized**：已发生，进入事件处理
- **Closed**：风险已消除（环境或设计变化）
