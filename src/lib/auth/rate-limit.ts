import "server-only";
import { createHash } from "node:crypto";
import { db } from "@/lib/db";

function digest(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export async function checkAuthRateLimit(input: {
  request: Request;
  action: string;
  identity: string;
  limit: number;
  windowMs?: number;
}): Promise<boolean> {
  const windowMs = input.windowMs ?? 15 * 60 * 1000;
  const now = new Date();
  const windowNumber = Math.floor(now.getTime() / windowMs);
  const forwarded = input.request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = input.request.headers.get("x-real-ip") ?? forwarded ?? "unknown";
  const id = digest(`${input.action}:${ip}:${input.identity.toLowerCase()}:${windowNumber}`);
  const expiresAt = new Date((windowNumber + 1) * windowMs);

  const bucket = await db.authRateLimit.upsert({
    where: { id },
    create: { id, hits: 1, expiresAt },
    update: { hits: { increment: 1 }, expiresAt },
    select: { hits: true },
  });

  if (Math.random() < 0.02) {
    void db.authRateLimit.deleteMany({ where: { expiresAt: { lt: now } } }).catch(() => undefined);
  }

  return bucket.hits <= input.limit;
}
