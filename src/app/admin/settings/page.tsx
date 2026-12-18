import Link from "next/link";
import { requirePageRole } from "@/lib/auth/session";
import { getAnnualPassPrice } from "@/lib/payments/settings";
import { LogoutButton } from "@/components/auth/logout-button";
import { AnnualPassPriceForm } from "@/components/admin/annual-pass-price-form";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requirePageRole("ADMIN");
  const price = await getAnnualPassPrice();
  return <main className="min-h-screen bg-[#fffaf0] text-[#33251f]">
    <header className="border-b border-[#eadbc3] bg-white/90"><div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 sm:px-8"><Link className="text-lg font-extrabold text-[#612f25]" href="/admin">SamEduHub · Admin</Link><div className="flex items-center gap-4"><Link href="/admin" className="text-sm font-semibold text-[#735f52] hover:text-[#bd6532]">Admin home</Link><LogoutButton /></div></div></header>
    <div className="mx-auto max-w-3xl px-5 py-8 sm:px-8 sm:py-10"><p className="text-sm font-bold uppercase tracking-wider text-[#bd6532]">Settings</p><h1 className="mt-1 font-serif text-3xl font-extrabold text-[#48261f]">Manage subscription</h1><p className="mt-2 text-sm leading-6 text-[#735f52]">Changes apply to new checkouts. Payments already started keep their original amount.</p><div className="mt-7"><AnnualPassPriceForm initialPrice={price} /></div></div>
  </main>;
}
