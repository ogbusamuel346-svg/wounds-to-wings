import "server-only";
import { db } from "@/lib/db";

export const ANNUAL_PASS_AMOUNT_KOBO = 70_000;
export const ANNUAL_PASS_CURRENCY = "NGN";

type VerifiedTransaction = {
  status: string;
  reference: string;
  amount: number;
  currency: string;
  customer?: { email?: string };
};

export async function applyAnnualPassPayment(transaction: VerifiedTransaction) {
  const payment = await db.annualPassPayment.findUnique({ where: { reference: transaction.reference }, include: { user: { select: { id: true, email: true } } } });
  if (!payment) return { ok: false as const, reason: "payment_not_found" };
  if (payment.status === "SUCCESS") return { ok: true as const, alreadyApplied: true };

  if (transaction.status !== "success" || transaction.amount !== payment.amount || transaction.currency !== payment.currency || transaction.currency !== ANNUAL_PASS_CURRENCY || transaction.customer?.email?.toLowerCase() !== payment.user.email.toLowerCase()) {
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

export async function verifyPaystackTransaction(reference: string) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) throw new Error("Paystack is not configured. Add PAYSTACK_SECRET_KEY to the server environment.");
  const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${secretKey}` },
    cache: "no-store",
  });
  const result = await response.json().catch(() => null) as { status?: boolean; data?: VerifiedTransaction } | null;
  if (!response.ok || !result?.status || !result.data) throw new Error("Paystack could not verify this payment reference.");
  return result.data;
}
