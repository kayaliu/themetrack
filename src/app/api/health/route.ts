// GET /api/health
// 返回服务健康状态，用于 docker healthcheck 与 qa-int-agent 的 E2E 冒烟。

import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const started = Date.now();
  const checks: Record<string, { ok: boolean; latencyMs: number; error?: string }> = {};

  // DB
  try {
    const t0 = Date.now();
    await db.$queryRaw`SELECT 1`;
    checks.db = { ok: true, latencyMs: Date.now() - t0 };
  } catch (e: any) {
    checks.db = { ok: false, latencyMs: 0, error: String(e?.message || e) };
  }

  // Ollama (best-effort; 离线模式下允许 fail)
  try {
    const t0 = Date.now();
    const r = await fetch(`${process.env.OLLAMA_BASE_URL || "http://localhost:11434"}/api/tags`, {
      signal: AbortSignal.timeout(2000),
    });
    checks.ollama = { ok: r.ok, latencyMs: Date.now() - t0 };
  } catch (e: any) {
    checks.ollama = { ok: false, latencyMs: 0, error: String(e?.message || e) };
  }

  const overallOk = checks.db.ok; // Ollama 可选；DB 为必要条件
  return NextResponse.json(
    {
      ok: overallOk,
      version: "0.0.1",
      checks,
      totalMs: Date.now() - started,
      timestamp: new Date().toISOString(),
    },
    { status: overallOk ? 200 : 503 }
  );
}
