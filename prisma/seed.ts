// prisma/seed.ts
// 从 kaya 的 Excel (../uploads/投资理财记录.xlsx) 导入种子数据。
// - 汇总2026 sheet → AllocationPlan + AllocationTarget (6 buckets)
// - 股票+基金2026 sheet → Asset + Account + Holding + Position
// 运行：pnpm seed  或  npx tsx prisma/seed.ts
// 设计约束：幂等；按 (symbol, market) 或 (name, broker) upsert。

import { PrismaClient } from "@prisma/client";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import argon2 from "argon2";

const prisma = new PrismaClient();

const EXCEL_PATH = resolve(__dirname, "../../../uploads/投资理财记录.xlsx");

async function ensureBuiltInUser() {
  const email = "kaya@themetrack.local";
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return existing;
  const passwordHash = await argon2.hash("changeme-at-first-login");
  return prisma.user.create({
    data: { email, displayName: "kaya", passwordHash },
  });
}

async function seedAllocationPlan(userId: string) {
  const planName = "2026 · 私产规划";
  const plan = await prisma.allocationPlan.upsert({
    where: { id: `seed-plan-${userId}` },
    update: {},
    create: {
      id: `seed-plan-${userId}`,
      userId,
      name: planName,
      baseCurrency: "CNY",
      isActive: true,
    },
  });

  // 6 bucket 目标（与 kaya 汇总2026 tab 保持一致）
  const buckets = [
    { bucket: "活钱", targetPct: 0.15, minPct: 0.1, maxPct: 0.2, description: "货基 / 活期 / 短债，覆盖 3 个月开销" },
    { bucket: "固收", targetPct: 0.2, minPct: 0.15, maxPct: 0.25, description: "银行理财 / 保险 / 国债" },
    { bucket: "稳健", targetPct: 0.2, minPct: 0.15, maxPct: 0.25, description: "债基 / 红利 / 均衡基金" },
    { bucket: "增值", targetPct: 0.27, minPct: 0.2, maxPct: 0.35, description: "主动权益 / 成长主题 / 个股" },
    { bucket: "养老", targetPct: 0.1, minPct: 0.08, maxPct: 0.15, description: "养老 FOF / 目标日期基金" },
    { bucket: "避险", targetPct: 0.08, minPct: 0.05, maxPct: 0.12, description: "黄金 ETF / USD 仓位" },
  ];

  for (const b of buckets) {
    await prisma.allocationTarget.upsert({
      where: { id: `seed-target-${plan.id}-${b.bucket}` },
      update: b,
      create: { id: `seed-target-${plan.id}-${b.bucket}`, planId: plan.id, ...b },
    });
  }
  return plan;
}

async function seedFromExcelIfAvailable(userId: string) {
  if (!existsSync(EXCEL_PATH)) {
    console.log(`⚠️  Excel not found at ${EXCEL_PATH}. Skipping holdings import.`);
    return;
  }
  // W3 里由 de-agent 实现真正的 Excel 导入；这里先留 TODO 并创建 ImportBatch 记录。
  await prisma.importBatch.create({
    data: {
      source: `excel:投资理财记录.xlsx:股票+基金2026`,
      rowsTotal: 0,
      rowsOk: 0,
      rowsFail: 0,
    },
  });
  console.log("ℹ️  ImportBatch placeholder created. Real import lands in W3 via de-agent.");
}

async function main() {
  console.log("→ ensure built-in user");
  const user = await ensureBuiltInUser();
  console.log(`   user: ${user.email}`);

  console.log("→ seed AllocationPlan + 6 buckets");
  const plan = await seedAllocationPlan(user.id);
  console.log(`   plan: ${plan.name}`);

  console.log("→ try excel holdings import (W3 placeholder)");
  await seedFromExcelIfAvailable(user.id);

  console.log("✓ seed done");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
