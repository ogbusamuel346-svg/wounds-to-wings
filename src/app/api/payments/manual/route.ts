import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { getAnnualPassPrice } from "@/lib/payments/settings";
import { sendPaymentAdminNotification } from "@/lib/payments/admin-notifications";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireApiRole("STUDENT");
  if (auth.response) return auth.response;
  const submissions = await db.manualPaymentSubmission.findMany({
    where: { userId: auth.user!.id },
    orderBy: { submittedAt: "desc" },
    take: 10,
    select: { id: true, reference: true, amount: true, status: true, submittedAt: true, reviewedAt: true, reviewNote: true },
  });
  return NextResponse.json({
    submissions,
    account: {
      name: process.env.FLW_FIXED_ACCOUNT_NAME ?? "Samuel Ogbu Samuel Agbaji Ogbu FLW",
      bank: process.env.FLW_FIXED_ACCOUNT_BANK_NAME ?? "Flutterwave MFB (Formerly OK MFB)",
      number: process.env.FLW_FIXED_ACCOUNT_NUMBER ?? "9907481209",
    },
  });
}

export async function POST(request: Request) {
  const auth = await requireApiRole("STUDENT");
  if (auth.response) return auth.response;
  const payload = await request.json().catch(() => ({}));
  if (payload && typeof payload === "object" && "reference" in payload) {
    return NextResponse.json({ error: "You no longer need to enter a transaction reference. Just confirm that you have transferred." }, { status: 400 });
  }

  const activePending = await db.manualPaymentSubmission.count({ where: { userId: auth.user!.id, status: "PENDING" } });
  if (activePending >= 1) return NextResponse.json({ error: "Your transfer confirmation is already waiting for review." }, { status: 409 });

  const [amount, account] = await Promise.all([
    getAnnualPassPrice(),
    db.user.findUnique({ where: { id: auth.user!.id }, select: { fullName: true, email: true } }),
  ]);
  const submission = await db.manualPaymentSubmission.create({
    data: { userId: auth.user!.id, amount },
    select: { id: true, reference: true, amount: true, status: true, submittedAt: true },
  });
  let emailNotificationSent = true;
  try {
    await sendPaymentAdminNotification(
      "Student reports an annual pass transfer",
      "Transfer claim needs review",
      [
        `${account?.fullName ?? "A student"} says they have transferred ₦${amount.toLocaleString("en-NG")} to the SamEduHub fixed virtual account.`,
        `Student name: ${account?.fullName ?? "Unavailable"}. Student email: ${account?.email ?? "Unavailable"}. Submitted: ${submission.submittedAt.toISOString()}.`,
        "Check the matching incoming Flutterwave transfer and verify the amount before granting access. The student did not need to copy a transaction reference.",
      ],
    );
  } catch (error) {
    emailNotificationSent = false;
    console.error("Could not send annual-pass claim notification:", error);
  }
  return NextResponse.json({
    submission,
    emailNotificationSent,
    message: emailNotificationSent
      ? "Your confirmation was sent to SamEduHub for review."
      : "Your confirmation was saved. Email notification could not be sent, but an admin can still review it in the dashboard.",
  }, { status: 201 });
}
