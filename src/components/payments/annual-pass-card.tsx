"use client";

import { useState } from "react";

export function AnnualPassCard({ accessUntil, price, compact = false }: { accessUntil: string | null; price: number; compact?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const active = accessUntil !== null && new Date(accessUntil).getTime() > Date.now();
  const expiry = active && accessUntil
    ? new Intl.DateTimeFormat("en-NG", { dateStyle: "long", timeZone: "Africa/Lagos" }).format(new Date(accessUntil))
    : null;

  async function checkout() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/payments/flutterwave/initialize", { method: "POST" });
      const result = await response.json() as { checkoutUrl?: string; error?: string };
      if (!response.ok || !result.checkoutUrl) throw new Error(result.error ?? "Could not open Flutterwave checkout.");
      window.location.assign(result.checkoutUrl);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not open Flutterwave checkout.");
      setBusy(false);
    }
  }

  return <section id="membership" className={`rounded-2xl border border-[#d9b66d] bg-gradient-to-br from-[#fff6e2] to-[#f7eddb] ${compact ? "p-4" : "p-5 sm:p-6"}`}>
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#8b4b2c]">{active ? "Annual pass active" : "Unlock full practice"}</p>
        <h2 className="mt-1 font-serif text-xl font-black text-[#48261f]">Wounds to Wings Practice Pass <span className="whitespace-nowrap text-[#bd6532]">₦{price.toLocaleString("en-NG")} / year</span></h2>
        <p className="mt-1 text-sm leading-6 text-[#735f52]">{active ? `Your full practice access is active until ${expiry}. Renewing early adds another year.` : "One payment gives you 12 months of full chapter practice, random practice and the timed CBT."}</p>
      </div>
      <button type="button" onClick={() => void checkout()} disabled={busy} className="shrink-0 rounded-xl bg-[#612f25] px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#4d241d] disabled:cursor-wait disabled:opacity-60">
        {busy ? "Opening Flutterwave…" : active ? "Extend access" : "Get annual access"}
      </button>
    </div>
    {error && <p role="alert" className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-800">{error}</p>}
    {!compact && <p className="mt-3 text-xs text-[#8a7767]">Free accounts can read every chapter summary and try up to five questions per practice session.</p>}
  </section>;
}
