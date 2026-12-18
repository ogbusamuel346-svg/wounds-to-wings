import "server-only";
import { db } from "@/lib/db";

export const ANNUAL_PASS_CURRENCY = "NGN";

export type VerifiedTransaction = {
  status: string;
  tx_ref: string;
  amount: number;
  currency: string;
  customer?: { email?: string };
};

export type VerifiedIncomingTransfer = {
  id: number | string;
  tx_ref?: string;
  flw_ref?: string;
  amount: number;
  currency: string;
  status: string;
  payment_type?: string;
  created_at?: string;
  customer?: { name?: string; email?: string; phone_number?: string };
};

export async function applyAnnualPassPayment(transaction: VerifiedTransaction) {
  const payment = await db.annualPassPayment.findUnique({ where: { reference: transaction.tx_ref }, include: { user: { select: { id: true, email: true } } } });
  if (!payment) return { ok: false as const, reason: "payment_not_found" };
  if (payment.status === "SUCCESS") return { ok: true as const, alreadyApplied: true };

  if (transaction.status !== "successful" || transaction.amount !== payment.amount || transaction.currency !== payment.currency || transaction.currency !== ANNUAL_PASS_CURRENCY || transaction.customer?.email?.toLowerCase() !== payment.user.email.toLowerCase()) {
    return { ok: false as const, reason: "payment_details_mismatch" };
  }

  const applied = await db.$transaction(async (tx) => {
    const claimed = await tx.annualPassPayment.updateMany({ where: { id: payment.id, status: "PENDING" }, data: { status: "SUCCESS" } });
    if (claimed.count !== 1) return false;

    const [access] = await tx.$queryRaw<{ annual_access_until: Date }[]>`
      UPDATE "users"
      SET "annual_access_until" = GREATEST(COALESCE("annual_access_until", CURRENT_TIMESTAMP), CURRENT_TIMESTAMP) + INTERVAL '365 days'
      WHERE "id" = ${payment.userId}
      RETURNING "annual_access_until"
    `;
    if (!access) throw new Error("Could not grant annual access to the account.");

    const accessEndsAt = access.annual_access_until;
    const accessStartsAt = new Date(accessEndsAt.getTime() - 365 * 24 * 60 * 60 * 1000);
    await tx.annualPassPayment.update({ where: { id: payment.id }, data: { paidAt: new Date(), accessStartsAt, accessEndsAt } });
    return true;
  });

  return applied ? { ok: true as const, alreadyApplied: false } : { ok: true as const, alreadyApplied: true };
}

export async function verifyFlutterwaveTransaction(reference: string) {
  const secretKey = process.env.FLW_SECRET_KEY;
  if (!secretKey) throw new Error("Flutterwave is not configured. Add FLW_SECRET_KEY to the server environment.");
  const url = new URL("https://api.flutterwave.com/v3/transactions/verify_by_reference");
  url.searchParams.set("tx_ref", reference);
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${secretKey}` },
    cache: "no-store",
  });
  const result = await response.json().catch(() => null) as { status?: string; data?: VerifiedTransaction } | null;
  if (!response.ok || result?.status !== "success" || !result.data) throw new Error("Flutterwave could not verify this payment reference.");
  return result.data;
}

export async function verifyFlutterwaveTransactionById(transactionId: string) {
  const secretKey = process.env.FLW_SECRET_KEY;
  if (!secretKey) throw new Error("Flutterwave is not configured. Add FLW_SECRET_KEY to the server environment.");
  if (!/^\d+$/.test(transactionId)) throw new Error("Flutterwave transaction ID is invalid.");
  const response = await fetch(`https://api.flutterwave.com/v3/transactions/${encodeURIComponent(transactionId)}/verify`, {
    headers: { Authorization: `Bearer ${secretKey}` },
    cache: "no-store",
  });
  const result = await response.json().catch(() => null) as { status?: string; data?: VerifiedIncomingTransfer } | null;
  if (!response.ok || result?.status !== "success" || !result.data) throw new Error("Flutterwave could not verify the incoming transfer.");
  return result.data;
}
