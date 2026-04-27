.DEFAULT_GOAL := help
SHELL := /bin/bash

help: ## 列出所有命令
	@grep -E '^[a-zA-Z_-]+:.*## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-18s\033[0m %s\n", $$1, $$2}'

install: ## pnpm install
	pnpm install

dev: ## 本地启动（不拉 Ollama）
	pnpm dev

build: ## 生产构建
	pnpm build

start: ## 生产启动
	pnpm start

prisma: ## Prisma migrate + generate
	pnpm prisma migrate dev --name $(NAME)
	pnpm prisma generate

seed: ## 从 kaya Excel 导入种子
	pnpm seed

kg: ## 知识图谱抽取（W8+）
	pnpm kg:ingest

lint: ## Lint
	pnpm lint

typecheck: ## tsc --noEmit
	pnpm typecheck

test: ## 单元 + 组件测试
	pnpm test

e2e: ## Playwright
	pnpm e2e

compose-up: ## docker compose up -d (需宿主机 Ollama 已就绪)
	@echo "Checking host Ollama at http://localhost:11434 ..."
	@curl -sf http://localhost:11434/api/tags > /dev/null || (echo "❌ Host Ollama not reachable. Start it first: 'ollama serve' or open the macOS app."; exit 1)
	@ollama list | grep -q qwen2.5:14b || (echo "❌ Missing model qwen2.5:14b. Run: ollama pull qwen2.5:14b"; exit 1)
	@ollama list | grep -q bge-m3      || (echo "❌ Missing model bge-m3. Run: ollama pull bge-m3"; exit 1)
	@echo "✅ Host Ollama ready. Starting web container..."
	docker compose up -d

compose-down: ## docker compose down
	docker compose down

backup: ## 备份 .db + uploads
	bash scripts/backup.sh

restore: ## 恢复：make restore FILE=./data/backup/<date>.db
	bash scripts/restore.sh $(FILE)

clean: ## 清理构建 artifacts
	rm -rf .next dist coverage playwright-report test-results
