import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { ANNUAL_PASS_CURRENCY } from "@/lib/payments/flutterwave";
import { getAnnualPassPrice } from "@/lib/payments/settings";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const auth = await requireApiRole("STUDENT");
  if (auth.response) return auth.response;
  const secretKey = process.env.FLW_SECRET_KEY;
  if (!secretKey) return NextResponse.json({ error: "Payments are not configured yet. Please contact SamEduHub support." }, { status: 503 });

  const price = await getAnnualPassPrice();
  const reference = `samedu_${randomUUID().replaceAll("-", "")}`;
  const payment = await db.annualPassPayment.create({ data: { userId: auth.user!.id, reference, amount: price, currency: ANNUAL_PASS_CURRENCY } });
  const origin = new URL(request.url).origin;
  try {
    const response = await fetch("https://api.flutterwave.com/v3/payments", {
      method: "POST",
      headers: { Authorization: `Bearer ${secretKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        tx_ref: payment.reference,
        amount: payment.amount,
        currency: payment.currency,
        redirect_url: new URL("/api/payments/flutterwave/callback", origin).toString(),
        customer: { email: auth.user!.email, name: auth.user!.fullName },
        customizations: { title: "SamEduHub Annual Practice Pass", description: "12 months of full practice access" },
      }),
      cache: "no-store",
    });
    const result = await response.json().catch(() => null) as { status?: string; message?: string; data?: { link?: string } } | null;
    if (!response.ok || result?.status !== "success" || !result.data?.link) throw new Error(result?.message || "Flutterwave could not start checkout.");
    return NextResponse.json({ checkoutUrl: result.data.link });
  } catch (cause) {
    await db.annualPassPayment.update({ where: { id: payment.id }, data: { status: "FAILED" } });
    return NextResponse.json({ error: cause instanceof Error ? cause.message : "Could not start Flutterwave checkout." }, { status: 502 });
  }
}
