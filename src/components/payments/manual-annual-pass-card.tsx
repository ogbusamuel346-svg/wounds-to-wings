"use client";

import { useEffect, useState } from "react";

type Submission = { id: string; reference: string | null; amount: number; status: "PENDING" | "APPROVED" | "REJECTED"; submittedAt: string; reviewedAt?: string | null; reviewNote?: string | null };
type Account = { name: string; bank: string; number: string };

const statusLabel = { PENDING: "Waiting for review", APPROVED: "Approved", REJECTED: "Needs attention" };

export function ManualAnnualPassCard({ price, accessUntil }: { price: number; accessUntil: string | null }) {
  const [account, setAccount] = useState<Account | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [renewalExpanded, setRenewalExpanded] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const active = accessUntil !== null && new Date(accessUntil).getTime() > Date.now();

  async function load() {
    const response = await fetch("/api/payments/manual", { cache: "no-store" });
    const result = await response.json() as { account?: Account; submissions?: Submission[]; error?: string };
    if (!response.ok) throw new Error(result.error ?? "Could not load transfer details.");
    setAccount(result.account ?? { name: "", bank: "", number: "" });
    setSubmissions(result.submissions ?? []);
  }

  useEffect(() => { void load().catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Could not load transfer details.")); }, []);

  async function copyAccount() {
    if (!account?.number) return;
    await navigator.clipboard.writeText(account.number);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  async function submit() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/payments/manual", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      const result = await response.json() as { submission?: Submission; message?: string; error?: string };
      if (!response.ok || !result.submission) throw new Error(result.error ?? "Could not submit this reference.");
      setSubmissions((current) => [result.submission!, ...current]);
      setMessage(result.message ?? "Reference submitted for review.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not submit this reference.");
    } finally {
      setBusy(false);
    }
  }

  const accountReady = Boolean(account?.name && account.bank && account.number);
  const hasPendingSubmission = submissions.some((submission) => submission.status === "PENDING");
  const expiry = active && accessUntil
    ? new Intl.DateTimeFormat("en-NG", { dateStyle: "long", timeZone: "Africa/Lagos" }).format(new Date(accessUntil))
    : null;
  return <section id="membership" className="rounded-2xl border border-[#d9b66d] bg-gradient-to-br from-[#fff6e2] to-[#f7eddb] p-5 sm:p-6">
    <p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#8b4b2c]">{active ? "Annual pass active" : "Unlock full practice"}</p>
    <h2 className="mt-1 font-serif text-xl font-black text-[#48261f]">Wounds to Wings Practice Pass <span className="whitespace-nowrap text-[#bd6532]">₦{price.toLocaleString("en-NG")} / year</span></h2>
    {active && expiry ? <div role="status" className="mt-3 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800"><span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-600 text-sm font-black text-white">✓</span><div><p className="font-extrabold">Payment successful</p><p className="mt-0.5 text-sm">Your annual pass is active until {expiry}.</p></div></div> : <p className="mt-1 text-sm leading-6 text-[#735f52]">Pay by bank transfer to SamEduHub. An admin will verify the transaction before your annual practice access is activated.</p>}

    {active && <button type="button" onClick={() => setRenewalExpanded((expanded) => !expanded)} aria-expanded={renewalExpanded} className="mt-3 rounded-lg border border-[#d9b66d] bg-white px-4 py-2 text-sm font-bold text-[#612f25] hover:bg-[#fffaf2]">{renewalExpanded ? "Hide payment details" : "Renew early"}</button>}

    {(!active || renewalExpanded) && <>
    <div className="mt-5 rounded-xl border border-[#eadbc3] bg-white p-4 sm:p-5">
      <h3 className="font-bold text-[#48261f]">1. Transfer to this account</h3>
      {accountReady ? <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
        <div><dt className="text-xs text-[#8a7767]">Account name</dt><dd className="mt-1 font-semibold text-[#33251f]">{account?.name}</dd></div>
        <div><dt className="text-xs text-[#8a7767]">Bank</dt><dd className="mt-1 font-semibold text-[#33251f]">{account?.bank}</dd></div>
        <div><dt className="text-xs text-[#8a7767]">Account number</dt><dd className="mt-1 flex items-center gap-2 font-semibold text-[#33251f]"><span>{account?.number}</span><button type="button" onClick={() => void copyAccount()} className="rounded-md bg-[#f7eddb] px-2 py-1 text-xs font-bold text-[#612f25]">{copied ? "Copied" : "Copy"}</button></dd></div>
      </dl> : <p className="mt-2 text-sm leading-6 text-amber-800">Bank transfer details are being configured. Please contact SamEduHub support.</p>}
      <p className="mt-3 text-sm font-bold text-[#612f25]">Transfer exactly ₦{price.toLocaleString("en-NG")} from your bank app.</p>
    </div>

    <div className="mt-4 rounded-xl border border-[#eadbc3] bg-white p-4 sm:p-5">
      <h3 className="font-bold text-[#48261f]">2. Tell SamEduHub you’ve transferred</h3>
      <p className="mt-2 text-sm leading-6 text-[#735f52]">Tap once after transferring. We’ll send your name and email to SamEduHub, and the admin will match your confirmation with the incoming transfer in Flutterwave. You don’t need to copy a reference.</p>
      <button type="button" onClick={() => void submit()} disabled={busy || !accountReady || hasPendingSubmission} className="mt-3 rounded-lg bg-[#612f25] px-4 py-2.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">{busy ? "Sending…" : hasPendingSubmission ? "Confirmation sent for review" : "I have transferred"}</button>
      {message && <p role="status" className="mt-3 text-sm font-semibold text-emerald-700">{message}</p>}
      {error && <p role="alert" className="mt-3 text-sm font-semibold text-rose-700">{error}</p>}
      <p className="mt-3 text-xs leading-5 text-[#8a7767]">Your pass is activated only after an admin confirms the matching payment and amount in Flutterwave.</p>
    </div>
    </>}

    {submissions.some((submission) => !active || submission.status !== "APPROVED") && <div className="mt-4 rounded-xl border border-[#eadbc3] bg-white p-4 sm:p-5"><h3 className="font-bold text-[#48261f]">Your transfer status</h3><ul className="mt-3 divide-y divide-[#f1e5d2]">{submissions.filter((submission) => !active || submission.status !== "APPROVED").map((submission) => <li key={submission.id} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"><div className="min-w-0"><p className="text-sm font-semibold text-[#33251f]">{submission.reference ?? "Bank transfer confirmation"}</p><p className="mt-1 text-xs text-[#8a7767]">₦{submission.amount.toLocaleString("en-NG")} · {new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeZone: "Africa/Lagos" }).format(new Date(submission.submittedAt))}{submission.reviewNote ? ` · ${submission.reviewNote}` : ""}</p></div><span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${submission.status === "APPROVED" ? "bg-emerald-50 text-emerald-700" : submission.status === "REJECTED" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-800"}`}>{statusLabel[submission.status]}</span></li>)}</ul></div>}
  </section>;
}
