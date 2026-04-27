# ADR-001 · 私有化部署

**Status**: Accepted  
**Date**: 2026-04-23  
**Author**: ie-agent (起草), kaya (终审)  
**Supersedes**: PRD v0.3 §5 原云原生方案

## Context
PRD v0.3 第 5 章原定 Next.js 15 + PostgreSQL + pgvector + Redis + BullMQ + Claude API 的云原生栈。kaya 要求改为私有化/离线部署，核心诉求：
- 数据主权：持仓明细、AI 知识库、分析对话留在本机 / 家庭 NAS
- 离线韧性：断网时核心功能仍可用
- 部署成本：单人使用不值得维护云基础设施

## Decision
采用 "SQLite 一体机" 架构，单一 Docker Compose 把全部依赖打包。

| 层 | PRD 原方案 | 本期调整 |
|---|---|---|
| Web 框架 | Next.js 15 | 保持 |
| 数据库 | PostgreSQL 16 | **SQLite (WAL) + better-sqlite3** |
| 向量库 | pgvector | **sqlite-vec (embedded)** |
| 缓存/队列 | Redis + BullMQ | **SQLite-queue + p-queue** |
| 调度 | BullMQ | **node-cron (进程内)** |
| LLM | Claude Sonnet 4.6 (API) | **本地 Ollama + 可选 Claude** |
| Embedding | text-embedding-3-large | **本地 bge-m3** |
| 文件存储 | S3 | **本地 ./data/uploads** |
| 行情数据 | Polygon.io | **Tushare + yfinance + akshare** |
| 认证 | NextAuth + OAuth | **本地口令 (argon2)** |
| 部署 | Vercel / Fly.io | **Docker Compose + systemd** |

## Rejected alternatives
- **PostgreSQL + pgvector 本地 Docker**：多一个守护进程，备份迁移心智负担翻倍
- **纯前端 + IndexedDB**：无法跑后端任务（爬数据、定时、LLM batch）
- **Electron 桌面**：失去远程访问能力，包体积大

## Consequences
### Positive
- `docker compose up -d` 一条命令拉起全部依赖
- `cp ./data/themetrack.db` 完成全量备份
- 无数据出境；审计只看本机文件系统
- 断网时核心功能仍可用

### Negative & Mitigations
- **SQLite 写并发弱** → WAL 模式 + 单写进程 + 任务队列串行化；后期若需多用户切 PG
- **本地 LLM 质量低于 Claude** → 保留双通道；关键路径（股东信比对、季报摘要）默认 Claude
- **Tushare 限流** → 本地缓存 + akshare 降级 + 夜间批量

## Review trigger
- 用户数 > 5 → 重新评估数据库
- Ollama 本地推理延迟 > 60s 成常态 → 评估 vLLM 或更换模型
- 家庭宽带 IP 被墙 → 评估增加代理层
