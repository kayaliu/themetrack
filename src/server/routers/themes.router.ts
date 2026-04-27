// src/server/routers/themes.router.ts
// tRPC router for Theme domain.
// All write procedures use protectedProcedure (CLAUDE.md §5.2).
// Returns { data, meta } envelope per tRPC conventions in be-agent charter.

import { router, protectedProcedure } from "@/server/trpc";
import {
  CreateThemeInput,
  UpdateThemeInput,
  ArchiveThemeInput,
  ListThemesInput,
  GetThemeInput,
} from "@/lib/schemas/theme.schema";

export const themesRouter = router({
  // ---- reads (protectedProcedure — still needs auth for user isolation) ---

  list: protectedProcedure
    .input(ListThemesInput)
    .query(async ({ ctx, input }) => {
      const t0 = Date.now();
      const data = await ctx.services.theme.listThemes(ctx.user.id, input);
      return { data, meta: { count: data.length, durationMs: Date.now() - t0 } };
    }),

  get: protectedProcedure
    .input(GetThemeInput)
    .query(async ({ ctx, input }) => {
      const t0 = Date.now();
      const data = await ctx.services.theme.getTheme(ctx.user.id, input);
      return { data, meta: { durationMs: Date.now() - t0 } };
    }),

  // ---- writes -------------------------------------------------------------

  create: protectedProcedure
    .input(CreateThemeInput)
    .mutation(async ({ ctx, input }) => {
      const t0 = Date.now();
      const data = await ctx.services.theme.createTheme(ctx.user.id, input);
      return { data, meta: { durationMs: Date.now() - t0 } };
    }),

  update: protectedProcedure
    .input(UpdateThemeInput)
    .mutation(async ({ ctx, input }) => {
      const t0 = Date.now();
      const data = await ctx.services.theme.updateTheme(ctx.user.id, input);
      return { data, meta: { durationMs: Date.now() - t0 } };
    }),

  archive: protectedProcedure
    .input(ArchiveThemeInput)
    .mutation(async ({ ctx, input }) => {
      const t0 = Date.now();
      const data = await ctx.services.theme.archiveTheme(ctx.user.id, input);
      return { data, meta: { durationMs: Date.now() - t0 } };
    }),

  unarchive: protectedProcedure
    .input(ArchiveThemeInput)
    .mutation(async ({ ctx, input }) => {
      const t0 = Date.now();
      const data = await ctx.services.theme.unarchiveTheme(ctx.user.id, input);
      return { data, meta: { durationMs: Date.now() - t0 } };
    }),
});

export type ThemesRouter = typeof themesRouter;
