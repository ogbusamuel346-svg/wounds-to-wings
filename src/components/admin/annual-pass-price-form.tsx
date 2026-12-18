"use client";

import { useState } from "react";

export function AnnualPassPriceForm({ initialPrice }: { initialPrice: number }) {
  const [price, setPrice] = useState(String(initialPrice));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch("/api/admin/settings/annual-pass", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ price: Number(price) }),
      });
      const result = await response.json() as { price?: number; message?: string; error?: string };
      if (!response.ok || typeof result.price !== "number") throw new Error(result.error ?? "Could not update the price.");
      setPrice(String(result.price));
      setMessage("Price saved. New checkouts will use this amount.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update the price.");
    } finally {
      setBusy(false);
    }
  }

  return <form onSubmit={(event) => void save(event)} className="rounded-2xl border border-[#eadbc3] bg-white p-6 shadow-sm">
    <p className="text-xs font-bold uppercase tracking-wider text-[#bd6532]">Annual practice pass</p>
    <h2 className="mt-2 text-xl font-bold text-[#48261f]">Subscription price</h2>
    <p className="mt-2 text-sm leading-6 text-[#735f52]">Set the price students pay for 12 months of full practice access. Use a whole amount in naira.</p>
    <label className="mt-5 block text-sm font-semibold text-[#48261f]">Price per year
      <div className="mt-2 flex items-center rounded-xl border border-[#d9c8ae] bg-white focus-within:border-[#bd6532] focus-within:ring-2 focus-within:ring-[#f1dfbf]"><span className="pl-4 text-[#8a7767]">₦</span><input inputMode="numeric" type="number" min="100" max="1000000" step="1" required value={price} onChange={(event) => setPrice(event.target.value)} className="w-full rounded-xl bg-transparent px-3 py-3 outline-none" /></div>
    </label>
    <p className="mt-2 text-xs text-[#8a7767]">Allowed range: ₦100–₦1,000,000.</p>
    <button type="submit" disabled={busy} className="mt-5 rounded-xl bg-[#612f25] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#4d241d] disabled:cursor-wait disabled:opacity-60">{busy ? "Saving…" : "Save price"}</button>
    {message && <p role="status" className="mt-3 text-sm text-emerald-700">{message}</p>}
    {error && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
  </form>;
}
