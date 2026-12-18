import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { DEFAULT_ANNUAL_PASS_PRICE } from "@/lib/payments/settings";

export const runtime = "nodejs";

const priceSchema = z.object({ price: z.number().int().min(100).max(1_000_000) });

export async function POST(request: Request) {
  const auth = await requireApiRole("ADMIN");
  if (auth.response) return auth.response;
  const parsed = priceSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a whole naira amount between ₦100 and ₦1,000,000." }, { status: 400 });
  const settings = await db.appSetting.upsert({
    where: { id: "global" },
    create: { id: "global", annualPassPrice: parsed.data.price },
    update: { annualPassPrice: parsed.data.price },
    select: { annualPassPrice: true },
  });
  return NextResponse.json({ price: settings.annualPassPrice, message: "Annual pass price updated." });
}

export async function GET() {
  const auth = await requireApiRole("ADMIN");
  if (auth.response) return auth.response;
  const settings = await db.appSetting.upsert({
    where: { id: "global" },
    create: { id: "global", annualPassPrice: DEFAULT_ANNUAL_PASS_PRICE },
    update: {},
    select: { annualPassPrice: true },
  });
  return NextResponse.json({ price: settings.annualPassPrice });
}
