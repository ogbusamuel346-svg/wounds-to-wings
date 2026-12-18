import { NextResponse } from "next/server";
import { applyAnnualPassPayment, verifyPaystackTransaction } from "@/lib/payments/paystack";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const reference = url.searchParams.get("reference");
  const destination = new URL("/dashboard#membership", url.origin);
  if (!reference || !/^samedu_[a-f0-9]{32}$/i.test(reference)) {
    destination.searchParams.set("payment", "not_verified");
    return NextResponse.redirect(destination);
  }

  try {
    const transaction = await verifyPaystackTransaction(reference);
    const result = await applyAnnualPassPayment(transaction);
    destination.searchParams.set("payment", result.ok ? "success" : "not_verified");
  } catch {
    destination.searchParams.set("payment", "pending");
  }
  return NextResponse.redirect(destination);
}
