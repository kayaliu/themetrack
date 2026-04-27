// src/lib/schemas/theme.schema.ts
// Zod schemas for Theme domain — shared between FE and BE.
// FE imports for form validation; BE imports for tRPC input validation.

import { z } from "zod";
import { THEME_COLORS } from "@/lib/theme-palette";

// ---- input schemas --------------------------------------------------------

export const CreateThemeInput = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name too long"),
  description: z.string().max(500, "Description too long").optional(),
  color: z.enum(THEME_COLORS).optional(),
});
export type CreateThemeInput = z.infer<typeof CreateThemeInput>;

export const UpdateThemeInput = z.object({
  id: z.string().cuid("Invalid theme id"),
  name: z.string().min(1, "Name is required").max(100, "Name too long").optional(),
  description: z.string().max(500, "Description too long").nullable().optional(),
  color: z.enum(THEME_COLORS).nullable().optional(),
});
export type UpdateThemeInput = z.infer<typeof UpdateThemeInput>;

export const ArchiveThemeInput = z.object({
  id: z.string().cuid("Invalid theme id"),
});
export type ArchiveThemeInput = z.infer<typeof ArchiveThemeInput>;

export const ListThemesInput = z.object({
  includeArchived: z.boolean().optional().default(false),
});
export type ListThemesInput = z.infer<typeof ListThemesInput>;

export const GetThemeInput = z.object({
  id: z.string().cuid("Invalid theme id"),
});
export type GetThemeInput = z.infer<typeof GetThemeInput>;

// ---- output / DTO schemas -------------------------------------------------

export const ThemeDTO = z.object({
  id: z.string(),
  userId: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  color: z.string().nullable(),
  isArchived: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type ThemeDTO = z.infer<typeof ThemeDTO>;
