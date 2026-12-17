import Link from "next/link";
import { requirePageRole } from "@/lib/auth/session";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ResultsPage() {
  const user = await requirePageRole("STUDENT");
  const attempts = await db.practiceAttempt.findMany({
    where: { userId: user.id, submittedAt: { not: null } }, orderBy: { submittedAt: "desc" }, take: 100,
    select: { id: true, practiceType: true, totalQuestions: true, correctAnswers: true, score: true, submittedAt: true, chapter: { select: { chapterNumber: true, title: true } } },
  });
  return <main className="min-h-screen bg-[#fffaf0] px-5 py-10 text-[#33251f] sm:px-8"><div className="mx-auto max-w-4xl">
    <Link href="/dashboard#results" className="text-sm font-semibold text-[#612f25] hover:underline">← Back to dashboard</Link>
    <p className="mt-8 text-sm font-semibold text-[#bd6532]">Your learning activity</p><h1 className="mt-2 text-3xl font-extrabold">Practice history</h1>
    {attempts.length === 0 ? <section className="mt-7 rounded-2xl border border-[#eadbc3] bg-white p-7"><h2 className="font-bold">No completed sessions yet</h2><p className="mt-2 text-sm text-[#735f52]">Start a practice session and your score will appear here.</p><Link href="/practice" className="mt-4 inline-flex rounded-xl bg-[#612f25] px-4 py-2.5 text-sm font-bold text-white">Start practice</Link></section> : <ul className="mt-6 divide-y divide-[#f1e5d2] rounded-2xl border border-[#eadbc3] bg-white px-5">{attempts.map((attempt) => <li key={attempt.id} className="flex flex-wrap items-center justify-between gap-4 py-4"><div><p className="font-bold">{attempt.practiceType === "CHAPTER" && attempt.chapter ? `Chapter ${attempt.chapter.chapterNumber}: ${attempt.chapter.title}` : attempt.practiceType === "CBT" ? "Full novel CBT" : "Random practice"}</p><p className="mt-1 text-xs text-[#8a7767]">{attempt.correctAnswers}/{attempt.totalQuestions} correct · {attempt.submittedAt ? new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" }).format(attempt.submittedAt) : ""}</p></div><div className="flex items-center gap-3"><strong className="rounded-lg bg-[#f7eddb] px-3 py-2 text-[#612f25]">{Math.round(Number(attempt.score))}%</strong><Link className="text-sm font-semibold text-[#612f25] hover:underline" href={`/results/${attempt.id}`}>Review answers →</Link></div></li>)}</ul>}
  </div></main>;
}
