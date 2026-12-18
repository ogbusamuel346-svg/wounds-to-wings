import { NextResponse } from "next/server";
import { applyAnnualPassPayment, verifyFlutterwaveTransaction } from "@/lib/payments/flutterwave";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const reference = url.searchParams.get("tx_ref");
  const destination = new URL("/dashboard#membership", url.origin);
  if (!reference || !/^samedu_[a-f0-9]{32}$/i.test(reference)) {
    destination.searchParams.set("payment", "not_verified");
    return NextResponse.redirect(destination);
  }
  if (url.searchParams.get("status") !== "successful") {
    destination.searchParams.set("payment", "not_verified");
    return NextResponse.redirect(destination);
  }

  try {
    const transaction = await verifyFlutterwaveTransaction(reference);
    if (transaction.tx_ref !== reference) throw new Error("Transaction reference mismatch.");
    const result = await applyAnnualPassPayment(transaction);
    destination.searchParams.set("payment", result.ok ? "success" : "not_verified");
  } catch {
    destination.searchParams.set("payment", "pending");
  }
  return NextResponse.redirect(destination);
}
