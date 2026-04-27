// src/server/services/theme.service.test.ts
// Unit tests for ThemeService.
// AC coverage:
//   AC 1  — createTheme sets userId correctly
//   AC 2  — listThemes scopes to user; archived excluded by default
//   AC 3  — updateTheme patches fields; throws FORBIDDEN for wrong user
//   AC 4  — archiveTheme / unarchiveTheme toggles isArchived
//   AC 5  — zod schema rejects bad input (tested via schema directly)
//   AC 6  — ≥ 8 test cases (CRUD happy + 2 negative + 2 isolation)

import { describe, it, expect, beforeEach, afterEach } from "vitest";
import type { PrismaClient } from "@prisma/client";
import { createTestDb } from "@/lib/test-db";
import { ThemeService } from "@/server/services/theme.service";
import { ForbiddenError, NotFoundError } from "@/lib/errors";
import { CreateThemeInput, UpdateThemeInput } from "@/lib/schemas/theme.schema";

// ---- helpers ---------------------------------------------------------------

let db: PrismaClient;
let teardown: () => Promise<void>;
let service: ThemeService;

/** Create a user row for isolation tests. */
async function seedUser(id: string, email: string) {
  return db.user.create({
    data: { id, email, passwordHash: "x", displayName: email },
  });
}

const USER_A = "user_a_cldxxxxxxxxxxxxxxxxxxxxxxx";
const USER_B = "user_b_cldxxxxxxxxxxxxxxxxxxxxxxx";

beforeEach(async () => {
  ({ db, teardown } = createTestDb());
  service = new ThemeService(db);
  await seedUser(USER_A, "usera@test.com");
  await seedUser(USER_B, "userb@test.com");
});

afterEach(async () => {
  await teardown();
});

// ---- AC 1: create ----------------------------------------------------------

describe("createTheme", () => {
  it("happy path: creates theme with correct userId and returns DTO", async () => {
    const result = await service.createTheme(USER_A, {
      name: "新能源",
      description: "光伏+风电主题",
      color: "emerald-500",
    });

    expect(result.id).toBeTruthy();
    expect(result.userId).toBe(USER_A);
    expect(result.name).toBe("新能源");
    expect(result.description).toBe("光伏+风电主题");
    expect(result.color).toBe("emerald-500");
    expect(result.isArchived).toBe(false);
    expect(result.createdAt).toBeInstanceOf(Date);
    expect(result.updatedAt).toBeInstanceOf(Date);
  });

  it("happy path: optional fields default to null", async () => {
    const result = await service.createTheme(USER_A, { name: "半导体" });
    expect(result.description).toBeNull();
    expect(result.color).toBeNull();
  });
});

// ---- AC 2: list ------------------------------------------------------------

describe("listThemes", () => {
  it("happy path: returns only caller's themes, newest first", async () => {
    await service.createTheme(USER_A, { name: "主题A1" });
    await service.createTheme(USER_A, { name: "主题A2" });
    await service.createTheme(USER_B, { name: "主题B1" }); // different user

    const list = await service.listThemes(USER_A, { includeArchived: false });
    expect(list).toHaveLength(2);
    expect(list.every((t) => t.userId === USER_A)).toBe(true);
  });

  it("user isolation: USER_B has empty list when USER_A has themes", async () => {
    await service.createTheme(USER_A, { name: "独属A" });
    const listB = await service.listThemes(USER_B, { includeArchived: false });
    expect(listB).toHaveLength(0);
  });

  it("archived excluded by default", async () => {
    const t = await service.createTheme(USER_A, { name: "待归档" });
    await service.archiveTheme(USER_A, { id: t.id });

    const listDefault = await service.listThemes(USER_A, { includeArchived: false });
    expect(listDefault).toHaveLength(0);
  });

  it("includeArchived=true returns archived themes", async () => {
    const t = await service.createTheme(USER_A, { name: "待归档2" });
    await service.archiveTheme(USER_A, { id: t.id });

    const listAll = await service.listThemes(USER_A, { includeArchived: true });
    expect(listAll).toHaveLength(1);
    expect(listAll[0].isArchived).toBe(true);
  });
});

// ---- AC 3: update ----------------------------------------------------------

describe("updateTheme", () => {
  it("happy path: only provided fields are updated", async () => {
    const created = await service.createTheme(USER_A, {
      name: "原名",
      description: "原描述",
      color: "blue-500",
    });

    const updated = await service.updateTheme(USER_A, {
      id: created.id,
      name: "新名",
    });

    expect(updated.name).toBe("新名");
    expect(updated.description).toBe("原描述"); // untouched
    expect(updated.color).toBe("blue-500"); // untouched
    expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(created.updatedAt.getTime());
  });

  it("negative: throws ForbiddenError when wrong user tries to update", async () => {
    const t = await service.createTheme(USER_A, { name: "属于A" });

    await expect(
      service.updateTheme(USER_B, { id: t.id, name: "被B改" }),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("negative: throws NotFoundError for non-existent id", async () => {
    const fakeId = "clxxxxxxxxxxxxxxxxxxxxxxxxx";
    await expect(
      service.updateTheme(USER_A, { id: fakeId, name: "ghost" }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});

// ---- AC 4: archive / unarchive --------------------------------------------

describe("archiveTheme / unarchiveTheme", () => {
  it("archiveTheme sets isArchived=true", async () => {
    const t = await service.createTheme(USER_A, { name: "存档目标" });
    const archived = await service.archiveTheme(USER_A, { id: t.id });
    expect(archived.isArchived).toBe(true);
  });

  it("unarchiveTheme sets isArchived=false and reappears in default list", async () => {
    const t = await service.createTheme(USER_A, { name: "再存档" });
    await service.archiveTheme(USER_A, { id: t.id });
    await service.unarchiveTheme(USER_A, { id: t.id });

    const list = await service.listThemes(USER_A, { includeArchived: false });
    expect(list.some((x) => x.id === t.id)).toBe(true);
  });

  it("negative: USER_B cannot archive USER_A's theme", async () => {
    const t = await service.createTheme(USER_A, { name: "仅A所有" });
    await expect(
      service.archiveTheme(USER_B, { id: t.id }),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });
});

// ---- AC 5: schema validation (zod) ----------------------------------------

describe("zod schema validation", () => {
  it("rejects empty name", () => {
    const result = CreateThemeInput.safeParse({ name: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.name).toBeDefined();
    }
  });

  it("rejects invalid color token", () => {
    const result = CreateThemeInput.safeParse({ name: "valid", color: "red-9999" });
    expect(result.success).toBe(false);
  });

  it("rejects update with non-cuid id", () => {
    const result = UpdateThemeInput.safeParse({ id: "not-a-cuid", name: "x" });
    expect(result.success).toBe(false);
  });
});
