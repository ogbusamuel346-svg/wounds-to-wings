import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/auth/session";
import { db } from "@/lib/db";

export const runtime = "nodejs";

const reviewSchema = z.object({
  decision: z.enum(["APPROVED", "REJECTED"]),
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

  try {
    const result = await db.$transaction(async (tx) => {
      const updated = await tx.manualPaymentSubmission.updateMany({
        where: { id: submissionId, status: "PENDING" },
        data: { status: parsed.data.decision, reviewedAt: new Date(), reviewedById: auth.user!.id, reviewNote: parsed.data.note || null },
      });
      if (updated.count !== 1) return false;

      if (parsed.data.decision === "APPROVED") {
        const payment = await tx.manualPaymentSubmission.findUnique({ where: { id: submissionId }, select: { userId: true } });
        if (!payment) throw new Error("Payment submission could not be found.");
        const [access] = await tx.$queryRaw<{ annual_access_until: Date }[]>`
          UPDATE "users"
          SET "annual_access_until" = GREATEST(COALESCE("annual_access_until", CURRENT_TIMESTAMP), CURRENT_TIMESTAMP) + INTERVAL '365 days'
          WHERE "id" = ${payment.userId}
          RETURNING "annual_access_until"
        `;
        if (!access) throw new Error("Could not grant annual access to the student.");
      }
      return true;
    });
    if (!result) return NextResponse.json({ error: "This payment has already been reviewed." }, { status: 409 });
    return NextResponse.json({ message: parsed.data.decision === "APPROVED" ? "Payment approved and annual access granted." : "Payment submission rejected." });
  } catch {
    return NextResponse.json({ error: "Could not update this payment submission." }, { status: 500 });
  }
}
