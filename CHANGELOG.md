# Changelog

本文档遵循 [Keep a Changelog](https://keepachangelog.com/) 规范，版本号遵循 [Semantic Versioning](https://semver.org/)。

## [Unreleased] — W1 (2026-04-23 ~ 2026-04-27)
### Added
- 仓库初始化，8 个 sub-agent 定义，CLAUDE.md 工作指引
- Prisma SQLite schema 覆盖 22 个实体（见 `prisma/schema.prisma`）
- Docker Compose（Next.js + Ollama）
- `/api/health` 健康检查路由
- 首页占位 + 主布局
- GitHub Actions CI（lint + typecheck + build）
- Makefile 汇总常用命令

## [0.0.1] — 2026-04-23
### Added
- 从 PRD v0.3 启动实施阶段
- 确认私有化部署方向（ADR-001）
