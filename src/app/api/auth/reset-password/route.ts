import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth/password";
import { resetPasswordSchema } from "@/lib/auth/validation";
import { checkAuthRateLimit } from "@/lib/auth/rate-limit";
import { hashToken } from "@/lib/auth/tokens";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const parsed = resetPasswordSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid token and matching password of at least 10 characters." }, { status: 400 });
  const { token, password } = parsed.data;
  if (!(await checkAuthRateLimit({ request, action: "reset-password", identity: token, limit: 10 }))) {
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  }

  const tokenHash = hashToken(token);
  const now = new Date();
  const record = await db.passwordResetToken.findUnique({ where: { tokenHash }, select: { id: true, userId: true, expiresAt: true } });
  if (!record || record.expiresAt <= now) return NextResponse.json({ error: "This reset link is invalid or expired." }, { status: 400 });

  const passwordHash = await hashPassword(password);
  const changed = await db.$transaction(async (tx) => {
    const consumed = await tx.passwordResetToken.deleteMany({ where: { id: record.id, expiresAt: { gt: now } } });
    if (consumed.count !== 1) return false;
    await tx.user.update({ where: { id: record.userId }, data: { passwordHash } });
    await tx.passwordResetToken.deleteMany({ where: { userId: record.userId } });
    await tx.authSession.deleteMany({ where: { userId: record.userId } });
    return true;
  });

  if (!changed) return NextResponse.json({ error: "This reset link is invalid or expired." }, { status: 400 });
  return NextResponse.json({ message: "Password updated. You can now sign in." });
}
