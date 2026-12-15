import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/auth/session";
import { db } from "@/lib/db";

export const runtime = "nodejs";

const profileSchema = z.object({ fullName: z.string().trim().min(2).max(100) });

export async function PATCH(request: Request) {
  const auth = await requireApiRole("STUDENT");
  if (auth.response) return auth.response;
  const parsed = profileSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a name between 2 and 100 characters." }, { status: 400 });
  const user = await db.user.update({ where: { id: auth.user!.id }, data: { fullName: parsed.data.fullName }, select: { fullName: true, email: true } });
  return NextResponse.json({ user });
}
