import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { renderBrandedEmail, sendEmail } from "@/lib/email/sender";

export const runtime = "nodejs";

const reviewSchema = z.object({
  decision: z.enum(["APPROVED", "REJECTED"]),
  incomingTransferId: z.string().optional(),
  note: z.string().trim().max(500).optional(),
});

export async function POST(request: Request, { params }: { params: Promise<{ submissionId: string }> }) {
  const auth = await requireApiRole("ADMIN");
  if (auth.response) return auth.response;
  const { submissionId } = await params;
  const parsed = reviewSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Choose approve or reject." }, { status: 400 });
  if (parsed.data.decision === "REJECTED" && !parsed.data.note) {
    return NextResponse.json({ error: "Add a short reason before rejecting this submission." }, { status: 400 });
  }
  if (parsed.data.decision === "APPROVED" && !parsed.data.incomingTransferId) {
    const existing = await db.manualPaymentSubmission.findUnique({ where: { id: submissionId }, select: { reference: true } });
    if (!existing?.reference) return NextResponse.json({ error: "Choose the matching Flutterwave transfer before approving." }, { status: 400 });
  }

  try {
    const result = await db.$transaction(async (tx) => {
      const submission = await tx.manualPaymentSubmission.findUnique({ where: { id: submissionId }, select: { userId: true, amount: true, status: true, reference: true } });
      if (!submission || submission.status !== "PENDING") return false;

      if (parsed.data.decision === "APPROVED" && parsed.data.incomingTransferId) {
        const matchedTransfer = await tx.flutterwaveIncomingTransfer.findUnique({ where: { id: parsed.data.incomingTransferId }, select: { amount: true, currency: true, status: true, consumedAt: true } });
        if (!matchedTransfer || matchedTransfer.consumedAt || matchedTransfer.status !== "successful" || matchedTransfer.currency !== "NGN" || Number(matchedTransfer.amount) !== submission.amount) {
          throw new Error("This transfer is unavailable or its amount does not match the annual pass.");
        }
        const consumed = await tx.flutterwaveIncomingTransfer.updateMany({ where: { id: parsed.data.incomingTransferId, consumedAt: null }, data: { consumedAt: new Date() } });
        if (consumed.count !== 1) return false;
      }

      const updated = await tx.manualPaymentSubmission.updateMany({
        where: { id: submissionId, status: "PENDING" },
        data: { status: parsed.data.decision, reviewedAt: new Date(), reviewedById: auth.user!.id, reviewNote: parsed.data.note || null, incomingTransferId: parsed.data.incomingTransferId ?? undefined },
      });
      if (updated.count !== 1) return false;

      if (parsed.data.decision === "APPROVED") {
        const [access] = await tx.$queryRaw<{ annual_access_until: Date }[]>`
          UPDATE "users"
          SET "annual_access_until" = GREATEST(COALESCE("annual_access_until", CURRENT_TIMESTAMP), CURRENT_TIMESTAMP) + INTERVAL '365 days'
          WHERE "id" = ${submission.userId}
          RETURNING "annual_access_until"
        `;
        if (!access) throw new Error("Could not grant annual access to the student.");
      }
      return true;
    });
    if (!result) return NextResponse.json({ error: "This payment has already been reviewed." }, { status: 409 });

    if (parsed.data.decision === "APPROVED") {
      const payment = await db.manualPaymentSubmission.findUnique({
        where: { id: submissionId },
        select: { amount: true, user: { select: { fullName: true, email: true, annualAccessUntil: true } } },
      });
      if (!payment) return NextResponse.json({ message: "Payment approved and annual access granted.", emailSent: false });

      const accessUntil = payment.user.annualAccessUntil
        ? new Intl.DateTimeFormat("en-NG", { dateStyle: "long", timeZone: "Africa/Lagos" }).format(payment.user.annualAccessUntil)
        : "the next 365 days";
      const dashboardUrl = process.env.AUTH_URL?.startsWith("https://")
        ? new URL("/dashboard", process.env.AUTH_URL).toString()
        : "https://wounds-to-wings.vercel.app/dashboard";
      const content = renderBrandedEmail({
        preheader: "Your SamEduHub payment has been confirmed.",
        title: "Payment confirmed",
        greetingName: payment.user.fullName,
        paragraphs: [
          `Your annual practice pass payment of ₦${payment.amount.toLocaleString("en-NG")} has been verified.`,
          `Your full practice access is active through ${accessUntil}. You can now continue with chapter practice, random practice, and timed CBT sessions.`,
        ],
        buttonLabel: "Go to your dashboard",
        actionUrl: dashboardUrl,
      });

      try {
        await sendEmail({ to: payment.user.email, subject: "SamEduHub payment confirmed", text: content.text, html: content.html });
        return NextResponse.json({ message: "Payment approved, access granted, and confirmation email sent to the student.", emailSent: true });
      } catch (error) {
        console.error("Could not send annual-pass confirmation to the student:", error);
        return NextResponse.json({ message: "Payment approved and access granted, but the confirmation email could not be delivered. Check SMTP settings.", emailSent: false });
      }
    }

    return NextResponse.json({ message: "Payment submission rejected." });
  } catch {
    return NextResponse.json({ error: "Could not update this payment submission." }, { status: 500 });
  }
}
