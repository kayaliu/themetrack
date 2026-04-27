// src/lib/test-db.ts
// Utility for unit tests: spins up an isolated PrismaClient pointing at a
// temporary SQLite file, runs the W1 migration SQL, then tears down.
// Each test FILE gets its own DB path via the optional `suffix` argument.

import { PrismaClient } from "@prisma/client";
import BetterSqlite3 from "better-sqlite3";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const MIGRATION_SQL = resolve(
  __dirname,
  "../../prisma/migrations/20260427024823_w1_init/migration.sql",
);

export function createTestDb(): { db: PrismaClient; teardown: () => Promise<void> } {
  const dir = mkdtempSync(join(tmpdir(), "themetrack-test-"));
  const dbPath = join(dir, "test.db");
  const url = `file:${dbPath}`;

  // Bootstrap schema directly via better-sqlite3 (synchronous, fast)
  const sqlite = new BetterSqlite3(dbPath);
  const sql = readFileSync(MIGRATION_SQL, "utf-8");
  // Execute each statement separately (better-sqlite3 exec handles multi-stmt)
  sqlite.exec(sql);
  sqlite.close();

  const client = new PrismaClient({ datasources: { db: { url } } });

  return {
    db: client,
    teardown: async () => {
      await client.$disconnect();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}
