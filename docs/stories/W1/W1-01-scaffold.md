# Story W1-01: 仓库脚手架初始化

**Sprint**: W1  **Size**: M  **Owner**: IE  **PRD ref**: §5 技术架构（由 ADR-001 调整）

## Narrative
As kaya, I want the ThemeTrack repo to be bootstrapped with Next.js 15, Prisma SQLite, Docker Compose, and Makefile, so that subsequent agents can clone and start building without re-deciding infrastructure.

## AC
1. Given a clean machine with Node 20 + Docker installed, When I run `pnpm install && make compose-up && make prisma && make dev`, Then `http://localhost:3000` returns the landing page within 30s.
2. Given the repo, When I run `pnpm typecheck`, Then it exits 0.
3. Given the repo, When I call `GET /api/health`, Then it returns `{ok:true, checks:{db:{ok:true}, ollama:{...}}}`.
4. Given a backup taken by `make backup`, When I wipe `data/themetrack.db` and run `make restore FILE=./data/backup/<date>/themetrack.db`, Then all previous data is accessible.
5. Given CI, When I push to `feat/**`, Then `lint + typecheck + test + build` all pass.

## Non-Goals
- Does not implement the 22-entity business logic (lands across W2–W11)
- Does not configure real auth (local password is placeholder)
- Does not include E2E tests (qa-int-agent lands them in W2+)

## Dependencies
- ADR-001 accepted
- Execution plan §2 tech stack approved

## Notes
- All holdings/theme UI is placeholder links in W1
- Ollama model pull happens on first `make compose-up` (may take 10–20 min depending on bandwidth)
