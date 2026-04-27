# ThemeTrack · Claude Code 工作指引

> 你当前在 ThemeTrack 股票主题追踪助手的实施仓库。本文件告诉 Claude Code（以及各 sub-agent）：项目是什么、怎么协作、边界在哪里。

## 1. 项目定位
- **产品**：ThemeTrack — 股票/基金主题级追踪与资产盘点助手。
- **阶段**：MVP 实施中（14 周计划，W1–W14，见 `../ThemeTrack_执行计划_v1.0.docx`）。
- **部署**：私有化/离线优先，SQLite + Ollama + 可选 Claude API。
- **使用者**：单人（kaya），家庭 NAS 或本机运行。

## 2. 关键文档（只读，不在本仓库）
- PRD v0.3：`../股票主题追踪助手_产品设计文档.docx`
- 执行计划 v1.0：`../ThemeTrack_执行计划_v1.0.docx`
- 原型：`../ThemeTrack_原型.html`
- kaya 真实投资数据：`../../uploads/投资理财记录.xlsx`（读 `汇总2026` + `股票+基金2026`）

以上文件不 commit 进本仓库；脚本需要引用时读绝对路径。

## 3. 角色与 Sub-agent 映射
| 代号 | 角色 | Agent 文件 |
|---|---|---|
| PM | 产品经理 | `.claude/agents/pm-agent.md` |
| PjM | 项目经理 | `.claude/agents/pjm-agent.md` |
| FE | 前端开发 | `.claude/agents/fe-agent.md` |
| BE | 后端开发 | `.claude/agents/be-agent.md` |
| DE | 数据开发 | `.claude/agents/de-agent.md` |
| IE | 集成开发 | `.claude/agents/ie-agent.md` |
| QA-F | 功能测试 | `.claude/agents/qa-func-agent.md` |
| QA-I | 集成测试 | `.claude/agents/qa-int-agent.md` |

**主 Claude（协调者）**：读完本文件后识别任务类型 → 委派给对应 sub-agent。必要时多个 agent 并行（`Task` 工具同时拉起多条）。

## 4. 工作流约定
### 4.1 Sprint 启动（周一）
1. pjm-agent 读执行计划 §5 当周目标
2. pjm-agent `TaskCreate` 当周所有 Story，owner 字段写 agent-code
3. 各 agent `TaskList` 领自己的任务

### 4.2 交接（跨角色）
- A 完成 → 写 `docs/handoff/W<n>/<ticket>.md`（What built / How to call / Limits）
- A `TaskUpdate status=completed`
- B 通过 TaskList 自然领到

### 4.3 提交规范
- 分支：`feat/W<n>-<story-id>-<slug>`、`fix/W<n>-<bug-id>-<slug>`
- 提交：`<type>(<scope>): <subject> [Story W<n>-<id>]`
  - `feat(trigger): add MA crossover DSL [Story W4-03]`
  - `fix(holding): avoid NaN when quantity is 0 [Bug W4-12]`
- PR（哪怕本地开发也写 PR description）：Story 链接 + AC 勾选 + 测试截图

### 4.4 变更流程
- 需求变更：只有 pm-agent 可以改 PRD changelog；改动须在本 Sprint 边界才能进入 backlog。
- 技术变更：架构级改动需写 ADR（`docs/adr/<id>-<title>.md`），由 ie-agent 起草、kaya 终审。

## 5. 代码边界
### 5.1 领域边界
- `src/server/services/**` — 纯领域服务；**禁止** 直接访问 React / Next 请求上下文。
- `src/server/providers/**` — 外部数据抓取；**禁止** 直接写 Prisma（走 service）。
- `src/server/adapters/**` — 第三方 API 封装（AI、通知）；**禁止** 泄露原始 SDK 类型到 service。
- `src/app/**` — 仅路由 + UI；**禁止** 直接读 Prisma（走 tRPC）。

### 5.2 安全边界
- 所有 tRPC 写接口必须走 `protectedProcedure`（含口令校验）。
- 上传文件写 `data/uploads/<yyyy-mm>/<sha256>.bin`；**禁止** 用原文件名直接落盘。
- AI Prompt 模板集中 `src/server/prompts/`；禁止散落字符串拼接。

### 5.3 数据边界
- **禁止** 把持仓明细发到外部 API；`Analyst` 需走 Claude 时，`scrubHoldingContext()` 必须先把具体金额替换为百分比。

## 6. 常用命令
```bash
make dev          # next dev on :3000
make prisma       # prisma migrate dev + generate
make seed         # 读 kaya 的 Excel 导入种子
make kg           # 知识图谱抽取（W8 之后有效）
make test         # vitest + playwright 全部跑
make e2e          # 只跑 playwright
make compose-up   # docker compose 一键起
make backup       # 备份 .db + uploads
make restore FILE=./data/backup/20260430.db
```

## 7. 当前状态
- **当前 Sprint**：W1（脚手架 + 数据模型 + 本地 LLM 跑通）
- **下一 Demo**：W1 Demo（周五）
- **路线图**：Now=W1-W4 基础链路；Next=W5-W9 AI 分析师 & 研报；Later=W10-W14 资产盘点 + 私有化发布

## 8. 遇到拿不定的事
- 技术选型不确定 → 开 ADR，让 ie-agent 起草
- 需求不清晰 → 阻塞 Story，让 pm-agent 找 kaya 澄清
- 跑不起来 → 读 `docs/runbooks/` 对应章节；否则升级 pjm-agent

## 9. 不做的事
- ❌ 不重复设计已经在 PRD v0.3 里的内容
- ❌ 不引入新的云依赖（PRD §2 明确私有化）
- ❌ 不在没有 Story 的情况下写生产代码（除 infra/脚手架）
- ❌ 不直接修改 `../*.docx` 等外部文件（需要改走 docx skill）

---
*最后更新：2026-04-23（W1 Day 1）*
