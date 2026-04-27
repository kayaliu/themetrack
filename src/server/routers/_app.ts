// src/server/routers/_app.ts
// Root tRPC router — compose all sub-routers here.
// FE imports AppRouter type from this file for end-to-end type safety.

import { router } from "@/server/trpc";
import { themesRouter } from "@/server/routers/themes.router";

export const appRouter = router({
  themes: themesRouter,
});

export type AppRouter = typeof appRouter;
