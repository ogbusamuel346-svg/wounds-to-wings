import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashToken } from "@/lib/auth/tokens";

export const SESSION_COOKIE = "samedu_session";
export const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 14;

export async function getCurrentUser() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await db.authSession.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: { select: { id: true, fullName: true, email: true, role: true, isActive: true } } },
  });

  if (!session || session.expiresAt <= new Date() || !session.user.isActive) {
    if (session) await db.authSession.delete({ where: { id: session.id } }).catch(() => undefined);
    return null;
  }
  return session.user;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requirePageRole(role: "STUDENT" | "ADMIN") {
  const user = await requireUser();
  if (user.role !== role && user.role !== "ADMIN") redirect("/dashboard");
  return user;
}

export async function requireApiRole(role?: "STUDENT" | "ADMIN") {
  const user = await getCurrentUser();
  if (!user) return { user: null, response: NextResponse.json({ error: "Authentication required." }, { status: 401 }) };
  if (role && user.role !== role && user.role !== "ADMIN") {
    return { user: null, response: NextResponse.json({ error: "You do not have permission to do that." }, { status: 403 }) };
  }
  return { user, response: null };
}
