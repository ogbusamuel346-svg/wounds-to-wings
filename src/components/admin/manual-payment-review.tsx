"use client";

import { useState } from "react";

type Item = { id: string; reference: string; amount: number; status: "PENDING" | "APPROVED" | "REJECTED"; submittedAt: string; reviewNote: string | null; user: { fullName: string; email: string } };

export function ManualPaymentReview({ initialItems }: { initialItems: Item[] }) {
  const [items, setItems] = useState(initialItems);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function review(item: Item, decision: "APPROVED" | "REJECTED") {
    setBusyId(item.id);
    setError("");
    setMessage("");
    try {
      const response = await fetch(`/api/admin/payments/${item.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, note: notes[item.id] ?? "" }),
      });
      const result = await response.json() as { message?: string; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not update this payment.");
      setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, status: decision, reviewNote: notes[item.id] || null } : entry));
      setMessage(result.message ?? "Payment updated.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update this payment.");
    } finally {
      setBusyId("");
    }
  }

  if (items.length === 0) return <div className="rounded-2xl border border-[#eadbc3] bg-white p-8 text-center"><p className="font-bold text-[#48261f]">No transfer submissions yet</p><p className="mt-2 text-sm text-[#735f52]">Student payment references will appear here for verification.</p></div>;

  return <div className="space-y-4">{message && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">{message}</p>}{error && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">{error}</p>}
    {items.map((item) => <article key={item.id} className="rounded-2xl border border-[#eadbc3] bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wider text-[#bd6532]">{item.status === "PENDING" ? "Needs review" : item.status}</p><h2 className="mt-1 text-lg font-bold text-[#48261f]">{item.user.fullName}</h2><p className="text-sm text-[#735f52]">{item.user.email}</p></div><p className="shrink-0 rounded-xl bg-[#f7eddb] px-3 py-2 text-sm font-extrabold text-[#612f25]">₦{item.amount.toLocaleString("en-NG")}</p></div>
      <dl className="mt-4 grid gap-3 rounded-xl bg-[#fffaf0] p-4 sm:grid-cols-2"><div><dt className="text-xs text-[#8a7767]">Flutterwave transaction reference</dt><dd className="mt-1 break-all font-mono text-sm font-semibold text-[#33251f]">{item.reference}</dd></div><div><dt className="text-xs text-[#8a7767]">Submitted</dt><dd className="mt-1 text-sm font-semibold text-[#33251f]">{new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" }).format(new Date(item.submittedAt))}</dd></div></dl>
      {item.status === "PENDING" ? <><p className="mt-4 text-sm leading-6 text-[#735f52]">Find this exact reference in Flutterwave and confirm the transaction succeeded and the received amount matches before approving. Approval grants 365 days of access.</p><label className="mt-4 block text-sm font-semibold text-[#735f52]" htmlFor={`note-${item.id}`}>Review note {"(required if rejecting)"}</label><textarea id={`note-${item.id}`} value={notes[item.id] ?? ""} onChange={(event) => setNotes((current) => ({ ...current, [item.id]: event.target.value }))} maxLength={500} rows={2} placeholder="Optional for approval; explain if rejected" className="mt-1 w-full rounded-xl border border-[#dbc9ad] px-3 py-2 text-sm outline-none focus:border-[#bd6532]" /><div className="mt-3 flex flex-wrap gap-2"><button type="button" disabled={busyId === item.id} onClick={() => void review(item, "APPROVED")} className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busyId === item.id ? "Saving…" : "Approve and grant access"}</button><button type="button" disabled={busyId === item.id || !(notes[item.id] ?? "").trim()} onClick={() => void review(item, "REJECTED")} className="rounded-lg border border-rose-200 px-4 py-2.5 text-sm font-bold text-rose-700 disabled:opacity-50">Reject</button></div></> : item.reviewNote && <p className="mt-3 text-sm text-[#735f52]">Review note: {item.reviewNote}</p>}
    </article>)}
  </div>;
}
