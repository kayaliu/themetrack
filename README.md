# ThemeTrack

个人向股票/基金主题追踪与资产盘点助手，私有化部署、单机可用、可接本地或云端 LLM。

## 核心能力
- **主题监控**：围绕主题组织持仓、新闻、研报；一键关注/取消关注。
- **触发器**：价格/估值/基本面规则命中即推送信号，支持冷却期与优先级。
- **AI 分析师**：内置巴菲特/芒格/RIM/DCF 等分析师，基于知识图谱 + 方法论工具包回答你的问题；支持自定义与第三方 Skill 接入。
- **资产盘点**：多币种、多账户、多市场一次盘活；按你的目标配置出再平衡建议。

## 系统要求
- Node.js 20.x+
- Docker Desktop 或 OrbStack（运行 Ollama 所需）
- 8GB+ 内存（本地 qwen2.5:14b 运行）
- 10GB+ 磁盘（模型 + 数据 + 备份）

## 快速开始
```bash
# 1. 安装依赖
pnpm install

# 2. 拉起依赖（DB 是 SQLite，仅需 Ollama 容器）
make compose-up

# 3. 初始化数据库
make prisma

# 4. 导入种子数据（可选，需要 kaya 的 Excel）
make seed

# 5. 启动
make dev  # 访问 http://localhost:3000
```

## 目录结构
```
themetrack/
├── .claude/               # Claude Code agent & command 定义
│   ├── agents/            # 8 个工程角色 sub-agent
│   └── commands/          # sprint-kickoff / standup / handoff
├── prisma/                # 数据模型
├── src/
│   ├── app/               # Next.js 路由 (App Router)
│   ├── components/        # 复用 UI
│   ├── server/
│   │   ├── services/      # 领域服务
│   │   ├── providers/     # 外部数据源适配
│   │   ├── adapters/      # AI & 通知适配
│   │   ├── analyst-engine/  # AI 分析师引擎
│   │   └── trigger-engine/  # 规则 DSL 引擎
│   └── lib/               # shared utilities
├── scripts/               # 运维脚本（备份/恢复/KG ingest）
├── docs/                  # ADR / risks / runbooks / handoff
├── data/                  # SQLite + uploads + backup（git ignored）
└── docker-compose.yml
```

## 文档
- 产品设计：`../股票主题追踪助手_产品设计文档.docx`
- 执行计划：`../ThemeTrack_执行计划_v1.0.docx`
- 原型：`../ThemeTrack_原型.html`
- ADR：`docs/adr/`
- 风险登记：`docs/risks.md`

## License
Private · kaya 家庭使用
