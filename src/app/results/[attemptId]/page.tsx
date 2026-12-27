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
  const unanswered = attempt.answers.filter((answer) => !answer.selectedOption).length;
  const incorrect = attempt.totalQuestions - attempt.correctAnswers - unanswered;
  const timeTaken = attempt.durationSeconds === null ? "—" : `${Math.floor(attempt.durationSeconds / 60).toString().padStart(2, "0")}:${(attempt.durationSeconds % 60).toString().padStart(2, "0")}`;
  return <main className="mx-auto min-h-screen max-w-4xl px-5 py-10 text-[#33251f] sm:px-8"><Link href="/results" className="text-sm font-semibold text-[#612f25] hover:underline">← Practice history</Link>
    <section className="mt-8 overflow-hidden rounded-3xl border border-[#eadbc3] bg-white shadow-[0_14px_40px_rgba(97,47,37,.08)]"><div className="bg-[#48261f] px-6 py-6 text-white sm:px-9 sm:py-8"><p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#ffcf61]">{attempt.practiceType === "CHAPTER" && attempt.chapter ? `Chapter ${attempt.chapter.chapterNumber}: ${attempt.chapter.title}` : attempt.practiceType === "CBT" ? "Full novel CBT" : "Random practice"}</p><h1 className="mt-2 font-serif text-3xl font-black">Practice score report</h1></div><div className="grid gap-5 p-6 sm:grid-cols-[1fr_1.4fr] sm:items-center sm:px-9 sm:py-8"><div className="rounded-2xl bg-[#fff6e5] p-5 text-center"><p className="text-xs font-extrabold uppercase tracking-[.14em] text-[#8b4b2c]">Final score</p><p className="mt-1 font-serif text-6xl font-black tracking-tight text-[#612f25]">{Math.round(Number(attempt.score))}<span className="text-3xl">%</span></p><p className="mt-2 text-sm font-bold text-[#735f52]">{attempt.correctAnswers} / {attempt.totalQuestions} marks</p></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[{ label: "Correct", value: attempt.correctAnswers, style: "bg-emerald-50 text-emerald-800" }, { label: "Incorrect", value: incorrect, style: "bg-rose-50 text-rose-800" }, { label: "Unanswered", value: unanswered, style: "bg-[#f7eddb] text-[#735f52]" }, { label: "Time used", value: timeTaken, style: "bg-[#f4f0ff] text-[#5d438b]" }].map((stat) => <div key={stat.label} className={`rounded-2xl p-4 ${stat.style}`}><p className="text-xs font-bold">{stat.label}</p><p className="mt-2 text-2xl font-extrabold tabular-nums">{stat.value}</p></div>)}</div></div></section>
    <div className="mt-7 space-y-4">{attempt.answers.map((answer, index) => <article key={answer.id} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-bold text-slate-400">QUESTION {index + 1} · <span className={answer.isCorrect ? "text-emerald-700" : "text-rose-700"}>{answer.isCorrect ? "CORRECT" : "REVIEW"}</span></p><h2 className="mt-2 font-semibold">{answer.question.questionText}</h2><ul className="mt-3 space-y-2 text-sm">{answer.question.options.map((option) => <li key={option.optionLabel} className={`rounded-lg px-3 py-2 ${option.optionLabel === answer.question.correctOption ? "bg-emerald-50 font-semibold text-emerald-800" : option.optionLabel === answer.selectedOption ? "bg-rose-50 text-rose-800" : "bg-slate-50 text-slate-600"}`}>{option.optionLabel}. {option.optionText}{option.optionLabel === answer.question.correctOption ? " · Correct answer" : ""}</li>)}</ul><p className="mt-3 rounded-lg bg-blue-50 px-3 py-2 text-sm leading-6 text-slate-700"><strong>Explanation:</strong> {answer.question.explanation}</p></article>)}</div>
  </main>;
}
