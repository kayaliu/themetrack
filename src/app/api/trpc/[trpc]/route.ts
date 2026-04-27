// src/app/api/trpc/[trpc]/route.ts
// Next.js App Router handler for tRPC.
// Auth: reads x-auth-user-id + x-auth-user-email headers (dev mode).
// Production: replace with proper session validation.

import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { type NextRequest } from "next/server";
import { appRouter } from "@/server/routers/_app";
import { createContext, type AuthUser } from "@/server/trpc";

function resolveUser(req: NextRequest): AuthUser | null {
  const userId = req.headers.get("x-auth-user-id");
  const userEmail = req.headers.get("x-auth-user-email");
  if (userId && userEmail) return { id: userId, email: userEmail };
  return null;
}

const handler = (req: NextRequest) =>
  fetchRequestHandler({
    endpoint: "/api/trpc",
    req,
    router: appRouter,
    createContext: () => createContext(resolveUser(req)),
    onError:
      process.env.NODE_ENV === "development"
        ? ({ path, error }) => {
            console.error(`tRPC error on ${path}:`, error);
          }
        : undefined,
  });

export { handler as GET, handler as POST };
