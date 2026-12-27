import Link from "next/link";
import { requirePageRole } from "@/lib/auth/session";
import { LogoutButton } from "@/components/auth/logout-button";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await requirePageRole("ADMIN");
  const [students, chapters, questions, published, attempts] = await Promise.all([
    db.user.count({ where: { role: "STUDENT" } }),
    db.chapter.count({ where: { novel: { isActive: true } } }),
    db.question.count({ where: { chapter: { novel: { isActive: true } } } }),
    db.question.count({ where: { status: "PUBLISHED", chapter: { novel: { isActive: true } } } }),
    db.practiceAttempt.count(),
  ]);
  return (
    <main className="min-h-screen bg-[#fffaf0] text-[#33251f]">
      <header className="border-b border-[#eadbc3] bg-white/90"><div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5"><Link className="flex items-center gap-3 text-xl font-extrabold text-[#612f25]" href="/"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#612f25] text-base text-[#ffcf61]">S</span>SamEduHub</Link><LogoutButton /></div></header>
      <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-12"><p className="text-sm font-bold uppercase tracking-wider text-[#bd6532]">Administrator</p><h1 className="mt-2 font-serif text-3xl font-bold text-[#48261f]">Welcome, {user.fullName}</h1><p className="mt-3 text-[#735f52]">Manage the question bank and prepare verified practice content.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5"><Link href="/admin/users" className="rounded-2xl border border-[#eadbc3] bg-white p-5 shadow-sm transition hover:border-[#d6a452]"><p className="text-sm text-[#8a7767]">Registered students</p><p className="mt-2 text-3xl font-bold text-[#48261f]">{students}</p><p className="mt-2 text-xs font-bold text-[#bd6532]">View student details →</p></Link>{[["Active chapters", chapters], ["All questions", questions], ["Published", published], ["Practice sessions", attempts]].map(([label, value]) => <article key={String(label)} className="rounded-2xl border border-[#eadbc3] bg-white p-5 shadow-sm"><p className="text-sm text-[#8a7767]">{label}</p><p className="mt-2 text-3xl font-bold text-[#48261f]">{value}</p></article>)}</div>
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4"><Link href="/admin/questions" className="rounded-2xl border border-[#eadbc3] bg-white p-6 transition hover:border-[#d6a452] hover:shadow-sm"><p className="text-xs font-bold uppercase tracking-wider text-[#bd6532]">Question bank</p><h2 className="mt-2 text-lg font-bold text-[#48261f]">Create and review questions →</h2><p className="mt-2 text-sm leading-6 text-[#735f52]">Add original questions, answer choices, explanations and source pages. Publish only after review.</p></Link><Link href="/admin/payments" className="rounded-2xl border border-[#eadbc3] bg-white p-6 transition hover:border-[#d6a452] hover:shadow-sm"><p className="text-xs font-bold uppercase tracking-wider text-[#bd6532]">Bank transfers</p><h2 className="mt-2 text-lg font-bold text-[#48261f]">Review payment references →</h2><p className="mt-2 text-sm leading-6 text-[#735f52]">Check submitted transactions in Flutterwave and manually approve annual access.</p></Link><Link href="/admin/settings" className="rounded-2xl border border-[#eadbc3] bg-white p-6 transition hover:border-[#d6a452] hover:shadow-sm"><p className="text-xs font-bold uppercase tracking-wider text-[#bd6532]">Subscription settings</p><h2 className="mt-2 text-lg font-bold text-[#48261f]">Edit annual pass price →</h2><p className="mt-2 text-sm leading-6 text-[#735f52]">Set the naira price shown to students for new passes.</p></Link><div className="rounded-2xl border border-[#eadbc3] bg-[#f7eddb] p-6"><p className="text-xs font-bold uppercase tracking-wider text-[#8b4b2c]">Source material</p><h2 className="mt-2 text-lg font-bold text-[#48261f]">Wounds to Wings</h2><p className="mt-2 text-sm leading-6 text-[#735f52]">{chapters} chapter records are configured. The book pages remain pending OCR and verification; add questions from the source and record the relevant page.</p></div></div>
      </section>
    </main>
  );
}
