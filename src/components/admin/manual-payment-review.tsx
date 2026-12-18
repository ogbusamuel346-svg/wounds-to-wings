"use client";

import { useState } from "react";

type Item = { id: string; reference: string | null; amount: number; status: "PENDING" | "APPROVED" | "REJECTED"; submittedAt: string; reviewNote: string | null; incomingTransferId: string | null; user: { fullName: string; email: string } };
type IncomingTransfer = { id: string; transactionReference: string | null; flutterwaveReference: string | null; amount: number; currency: string; customerName: string | null; customerEmail: string | null; customerPhone: string | null; senderName: string | null; senderBank: string | null; senderAccount: string | null; receivedAt: string };

export function ManualPaymentReview({ initialItems, incomingTransfers }: { initialItems: Item[]; incomingTransfers: IncomingTransfer[] }) {
  const [items, setItems] = useState(initialItems);
  const [transfers, setTransfers] = useState(incomingTransfers);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [selectedTransfers, setSelectedTransfers] = useState<Record<string, string>>({});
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
        body: JSON.stringify({ decision, note: notes[item.id] ?? "", incomingTransferId: selectedTransfers[item.id] }),
      });
      const result = await response.json() as { message?: string; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not update this payment.");
      setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, status: decision, reviewNote: notes[item.id] || null, incomingTransferId: selectedTransfers[item.id] ?? entry.incomingTransferId } : entry));
      if (decision === "APPROVED" && selectedTransfers[item.id]) setTransfers((current) => current.filter((transfer) => transfer.id !== selectedTransfers[item.id]));
      setMessage(result.message ?? "Payment updated.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update this payment.");
    } finally {
      setBusyId("");
    }
  }

  return <div className="space-y-8">{message && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">{message}</p>}{error && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">{error}</p>}
    <section><h2 className="mb-3 text-lg font-bold text-[#48261f]">Incoming Flutterwave transfers</h2>{transfers.length === 0 ? <div className="rounded-2xl border border-[#eadbc3] bg-white p-6 text-sm text-[#735f52]">No new transfer notifications yet. Transfers appear here after Flutterwave sends a webhook.</div> : <div className="space-y-3">{transfers.map((transfer) => <article key={transfer.id} className="rounded-2xl border border-[#eadbc3] bg-white p-4 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-bold text-[#48261f]">₦{transfer.amount.toLocaleString("en-NG")} {transfer.currency} · {transfer.senderName || transfer.customerName || "Payer name unavailable"}</p><p className="mt-1 text-xs text-[#8a7767]">{new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" }).format(new Date(transfer.receivedAt))} · {transfer.senderBank ?? "Bank not provided"} · {transfer.senderAccount ?? "account unavailable"}</p></div><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">Verified by Flutterwave</span></div><dl className="mt-3 grid gap-2 text-xs sm:grid-cols-2"><div><dt className="text-[#8a7767]">Transaction reference</dt><dd className="mt-1 break-all font-mono font-semibold text-[#33251f]">{transfer.transactionReference ?? "Not provided"}</dd></div><div><dt className="text-[#8a7767]">Flutterwave reference</dt><dd className="mt-1 break-all font-mono font-semibold text-[#33251f]">{transfer.flutterwaveReference ?? "Not provided"}</dd></div></dl><p className="mt-2 text-xs text-[#8a7767]">Customer: {transfer.customerName ?? "Anonymous"} · {transfer.customerEmail ?? "email unavailable"} · {transfer.customerPhone ?? "phone unavailable"}</p></article>)}</div>}</section>
    <section><h2 className="mb-3 text-lg font-bold text-[#48261f]">Student confirmations</h2>{items.length === 0 ? <div className="rounded-2xl border border-[#eadbc3] bg-white p-8 text-center"><p className="font-bold text-[#48261f]">No student confirmations yet</p><p className="mt-2 text-sm text-[#735f52]">A student’s name and email will appear after they tap “I have transferred”.</p></div> : <div className="space-y-4">{items.map((item) => <article key={item.id} className="rounded-2xl border border-[#eadbc3] bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wider text-[#bd6532]">{item.status === "PENDING" ? "Needs review" : item.status}</p><h2 className="mt-1 text-lg font-bold text-[#48261f]">{item.user.fullName}</h2><p className="text-sm text-[#735f52]">{item.user.email}</p></div><p className="shrink-0 rounded-xl bg-[#f7eddb] px-3 py-2 text-sm font-extrabold text-[#612f25]">₦{item.amount.toLocaleString("en-NG")}</p></div>
      <dl className="mt-4 grid gap-3 rounded-xl bg-[#fffaf0] p-4 sm:grid-cols-2"><div><dt className="text-xs text-[#8a7767]">Student confirms transfer of</dt><dd className="mt-1 text-sm font-bold text-[#33251f]">₦{item.amount.toLocaleString("en-NG")}</dd></div><div><dt className="text-xs text-[#8a7767]">Submitted</dt><dd className="mt-1 text-sm font-semibold text-[#33251f]">{new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" }).format(new Date(item.submittedAt))}</dd></div></dl>
      {item.status === "PENDING" ? <><p className="mt-4 text-sm leading-6 text-[#735f52]">Match this student’s claim to the corresponding successful Flutterwave transfer by amount and time. The transfer must be received for the annual pass amount before approval. Approval grants 365 days of access.</p>{!item.reference && <label className="mt-4 block text-sm font-semibold text-[#735f52]" htmlFor={`transfer-${item.id}`}>Matching incoming transfer</label>}{!item.reference && <select id={`transfer-${item.id}`} value={selectedTransfers[item.id] ?? ""} onChange={(event) => setSelectedTransfers((current) => ({ ...current, [item.id]: event.target.value }))} className="mt-1 w-full rounded-xl border border-[#dbc9ad] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#bd6532]"><option value="">Select matching transfer</option>{transfers.filter((transfer) => transfer.amount === item.amount && transfer.currency === "NGN").map((transfer) => <option key={transfer.id} value={transfer.id}>{new Intl.DateTimeFormat("en-NG", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Lagos" }).format(new Date(transfer.receivedAt))} · ₦{transfer.amount.toLocaleString("en-NG")} · {transfer.senderName || transfer.customerName || "Payer unknown"} · {transfer.flutterwaveReference ?? transfer.transactionReference ?? "no reference"}</option>)}</select>}<label className="mt-4 block text-sm font-semibold text-[#735f52]" htmlFor={`note-${item.id}`}>Review note {"(required if rejecting)"}</label><textarea id={`note-${item.id}`} value={notes[item.id] ?? ""} onChange={(event) => setNotes((current) => ({ ...current, [item.id]: event.target.value }))} maxLength={500} rows={2} placeholder="Optional for approval; explain if rejected" className="mt-1 w-full rounded-xl border border-[#dbc9ad] px-3 py-2 text-sm outline-none focus:border-[#bd6532]" /><div className="mt-3 flex flex-wrap gap-2"><button type="button" disabled={busyId === item.id || (!item.reference && !selectedTransfers[item.id])} onClick={() => void review(item, "APPROVED")} className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busyId === item.id ? "Saving…" : "Approve and grant access"}</button><button type="button" disabled={busyId === item.id || !(notes[item.id] ?? "").trim()} onClick={() => void review(item, "REJECTED")} className="rounded-lg border border-rose-200 px-4 py-2.5 text-sm font-bold text-rose-700 disabled:opacity-50">Reject</button></div></> : <p className="mt-3 text-sm text-[#735f52]">{item.status === "APPROVED" ? "Annual access granted." : `Review note: ${item.reviewNote ?? "Not approved."}`}</p>}
    </article>)}</div>}</section>
  </div>;
}
