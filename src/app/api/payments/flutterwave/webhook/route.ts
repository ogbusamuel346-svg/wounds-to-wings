import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { applyAnnualPassPayment, verifyFlutterwaveTransaction, verifyFlutterwaveTransactionById } from "@/lib/payments/flutterwave";
import { db } from "@/lib/db";
import { sendPaymentAdminNotification } from "@/lib/payments/admin-notifications";

export const runtime = "nodejs";

type FlutterwaveEvent = {
  event?: string;
  data?: { id?: number | string; tx_ref?: string };
  meta_data?: { originatorname?: string; bankname?: string; originatoraccountnumber?: string };
};

function matchesSecret(received: string | null, expected: string | undefined) {
  if (!received || !expected) return false;
  const receivedBuffer = Buffer.from(received);
  const expectedBuffer = Buffer.from(expected);
  return receivedBuffer.length === expectedBuffer.length && timingSafeEqual(receivedBuffer, expectedBuffer);
}

function safeSenderAccount(value: string | undefined) {
  if (!value) return null;
  const digits = value.replace(/\D/g, "");
  return digits.length > 4 ? `••••${digits.slice(-4)}` : value.slice(0, 32);
}

export async function POST(request: Request) {
  if (!matchesSecret(request.headers.get("verif-hash"), process.env.FLW_SECRET_HASH)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  let event: FlutterwaveEvent;
  try { event = await request.json() as FlutterwaveEvent; }
  catch { return NextResponse.json({ error: "Invalid webhook payload." }, { status: 400 }); }
  if (event.event !== "charge.completed" || !event.data) return NextResponse.json({ received: true });

  const reference = event.data.tx_ref;
  if (reference && /^samedu_[a-f0-9]{32}$/i.test(reference)) {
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

  if (!event.data.id || !/^\d+$/.test(String(event.data.id))) return NextResponse.json({ received: true });
  try {
    const transaction = await verifyFlutterwaveTransactionById(String(event.data.id));
    const paymentType = transaction.payment_type?.toLowerCase().replaceAll(" ", "_");
    if (transaction.status !== "successful" || transaction.currency !== "NGN" || paymentType !== "bank_transfer" || !Number.isFinite(Number(transaction.amount)) || Number(transaction.amount) <= 0) {
      return NextResponse.json({ received: true });
    }

    const receivedAt = transaction.created_at && Number.isFinite(Date.parse(transaction.created_at)) ? new Date(transaction.created_at) : new Date();
    const transfer = await db.flutterwaveIncomingTransfer.upsert({
      where: { transactionId: String(transaction.id) },
      create: {
        transactionId: String(transaction.id),
        transactionReference: transaction.tx_ref ?? null,
        flutterwaveReference: transaction.flw_ref ?? null,
        amount: Number(transaction.amount),
        currency: transaction.currency,
        status: transaction.status,
        paymentType: transaction.payment_type ?? null,
        customerName: transaction.customer?.name ?? null,
        customerEmail: transaction.customer?.email ?? null,
        customerPhone: transaction.customer?.phone_number ?? null,
        senderName: event.meta_data?.originatorname ?? null,
        senderBank: event.meta_data?.bankname ?? null,
        senderAccount: safeSenderAccount(event.meta_data?.originatoraccountnumber ?? undefined),
        receivedAt,
      },
      update: {},
      select: { id: true, amount: true, currency: true, transactionReference: true, flutterwaveReference: true, customerName: true, customerEmail: true, customerPhone: true, senderName: true, senderBank: true, senderAccount: true, receivedAt: true, notificationSentAt: true },
    });

    if (!transfer.notificationSentAt) {
      const amount = Number(transfer.amount).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      await sendPaymentAdminNotification(
        `Flutterwave received a ₦${amount} bank transfer`,
        "New bank transfer received",
        [
          `Amount: ₦${amount} ${transfer.currency}. Transfer received: ${transfer.receivedAt.toISOString()}.`,
          `Transaction reference: ${transfer.transactionReference ?? "Not supplied"}. Flutterwave reference: ${transfer.flutterwaveReference ?? "Not supplied"}.`,
          `Payer details: ${transfer.customerName ?? "Anonymous customer"}; email ${transfer.customerEmail ?? "not provided"}; phone ${transfer.customerPhone ?? "not provided"}.`,
          `Sender details: ${transfer.senderName ?? "not provided"}; bank ${transfer.senderBank ?? "not provided"}; account ${transfer.senderAccount ?? "not provided"}. Open the admin review page and match this transfer to the student’s confirmation before granting access.`,
        ],
      );
      await db.flutterwaveIncomingTransfer.update({ where: { id: transfer.id }, data: { notificationSentAt: new Date() } });
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Incoming payment could not be saved or the admin email could not be sent." }, { status: 500 });
  }
}
