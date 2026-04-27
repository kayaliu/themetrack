// src/lib/env.ts
// 启动时校验环境变量；缺失 or 非法立即报错，避免生产后才发现。

import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().min(1).default("file:../data/themetrack.db"),
  AUTH_SECRET: z.string().min(16, "AUTH_SECRET must be at least 16 chars"),
  AUTH_PASSWORD_HASH: z.string().optional(),

  OLLAMA_BASE_URL: z.string().url().default("http://localhost:11434"),
  OLLAMA_DEFAULT_MODEL: z.string().default("qwen2.5:14b"),
  OLLAMA_EMBED_MODEL: z.string().default("bge-m3"),

  CLAUDE_API_KEY: z.string().optional(),
  CLAUDE_DEFAULT_MODEL: z.string().default("claude-sonnet-4-6"),

  TUSHARE_TOKEN: z.string().optional(),

  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.string().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  TELEGRAM_BOT_TOKEN: z.string().optional(),
  TELEGRAM_CHAT_ID: z.string().optional(),
  SERVERCHAN_SENDKEY: z.string().optional(),

  TZ: z.string().default("Asia/Shanghai"),
  JOB_OPEN_HHMM: z.string().default("09:30"),
  JOB_CLOSE_HHMM: z.string().default("16:00"),
  JOB_REVIEW_HHMM: z.string().default("22:00"),

  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error("❌ Invalid environment:", parsed.error.flatten().fieldErrors);
  throw new Error("Invalid environment. See .env.example.");
}

export const env = parsed.data;
