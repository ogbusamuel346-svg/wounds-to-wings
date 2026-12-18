import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { applyAnnualPassPayment, verifyFlutterwaveTransaction } from "@/lib/payments/flutterwave";

export const runtime = "nodejs";

type FlutterwaveEvent = { event?: string; data?: { tx_ref?: string } };

function matchesSecret(received: string | null, expected: string | undefined) {
  if (!received || !expected) return false;
  const receivedBuffer = Buffer.from(received);
  const expectedBuffer = Buffer.from(expected);
  return receivedBuffer.length === expectedBuffer.length && timingSafeEqual(receivedBuffer, expectedBuffer);
}

export async function POST(request: Request) {
  if (!matchesSecret(request.headers.get("verif-hash"), process.env.FLW_SECRET_HASH)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  let event: FlutterwaveEvent;
  try { event = await request.json() as FlutterwaveEvent; }
  catch { return NextResponse.json({ error: "Invalid webhook payload." }, { status: 400 }); }
  const reference = event.data?.tx_ref;
  if (event.event !== "charge.completed" || !reference || !/^samedu_[a-f0-9]{32}$/i.test(reference)) {
    return NextResponse.json({ received: true });
  }

  try {
    const transaction = await verifyFlutterwaveTransaction(reference);
    if (transaction.tx_ref !== reference) return NextResponse.json({ error: "Payment reference mismatch." }, { status: 400 });
    const result = await applyAnnualPassPayment(transaction);
    if (!result.ok) return NextResponse.json({ error: "Payment details could not be matched." }, { status: 400 });
    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Payment fulfillment could not be completed." }, { status: 500 });
  }
}
