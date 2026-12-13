import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { tokenSchema } from "@/lib/auth/validation";
import { checkAuthRateLimit } from "@/lib/auth/rate-limit";
import { hashToken } from "@/lib/auth/tokens";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const parsed = tokenSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "This verification link is invalid or expired." }, { status: 400 });
  if (!(await checkAuthRateLimit({ request, action: "verify-email", identity: parsed.data.token, limit: 10 }))) {
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  }

  const tokenHash = hashToken(parsed.data.token);
  const now = new Date();
  const verified = await db.$transaction(async (tx) => {
    const record = await tx.emailVerificationToken.findUnique({ where: { tokenHash }, select: { id: true, userId: true, expiresAt: true } });
    if (!record || record.expiresAt <= now) return false;
    const consumed = await tx.emailVerificationToken.deleteMany({ where: { id: record.id, expiresAt: { gt: now } } });
    if (consumed.count !== 1) return false;
    await tx.user.update({ where: { id: record.userId }, data: { emailVerifiedAt: now } });
    await tx.emailVerificationToken.deleteMany({ where: { userId: record.userId } });
    return true;
  });

  if (!verified) return NextResponse.json({ error: "This verification link is invalid or expired." }, { status: 400 });
  return NextResponse.json({ message: "Email verified. You can now sign in." });
}
