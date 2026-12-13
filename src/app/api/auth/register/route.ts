import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth/password";
import { registrationSchema } from "@/lib/auth/validation";
import { checkAuthRateLimit } from "@/lib/auth/rate-limit";
import { createOpaqueToken, hashToken } from "@/lib/auth/tokens";
import { getAuthUrl, renderBrandedEmail, sendEmail } from "@/lib/email/sender";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const input = await request.json().catch(() => null);
  const parsed = registrationSchema.safeParse(input);
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid name, email, and password." }, { status: 400 });

  const { fullName, email, password } = parsed.data;
  if (!(await checkAuthRateLimit({ request, action: "register", identity: email, limit: 5 }))) {
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  }

  const existing = await db.user.findUnique({ where: { email }, select: { id: true, emailVerifiedAt: true, isActive: true } });
  if (existing?.emailVerifiedAt || existing && !existing.isActive) {
    return NextResponse.json({ message: "If this address can be registered, a verification email will be sent." }, { status: 202 });
  }

  const rawToken = createOpaqueToken();
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
  let userId = existing?.id;

  try {
    if (existing) {
      await db.$transaction([
        db.emailVerificationToken.deleteMany({ where: { userId: existing.id } }),
        db.emailVerificationToken.create({ data: { userId: existing.id, tokenHash: hashToken(rawToken), expiresAt } }),
      ]);
    } else {
      const passwordHash = await hashPassword(password);
      const user = await db.user.create({
        data: { fullName, email, passwordHash, role: "STUDENT" },
        select: { id: true },
      });
      userId = user.id;
      await db.emailVerificationToken.create({ data: { userId: user.id, tokenHash: hashToken(rawToken), expiresAt } });
    }
  } catch (error) {
    if (!(error && typeof error === "object" && "code" in error && error.code === "P2002")) throw error;
    return NextResponse.json({ message: "If this address can be registered, a verification email will be sent." }, { status: 202 });
  }

  if (!userId) return NextResponse.json({ error: "We could not prepare your account. Please try again." }, { status: 500 });

  try {
    const url = getAuthUrl("/verify-email", rawToken);
    const brandedEmail = renderBrandedEmail({
      preheader: "Confirm your email to activate your SamEduHub account.",
      title: "Confirm your email",
      greetingName: fullName,
      paragraphs: ["Thanks for joining SamEduHub. Confirm this email address to activate your account and start your Wounds to Wings practice."],
      buttonLabel: "Verify email address",
      actionUrl: url,
      expiryNote: "This verification link expires in one hour.",
      ignoreNote: "If you did not create a SamEduHub account, you can ignore this email.",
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
    return NextResponse.json({ error: "Your account was created, but we could not send the verification email. Please check the email service configuration in Vercel, then use Resend verification." }, { status: 503 });
  }

  return NextResponse.json({ message: "Your account was created. Check your inbox and spam folder for the verification email." }, { status: 201 });
}
