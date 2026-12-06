import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function cleanDbUrl(raw: string | undefined): string {
  if (!raw) return "";
  const match = raw.match(/postgres(?:ql)?:\/\/[^\s"']+/);
  let s = match ? match[0].trim() : raw.trim();
  if (s.includes(":6543") && !s.includes("pgbouncer=true")) {
    s += (s.includes("?") ? "&" : "?") + "pgbouncer=true";
  }
  return s;
}

export const resolvedDbUrl = cleanDbUrl(
  process.env.DATABASE_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.POSTGRES_URL ||
    process.env.DIRECT_URL
);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(resolvedDbUrl ? { datasources: { db: { url: resolvedDbUrl } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
