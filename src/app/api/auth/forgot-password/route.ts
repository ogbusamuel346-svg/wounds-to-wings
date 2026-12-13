import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { emailOnlySchema } from "@/lib/auth/validation";
import { checkAuthRateLimit } from "@/lib/auth/rate-limit";
import { createOpaqueToken, hashToken } from "@/lib/auth/tokens";
import { getAuthUrl, renderBrandedEmail, sendEmail } from "@/lib/email/sender";

export const runtime = "nodejs";
const generic = { message: "If an active account uses that address, a password reset email will be sent." };

export async function POST(request: Request) {
  const parsed = emailOnlySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  const { email } = parsed.data;
  if (!(await checkAuthRateLimit({ request, action: "forgot-password", identity: email, limit: 3 }))) {
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  }

  const user = await db.user.findUnique({ where: { email }, select: { id: true, fullName: true, isActive: true } });
  if (!user || !user.isActive) return NextResponse.json(generic, { status: 202 });

  const rawToken = createOpaqueToken();
  await db.$transaction([
    db.passwordResetToken.deleteMany({ where: { userId: user.id } }),
    db.passwordResetToken.create({ data: { userId: user.id, tokenHash: hashToken(rawToken), expiresAt: new Date(Date.now() + 30 * 60 * 1000) } }),
  ]);
  try {
    const url = getAuthUrl("/reset-password", rawToken);
    const emailContent = renderBrandedEmail({
      preheader: "Use the secure link to choose a new SamEduHub password.",
      title: "Reset your password",
      greetingName: user.fullName,
      paragraphs: ["We received a request to reset the password for your SamEduHub account. Use the secure button below to choose a new one."],
      buttonLabel: "Choose a new password",
      actionUrl: url,
      expiryNote: "This password reset link expires in 30 minutes and can only be used once.",
      ignoreNote: "If you did not request a password reset, you can ignore this email. Your password will remain unchanged.",
    });
    await sendEmail({
      to: email,
      subject: "Reset your SamEduHub password",
      text: emailContent.text,
      html: emailContent.html,
    });
  } catch (error) {
    console.error("Password reset email delivery failed", error instanceof Error ? error.message : "unknown email error");
  }
  return NextResponse.json(generic, { status: 202 });
}
