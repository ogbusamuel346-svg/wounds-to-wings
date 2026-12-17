import Link from "next/link";
import { requirePageRole } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { LogoutButton } from "@/components/auth/logout-button";
import { AdminQuestionWorkspace } from "@/components/admin/question-workspace";

export const dynamic = "force-dynamic";

export default async function AdminQuestionsPage() {
  await requirePageRole("ADMIN");
  const [chapters, questions] = await Promise.all([
    db.chapter.findMany({ where: { novel: { isActive: true } }, orderBy: { chapterNumber: "asc" }, select: { id: true, chapterNumber: true, title: true } }),
    db.question.findMany({ where: { chapter: { novel: { isActive: true } } }, orderBy: { createdAt: "desc" }, take: 100, select: { id: true, questionText: true, status: true, difficulty: true, category: true, sourcePage: true, createdAt: true, chapter: { select: { chapterNumber: true, title: true } }, options: { orderBy: { optionLabel: "asc" }, select: { optionLabel: true, optionText: true } } } }),
  ]);
  const initialQuestions = questions.map((question) => ({ ...question, createdAt: question.createdAt.toISOString() }));
  return <main className="min-h-screen bg-[#fffaf0] text-[#33251f]">
    <header className="border-b border-[#eadbc3] bg-white/90"><div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 sm:px-8"><Link className="text-lg font-extrabold text-[#612f25]" href="/admin">SamEduHub · Admin</Link><div className="flex items-center gap-4"><Link href="/admin" className="text-sm font-semibold text-[#735f52] hover:text-[#bd6532]">Admin home</Link><LogoutButton /></div></div></header>
    <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-10"><p className="text-sm font-bold uppercase tracking-wider text-[#bd6532]">Question bank</p><h1 className="mt-1 font-serif text-3xl font-extrabold text-[#48261f]">Create and review questions</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[#735f52]">Questions are private drafts until you check their source, options, correct answer and explanation, then publish them for students.</p><div className="mt-7"><AdminQuestionWorkspace chapters={chapters} initialQuestions={initialQuestions} /></div></div>
  </main>;
}
