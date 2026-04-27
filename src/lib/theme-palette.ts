// src/lib/theme-palette.ts
// Shared between FE and BE (imported by zod schema + UI colour picker).
// Exactly 6 Tailwind colour tokens per PRD §3.1 / Story W2-01.

export const THEME_COLORS = [
  "blue-500",
  "emerald-500",
  "amber-500",
  "violet-500",
  "rose-500",
  "slate-500",
] as const;

export type ThemeColor = (typeof THEME_COLORS)[number];
