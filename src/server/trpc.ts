// src/server/trpc.ts
// tRPC initialisation + procedure builders.
// CLAUDE.md §5.1: this file may reference Next.js headers for auth — services
// must NOT import from here.

import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { ZodError } from "zod";
import { db } from "@/lib/db";
import { DomainError, ForbiddenError, NotFoundError, ValidationError } from "@/lib/errors";
import { ThemeService } from "@/server/services/theme.service";

// ---- context --------------------------------------------------------------

export interface AuthUser {
  id: string;
  email: string;
}

export interface Context {
  user: AuthUser | null;
  db: typeof db;
  services: {
    theme: ThemeService;
  };
}

/** Called once per request (Next.js route handler passes headers). */
export function createContext(user: AuthUser | null = null): Context {
  return {
    user,
    db,
    services: {
      theme: new ThemeService(db),
    },
  };
}

// ---- tRPC init ------------------------------------------------------------

const t = initTRPC.context<Context>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        // Attach zod field-level errors for AC 5
        zodError: error.cause instanceof ZodError ? error.cause.flatten() : null,
      },
    };
  },
});

// ---- domain error → TRPCError mapping ------------------------------------

const domainErrorMiddleware = t.middleware(async ({ next }) => {
  try {
    return await next();
  } catch (err) {
    if (err instanceof TRPCError) throw err;
    if (err instanceof ValidationError) {
      throw new TRPCError({ code: "BAD_REQUEST", message: err.message, cause: err });
    }
    if (err instanceof ForbiddenError) {
      throw new TRPCError({ code: "FORBIDDEN", message: err.message, cause: err });
    }
    if (err instanceof NotFoundError) {
      throw new TRPCError({ code: "NOT_FOUND", message: err.message, cause: err });
    }
    if (err instanceof DomainError) {
      throw new TRPCError({ code: "BAD_REQUEST", message: err.message, cause: err });
    }
    throw err;
  }
});

// ---- auth guard -----------------------------------------------------------

const authMiddleware = t.middleware(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Not authenticated" });
  }
  return next({ ctx: { ...ctx, user: ctx.user } });
});

// ---- exported procedure builders ------------------------------------------

export const router = t.router;
export const publicProcedure = t.procedure.use(domainErrorMiddleware);
export const protectedProcedure = t.procedure.use(domainErrorMiddleware).use(authMiddleware);
