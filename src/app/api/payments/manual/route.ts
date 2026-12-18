import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { getAnnualPassPrice } from "@/lib/payments/settings";

export const runtime = "nodejs";

const submissionSchema = z.object({
  reference: z.string().trim().min(6).max(100).regex(/^[A-Za-z0-9_-]+$/, "Use the transaction reference shown by Flutterwave."),
});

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
  const parsed = submissionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Enter a valid Flutterwave transaction reference." }, { status: 400 });

  const activePending = await db.manualPaymentSubmission.count({ where: { userId: auth.user!.id, status: "PENDING" } });
  if (activePending >= 3) return NextResponse.json({ error: "You already have three payments waiting for review." }, { status: 409 });

  try {
    const submission = await db.manualPaymentSubmission.create({
      data: { userId: auth.user!.id, reference: parsed.data.reference, amount: await getAnnualPassPrice() },
      select: { id: true, reference: true, amount: true, status: true, submittedAt: true },
    });
    return NextResponse.json({ submission, message: "Payment reference submitted for admin review." }, { status: 201 });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "That transaction reference has already been submitted." }, { status: 409 });
    }
    throw error;
  }
}
