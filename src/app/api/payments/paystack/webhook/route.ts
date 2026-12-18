import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { applyAnnualPassPayment } from "@/lib/payments/paystack";

export const runtime = "nodejs";

type PaystackEvent = {
  event?: string;
  data?: { status?: string; reference?: string; amount?: number; currency?: string; customer?: { email?: string } };
};

export async function POST(request: Request) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  const signingSecret = process.env.PAYSTACK_WEBHOOK_SECRET;
  const currentSignature = request.headers.get("paystack-signature");
  const legacySignature = request.headers.get("x-paystack-signature");
  if ((!currentSignature && (!secretKey || !legacySignature)) || (currentSignature && !signingSecret)) {
    return NextResponse.json({ error: "Webhook signature configuration is missing." }, { status: 401 });
  }
  const rawBody = await request.text();
  let validSignature = false;

  if (currentSignature && signingSecret) {
    const fields = currentSignature.split(",").map((part) => part.trim());
    const timestamp = fields.find((part) => part.startsWith("t="))?.slice(2);
    const timestampSeconds = timestamp ? Number(timestamp) : NaN;
    const timestampIsFresh = Number.isInteger(timestampSeconds) && Math.abs(Math.floor(Date.now() / 1000) - timestampSeconds) <= 300;
    if (timestampIsFresh) {
      const expectedBuffer = createHmac("sha512", signingSecret).update(`${timestamp}.${rawBody}`).digest();
      const signatures = fields.filter((part) => part.startsWith("v1=")).map((part) => part.slice(3).split(":").at(-1) ?? "");
      validSignature = signatures.some((value) => {
        if (!/^[0-9a-f]{128}$/i.test(value)) return false;
        const receivedBuffer = Buffer.from(value, "hex");
        return expectedBuffer.length === receivedBuffer.length && timingSafeEqual(expectedBuffer, receivedBuffer);
      });
    }
  } else if (secretKey && legacySignature && /^[0-9a-f]{128}$/i.test(legacySignature)) {
    const expectedBuffer = createHmac("sha512", secretKey).update(rawBody).digest();
    const receivedBuffer = Buffer.from(legacySignature, "hex");
    validSignature = expectedBuffer.length === receivedBuffer.length && timingSafeEqual(expectedBuffer, receivedBuffer);
  }

  if (!validSignature) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  let event: PaystackEvent;
  try { event = JSON.parse(rawBody) as PaystackEvent; }
  catch { return NextResponse.json({ error: "Invalid webhook payload." }, { status: 400 }); }
  if (event.event !== "charge.success") return NextResponse.json({ received: true });
  if (!event.data?.reference || !/^samedu_[a-f0-9]{32}$/i.test(event.data.reference)) return NextResponse.json({ received: true });

  try {
    const result = await applyAnnualPassPayment({
      status: event.data.status ?? "",
      reference: event.data.reference,
      amount: event.data.amount ?? 0,
      currency: event.data.currency ?? "",
      customer: event.data.customer,
    });
    if (!result.ok) return NextResponse.json({ error: "Payment details could not be matched." }, { status: 400 });
    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Payment fulfillment could not be completed." }, { status: 500 });
  }
}
