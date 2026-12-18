import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { ANNUAL_PASS_AMOUNT_KOBO, ANNUAL_PASS_CURRENCY } from "@/lib/payments/paystack";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const auth = await requireApiRole("STUDENT");
  if (auth.response) return auth.response;
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) return NextResponse.json({ error: "Payments are not configured yet. Please contact SamEduHub support." }, { status: 503 });

  const reference = `samedu_${randomUUID().replaceAll("-", "")}`;
  const payment = await db.annualPassPayment.create({ data: { userId: auth.user!.id, reference, amount: ANNUAL_PASS_AMOUNT_KOBO, currency: ANNUAL_PASS_CURRENCY } });
  const origin = new URL(request.url).origin;
  try {
    const response = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: `Bearer ${secretKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: auth.user!.email,
        amount: payment.amount,
        currency: payment.currency,
        reference: payment.reference,
        callback_url: new URL("/api/payments/paystack/callback", origin).toString(),
        metadata: { userId: auth.user!.id, product: "SamEduHub Annual Practice Pass" },
      }),
      cache: "no-store",
    });
    const result = await response.json().catch(() => null) as { status?: boolean; message?: string; data?: { authorization_url?: string } } | null;
    if (!response.ok || !result?.status || !result.data?.authorization_url) throw new Error(result?.message || "Paystack could not start checkout.");
    return NextResponse.json({ authorizationUrl: result.data.authorization_url });
  } catch (cause) {
    await db.annualPassPayment.update({ where: { id: payment.id }, data: { status: "FAILED" } });
    return NextResponse.json({ error: cause instanceof Error ? cause.message : "Could not start Paystack checkout." }, { status: 502 });
  }
}
