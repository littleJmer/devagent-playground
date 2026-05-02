import { PrismaClient } from '@prisma/client';

// Singleton PrismaClient.
//
// In development, ts-node / hot-reload can repeatedly evaluate this module,
// which would otherwise create a new PrismaClient (and a new connection pool)
// on every reload and eventually exhaust database connections. Caching the
// instance on `globalThis` avoids that.
//
// In production, the module is evaluated once, so a plain module-level
// instance is sufficient — but the same code path works fine.

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

export const prisma: PrismaClient =
  global.__prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  global.__prisma = prisma;
}

export default prisma;
