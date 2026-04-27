// src/server/services/theme.service.ts
// Pure domain service — no Next.js / React imports allowed per CLAUDE.md §5.1.
// All public methods return DTOs (never raw Prisma types).
// Multi-entity writes use prisma.$transaction.

import type { PrismaClient } from "@prisma/client";
import { ForbiddenError, NotFoundError } from "@/lib/errors";
import type {
  ArchiveThemeInput,
  CreateThemeInput,
  GetThemeInput,
  ListThemesInput,
  ThemeDTO,
  UpdateThemeInput,
} from "@/lib/schemas/theme.schema";

// ---- private mapper -------------------------------------------------------

function toDTO(raw: {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  color: string | null;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}): ThemeDTO {
  return {
    id: raw.id,
    userId: raw.userId,
    name: raw.name,
    description: raw.description,
    color: raw.color,
    isArchived: raw.isArchived,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

// ---- service class --------------------------------------------------------

export class ThemeService {
  constructor(private readonly db: PrismaClient) {}

  /**
   * Create a new theme owned by userId.
   * AC 1: theme.userId === ctx.user.id
   */
  async createTheme(userId: string, input: CreateThemeInput): Promise<ThemeDTO> {
    const raw = await this.db.theme.create({
      data: {
        userId,
        name: input.name,
        description: input.description ?? null,
        color: input.color ?? null,
      },
    });
    return toDTO(raw);
  }

  /**
   * List themes for userId.
   * AC 2: archived themes excluded by default; user isolation enforced.
   */
  async listThemes(userId: string, input: ListThemesInput): Promise<ThemeDTO[]> {
    const raws = await this.db.theme.findMany({
      where: {
        userId,
        ...(input.includeArchived ? {} : { isArchived: false }),
      },
      orderBy: { createdAt: "desc" },
    });
    return raws.map(toDTO);
  }

  /**
   * Get a single theme by id, enforcing ownership.
   */
  async getTheme(userId: string, input: GetThemeInput): Promise<ThemeDTO> {
    const raw = await this.db.theme.findUnique({ where: { id: input.id } });
    if (!raw) throw new NotFoundError("Theme", input.id);
    if (raw.userId !== userId) throw new ForbiddenError();
    return toDTO(raw);
  }

  /**
   * Update arbitrary fields on a theme.
   * AC 3: only provided fields are mutated; other user's theme → FORBIDDEN.
   */
  async updateTheme(userId: string, input: UpdateThemeInput): Promise<ThemeDTO> {
    await this._assertOwner(input.id, userId);

    const raw = await this.db.theme.update({
      where: { id: input.id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        ...(input.color !== undefined ? { color: input.color } : {}),
      },
    });
    return toDTO(raw);
  }

  /**
   * Archive a theme (soft-delete).
   * AC 4: toggles isArchived → true; surface at service boundary for future audit hook.
   */
  async archiveTheme(userId: string, input: ArchiveThemeInput): Promise<ThemeDTO> {
    await this._assertOwner(input.id, userId);

    const raw = await this.db.theme.update({
      where: { id: input.id },
      data: { isArchived: true },
    });
    return toDTO(raw);
  }

  /**
   * Unarchive a theme.
   * AC 4: toggles isArchived → false.
   */
  async unarchiveTheme(userId: string, input: ArchiveThemeInput): Promise<ThemeDTO> {
    await this._assertOwner(input.id, userId);

    const raw = await this.db.theme.update({
      where: { id: input.id },
      data: { isArchived: false },
    });
    return toDTO(raw);
  }

  // ---- private helpers ----------------------------------------------------

  /** Assert caller owns the theme; throws NotFoundError or ForbiddenError. */
  private async _assertOwner(themeId: string, userId: string): Promise<void> {
    const existing = await this.db.theme.findUnique({
      where: { id: themeId },
      select: { userId: true },
    });
    if (!existing) throw new NotFoundError("Theme", themeId);
    if (existing.userId !== userId) throw new ForbiddenError();
  }
}
