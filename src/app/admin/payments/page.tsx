import Link from "next/link";
import { requirePageRole } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { LogoutButton } from "@/components/auth/logout-button";
import { ManualPaymentReview } from "@/components/admin/manual-payment-review";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  await requirePageRole("ADMIN");
  const submissions = await db.manualPaymentSubmission.findMany({
    orderBy: [{ status: "asc" }, { submittedAt: "desc" }],
    take: 100,
    select: { id: true, reference: true, amount: true, status: true, submittedAt: true, reviewNote: true, incomingTransferId: true, user: { select: { fullName: true, email: true } } },
  });
  const items = submissions.map((item) => ({ ...item, status: item.status as "PENDING" | "APPROVED" | "REJECTED", submittedAt: item.submittedAt.toISOString() }));
  const pendingCount = items.filter((item) => item.status === "PENDING").length;
  const incomingTransfers = await db.flutterwaveIncomingTransfer.findMany({
    where: { consumedAt: null },
    orderBy: { receivedAt: "desc" },
    take: 100,
    select: { id: true, transactionReference: true, flutterwaveReference: true, amount: true, currency: true, customerName: true, customerEmail: true, customerPhone: true, senderName: true, senderBank: true, senderAccount: true, receivedAt: true },
  });
  const transferItems = incomingTransfers.map((transfer) => ({ ...transfer, amount: Number(transfer.amount), receivedAt: transfer.receivedAt.toISOString() }));
  return <main className="min-h-screen bg-[#fffaf0] text-[#33251f]">
    <header className="border-b border-[#eadbc3] bg-white/90"><div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5"><Link className="flex items-center gap-3 text-xl font-extrabold text-[#612f25]" href="/admin"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#612f25] text-base text-[#ffcf61]">S</span>SamEduHub Admin</Link><LogoutButton /></div></header>
    <section className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-12"><Link href="/admin" className="text-sm font-bold text-[#612f25] hover:text-[#bd6532]">← Admin dashboard</Link><p className="mt-7 text-sm font-bold uppercase tracking-wider text-[#bd6532]">Payment review</p><h1 className="mt-2 font-serif text-3xl font-bold text-[#48261f]">Bank transfer submissions</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-[#735f52]">{pendingCount} pending {pendingCount === 1 ? "submission" : "submissions"}. Match a student confirmation with an incoming transfer of the same amount, then approve to activate the annual pass.</p><div className="mt-7"><ManualPaymentReview initialItems={items} incomingTransfers={transferItems} /></div></section>
  </main>;
}
