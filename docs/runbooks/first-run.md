# First Run Runbook

首次跑 ThemeTrack 的完整步骤。预计 5–10 分钟（若 Ollama 模型已存在）。

## 前置

- Node 20.x
- pnpm 9.x（通过 `corepack enable` 启用）
- **Ollama 已在宿主机运行**（本机已确认：`qwen2.5:14b` + `bge-m3:latest` 均已 pull）
- Docker Desktop / OrbStack（仅 W13 生产演练需要；W1 开发跑 `pnpm dev` 不依赖）
- macOS / Linux / Windows WSL2 都行；Synology DSM 7+ 需装 Container Manager

## 步骤

### 1. 安装依赖

```bash
cd themetrack
cp .env.example .env.local
# 生成 AUTH_SECRET（64 位随机串）并手动填进 .env.local
openssl rand -hex 32
pnpm install
```

### 2. 确认 Ollama 可用

```bash
# 宿主机应已在跑 Ollama，下列命令应列出所需模型
ollama list
# 期望看到：
#   qwen2.5:14b
#   bge-m3:latest

# 冒烟测试接口
curl -s localhost:11434/api/tags | jq '.models[].name'
```

### 3. 初始化数据库

```bash
pnpm prisma migrate dev --name w1_init
# 期望：创建 data/themetrack.db 并建 24 张表
```

### 4. 导入种子（可选）

```bash
# 种子会建一个 built-in user 和默认 AllocationPlan（6 buckets）
pnpm seed
# 若 ../../uploads/投资理财记录.xlsx 存在，会预留 ImportBatch 记录，
# 真正的 Excel 导入实现在 W3 sprint 完成
```

### 5. 启动

```bash
pnpm dev
# 浏览器打开 http://localhost:3000
```

### 6. 健康检查

```bash
curl -s localhost:3000/api/health | jq
# 期望：ok:true，db.ok:true，ollama.ok:true
```

## 可选：容器化部署（W13 之前一般用不到）

如果想验证 Dockerfile 能跑起来：

```bash
make compose-up
# web 容器会通过 host.docker.internal:11434 访问宿主机 Ollama
# Linux 原生 docker 已在 compose 里声明 host-gateway，无需额外配置
```

## 常见问题

### Q. better-sqlite3 安装失败
A. Apple Silicon 需 Xcode Command Line Tools (`xcode-select --install`)；Linux 需 `build-essential` + `libsqlite3-dev`。

### Q. 容器里访问不到宿主机 Ollama
A.
- macOS / Windows Docker Desktop：`host.docker.internal` 默认可用，无需改动。
- Linux 原生 docker：compose 文件已声明 `extra_hosts: host.docker.internal:host-gateway`，25+ 版本直接生效；老版本 docker 可回退到查询 `ip route | awk '/default/ {print $3}'` 得到的网关 IP。
- 如果 Ollama 只监听 `127.0.0.1`，需要让它监听 `0.0.0.0:11434`：`OLLAMA_HOST=0.0.0.0:11434 ollama serve`。

### Q. Prisma migrate 报 "Environment variable not found: DATABASE_URL"
A. 确认 `.env.local` 存在且 `DATABASE_URL=file:../data/themetrack.db`；Prisma CLI 默认不读 `.env.local`，需要 `dotenv-cli` 或改用 `prisma migrate dev --env .env.local`。

### Q. 健康检查里 ollama.ok=false
A. 先本地试 `curl http://localhost:11434/api/tags`。如果超时，可能是 Ollama 没启动；macOS 原生 app 打开一次即可常驻，`brew services start ollama` 也行。

### Q. 想换更小/更大的模型
A. 改 `.env.local` 里的 `OLLAMA_DEFAULT_MODEL`。Embedding 模型 `bge-m3:latest` 建议不换，知识图谱检索（W8）的质量依赖它。

## 下一步

- W1 验收后，跑 `.claude/commands/sprint-kickoff.md` 2 来生成 W2 主题监控的 Story backlog
- 让 be-agent 开始实现 ThemeService + TriggerEngine 基础骨架
