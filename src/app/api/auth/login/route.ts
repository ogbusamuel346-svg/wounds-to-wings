import { compare } from "bcryptjs";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { loginSchema } from "@/lib/auth/validation";
import { verifyPassword } from "@/lib/auth/password";
import { checkAuthRateLimit } from "@/lib/auth/rate-limit";
import { createOpaqueToken, hashToken } from "@/lib/auth/tokens";
import { SESSION_COOKIE, SESSION_DURATION_SECONDS } from "@/lib/auth/session";

export const runtime = "nodejs";
const DUMMY_HASH = "$2b$12$.RuJiNN.UBiZILJjOBlL3ODQlY8RIsfgfVSf6d7NV1VpUOq01vZ0S";

export async function POST(request: Request) {
  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  const { email, password } = parsed.data;
  if (!(await checkAuthRateLimit({ request, action: "login", identity: email, limit: 10 }))) {
    return NextResponse.json({ error: "Too many sign-in attempts. Try again later." }, { status: 429 });
  }

  const user = await db.user.findUnique({ where: { email } });
  const passwordMatches = user ? await verifyPassword(password, user.passwordHash) : await compare(password, DUMMY_HASH);
  if (!user || !passwordMatches || !user.isActive || !user.emailVerifiedAt) {
    return NextResponse.json({ error: "We couldn’t sign you in. Check your details and verify your email address." }, { status: 401 });
  }

  const rawToken = createOpaqueToken();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_SECONDS * 1000);
  await db.authSession.create({ data: { userId: user.id, tokenHash: hashToken(rawToken), expiresAt } });

  const response = NextResponse.json({ user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role } });
  response.cookies.set(SESSION_COOKIE, rawToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
  return response;
}
