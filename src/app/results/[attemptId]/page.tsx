import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePageRole } from "@/lib/auth/session";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ResultReviewPage({ params }: { params: Promise<{ attemptId: string }> }) {
  const user = await requirePageRole("STUDENT");
  const { attemptId } = await params;
  const attempt = await db.practiceAttempt.findFirst({
    where: { id: attemptId, userId: user.id, submittedAt: { not: null } },
    include: { chapter: { select: { chapterNumber: true, title: true } }, answers: { include: { question: { select: { questionText: true, correctOption: true, explanation: true, options: { orderBy: { optionLabel: "asc" }, select: { optionLabel: true, optionText: true } } } } } } },
  });
  if (!attempt) notFound();
  return <main className="mx-auto min-h-screen max-w-4xl px-5 py-10 text-[#172b45] sm:px-8"><Link href="/results" className="text-sm font-semibold text-[#164b8c] hover:underline">← Practice history</Link>
    <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"><p className="text-sm font-bold uppercase tracking-wider text-[#2878d0]">{attempt.practiceType === "CHAPTER" && attempt.chapter ? `Chapter ${attempt.chapter.chapterNumber}: ${attempt.chapter.title}` : attempt.practiceType === "CBT" ? "Full novel CBT" : "Random practice"}</p><h1 className="mt-2 text-3xl font-extrabold">{Math.round(Number(attempt.score))}%</h1><p className="mt-2 text-slate-600">{attempt.correctAnswers} of {attempt.totalQuestions} correct</p></section>
    <div className="mt-7 space-y-4">{attempt.answers.map((answer, index) => <article key={answer.id} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-bold text-slate-400">QUESTION {index + 1} · <span className={answer.isCorrect ? "text-emerald-700" : "text-rose-700"}>{answer.isCorrect ? "CORRECT" : "REVIEW"}</span></p><h2 className="mt-2 font-semibold">{answer.question.questionText}</h2><ul className="mt-3 space-y-2 text-sm">{answer.question.options.map((option) => <li key={option.optionLabel} className={`rounded-lg px-3 py-2 ${option.optionLabel === answer.question.correctOption ? "bg-emerald-50 font-semibold text-emerald-800" : option.optionLabel === answer.selectedOption ? "bg-rose-50 text-rose-800" : "bg-slate-50 text-slate-600"}`}>{option.optionLabel}. {option.optionText}{option.optionLabel === answer.question.correctOption ? " · Correct answer" : ""}</li>)}</ul><p className="mt-3 rounded-lg bg-blue-50 px-3 py-2 text-sm leading-6 text-slate-700"><strong>Explanation:</strong> {answer.question.explanation}</p></article>)}</div>
  </main>;
}
