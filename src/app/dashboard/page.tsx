import Link from "next/link";
import { requirePageRole } from "@/lib/auth/session";
import { LogoutButton } from "@/components/auth/logout-button";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requirePageRole("STUDENT");
  return (
    <main className="min-h-screen bg-[#f7f9fc] text-[#172b45]">
      <header className="border-b border-slate-200 bg-white"><div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5"><Link className="text-xl font-extrabold text-[#164b8c]" href="/">SamEduHub</Link><LogoutButton /></div></header>
      <section className="mx-auto max-w-6xl px-6 py-12"><p className="text-sm font-semibold text-[#2878d0]">Student dashboard</p><h1 className="mt-2 text-3xl font-bold">Welcome, {user.fullName}</h1><p className="mt-3 text-slate-600">You’re signed in as {user.email}. Your practice dashboard is ready for the next study modules.</p><div className="mt-8 rounded-xl border border-slate-200 bg-white p-6"><h2 className="font-bold">Account security</h2><p className="mt-2 text-sm text-slate-600">Your email is verified. Your sign-in session is protected by an HTTP-only cookie.</p></div></section>
    </main>
  );
}
