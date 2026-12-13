import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { emailOnlySchema } from "@/lib/auth/validation";
import { checkAuthRateLimit } from "@/lib/auth/rate-limit";
import { createOpaqueToken, hashToken } from "@/lib/auth/tokens";
import { getAuthUrl, renderBrandedEmail, sendEmail } from "@/lib/email/sender";

export const runtime = "nodejs";
const generic = { message: "If the account needs verification, a new email will be sent." };

export async function POST(request: Request) {
  const parsed = emailOnlySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  const { email } = parsed.data;
  if (!(await checkAuthRateLimit({ request, action: "resend-verification", identity: email, limit: 3 }))) {
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  }

  const user = await db.user.findUnique({ where: { email }, select: { id: true, fullName: true, emailVerifiedAt: true, isActive: true } });
  if (!user || user.emailVerifiedAt || !user.isActive) return NextResponse.json(generic, { status: 202 });

  const rawToken = createOpaqueToken();
  await db.$transaction([
    db.emailVerificationToken.deleteMany({ where: { userId: user.id } }),
    db.emailVerificationToken.create({ data: { userId: user.id, tokenHash: hashToken(rawToken), expiresAt: new Date(Date.now() + 60 * 60 * 1000) } }),
  ]);
  try {
    const url = getAuthUrl("/verify-email", rawToken);
    const brandedEmail = renderBrandedEmail({
      preheader: "Confirm your email to activate your SamEduHub account.",
      title: "Confirm your email",
      greetingName: user.fullName,
      paragraphs: ["Use the button below to confirm your email address and activate your SamEduHub account."],
      buttonLabel: "Verify email address",
      actionUrl: url,
      expiryNote: "This verification link expires in one hour.",
      ignoreNote: "If you did not request this email, you can ignore it.",
    });
    await sendEmail({
      to: email,
      subject: "Confirm your SamEduHub email",
      text: brandedEmail.text,
      html: brandedEmail.html,
    });
  } catch (error) {
    const details = error instanceof Error ? error.message : "unknown email error";
    console.error("Verification email delivery failed", details);
    return NextResponse.json({ error: "We could not send the verification email. Please check the email service configuration in Vercel and try again." }, { status: 503 });
  }
  return NextResponse.json(generic, { status: 202 });
}
