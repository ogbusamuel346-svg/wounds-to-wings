"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Chapter = { id: string; chapterNumber: number; title: string; questionCount: number };
type Question = { id: string; questionText: string; options: { optionLabel: string; optionText: string }[] };
type Answer = { questionId: string; selectedOption: string | null; isCorrect: boolean; correctOption: string; explanation: string; options: { optionLabel: string; optionText: string }[] };
type Review = { score: number; correctAnswers: number; totalQuestions: number; answers: Answer[] };

export function PracticeWorkspace({ chapters, publishedQuestionCount, initialMode = "CHAPTER" }: { chapters: Chapter[]; publishedQuestionCount: number; initialMode?: "CHAPTER" | "RANDOM" | "CBT" }) {
  const [mode, setMode] = useState<"CHAPTER" | "RANDOM" | "CBT">(initialMode);
  const [chapterId, setChapterId] = useState(chapters[0]?.id ?? "");
  const [questionCount, setQuestionCount] = useState(10);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [attemptId, setAttemptId] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [review, setReview] = useState<Review | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(30 * 60);

  const submit = useCallback(async () => {
    if (!attemptId || busy || review) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/practice/${attemptId}/submit`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: questions.map((question) => ({ questionId: question.id, selectedOption: answers[question.id] ?? null })) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not submit your practice session.");
      setReview(data);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not submit your practice session.");
    } finally { setBusy(false); }
  }, [answers, attemptId, busy, questions, review]);

  useEffect(() => {
    if (mode !== "CBT" || !attemptId || review) return;
    if (secondsLeft <= 0) { void submit(); return; }
    const timer = window.setTimeout(() => setSecondsLeft((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [attemptId, mode, review, secondsLeft, submit]);

  async function start() {
    setBusy(true); setError(""); setReview(null); setAnswers({});
    try {
      const response = await fetch("/api/practice/start", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode, chapterId: mode === "CHAPTER" ? chapterId : undefined, questionCount: mode === "RANDOM" ? questionCount : undefined }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not start practice.");
      setQuestions(data.questions); setAttemptId(data.attemptId); setSecondsLeft(30 * 60);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not start practice."); }
    finally { setBusy(false); }
  }

  function leaveSession() { setAttemptId(""); setQuestions([]); setReview(null); setAnswers({}); }
  if (attemptId && review) return <main className="mx-auto min-h-screen max-w-4xl px-5 py-10 text-[#33251f] sm:px-8">
    <Link href="/dashboard#results" className="text-sm font-semibold text-[#612f25] hover:underline">← Back to dashboard</Link>
    <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9"><p className="text-sm font-bold uppercase tracking-wider text-[#bd6532]">Practice complete</p><h1 className="mt-2 text-3xl font-extrabold">Your score: {Math.round(review.score)}%</h1><p className="mt-2 text-slate-600">{review.correctAnswers} of {review.totalQuestions} correct. Your result has been saved.</p></section>
    <h2 className="mb-4 mt-9 text-xl font-bold">Answer review</h2>
    <div className="space-y-4">{questions.map((question, index) => { const answer = review.answers.find((item) => item.questionId === question.id)!; return <article key={question.id} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-bold text-slate-400">QUESTION {index + 1} · <span className={answer.isCorrect ? "text-emerald-700" : "text-rose-700"}>{answer.isCorrect ? "CORRECT" : "REVIEW"}</span></p><h3 className="mt-2 font-semibold">{question.questionText}</h3><ul className="mt-3 space-y-2 text-sm">{answer.options.map((option) => <li key={option.optionLabel} className={`rounded-lg px-3 py-2 ${option.optionLabel === answer.correctOption ? "bg-emerald-50 font-semibold text-emerald-800" : option.optionLabel === answer.selectedOption ? "bg-rose-50 text-rose-800" : "bg-slate-50 text-slate-600"}`}>{option.optionLabel}. {option.optionText}{option.optionLabel === answer.correctOption ? " · Correct answer" : ""}</li>)}</ul><p className="mt-3 rounded-lg bg-[#f7eddb] px-3 py-2 text-sm leading-6 text-slate-700"><strong>Explanation:</strong> {answer.explanation}</p></article>; })}</div>
    <button onClick={leaveSession} className="mt-6 rounded-xl bg-[#612f25] px-5 py-3 text-sm font-bold text-white">Choose another practice mode</button>
  </main>;

  if (attemptId) return <main className="mx-auto min-h-screen max-w-4xl px-5 py-10 text-[#33251f] sm:px-8">
    <div className="flex items-center justify-between gap-4"><button onClick={leaveSession} className="text-sm font-semibold text-[#612f25]">← Exit session</button>{mode === "CBT" && <p role="timer" aria-live="off" className="rounded-xl bg-amber-50 px-4 py-2 font-mono font-bold text-amber-800">{Math.floor(secondsLeft / 60).toString().padStart(2, "0")}:{(secondsLeft % 60).toString().padStart(2, "0")}</p>}</div>
    <p className="mt-8 text-sm font-semibold text-[#bd6532]">Question {Object.keys(answers).length} answered · {questions.length} total</p>
    <div className="mt-4 space-y-5">{questions.map((question, index) => <article key={question.id} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"><p className="text-xs font-bold uppercase tracking-wider text-slate-400">Question {index + 1}</p><h1 className="mt-2 text-lg font-bold leading-7">{question.questionText}</h1><div className="mt-5 grid gap-3">{question.options.map((option) => <label key={option.optionLabel} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm transition ${answers[question.id] === option.optionLabel ? "border-[#bd6532] bg-[#f7eddb]" : "border-slate-200 hover:border-slate-300"}`}><input type="radio" name={question.id} value={option.optionLabel} checked={answers[question.id] === option.optionLabel} onChange={() => setAnswers((previous) => ({ ...previous, [question.id]: option.optionLabel }))} className="mt-0.5 accent-[#612f25]"/><span><b>{option.optionLabel}.</b> {option.optionText}</span></label>)}</div></article>)}</div>
    {error && <p role="alert" className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
    <button disabled={busy} onClick={() => void submit()} className="mt-6 rounded-xl bg-[#612f25] px-6 py-3 font-bold text-white disabled:opacity-60">{busy ? "Submitting…" : "Submit answers"}</button>
  </main>;

  return <main className="min-h-screen bg-[#f4f7fb] px-5 py-10 text-[#33251f] sm:px-8"><div className="mx-auto max-w-4xl">
    <Link href="/dashboard" className="text-sm font-semibold text-[#612f25] hover:underline">← Back to dashboard</Link>
    <p className="mt-8 text-sm font-semibold text-[#bd6532]">SamEduHub · Wounds to Wings</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight">Practice and revision</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">Choose a mode. Answers are checked on the server and your results are saved to your account.</p>
    <div className="mt-7 grid gap-3 sm:grid-cols-3">{([ ["CHAPTER", "Chapter practice"], ["RANDOM", "Random practice"], ["CBT", "Full novel CBT"] ] as const).map(([value, label]) => <button key={value} onClick={() => setMode(value)} className={`rounded-xl border p-4 text-left text-sm font-bold ${mode === value ? "border-[#bd6532] bg-[#f7eddb] text-[#612f25]" : "border-slate-200 bg-white text-slate-600"}`}>{label}</button>)}</div>
    {mode === "CHAPTER" ? <label className="mt-5 block text-sm font-semibold">Available chapter<select value={chapterId} onChange={(event) => setChapterId(event.target.value)} className="mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-3">{chapters.length ? chapters.map((chapter) => <option key={chapter.id} value={chapter.id}>Chapter {chapter.chapterNumber}: {chapter.title} ({chapter.questionCount} questions)</option>) : <option value="">No chapters with published questions</option>}</select></label> : mode === "RANDOM" ? <label className="mt-5 block text-sm font-semibold">Number of questions<select value={questionCount} onChange={(event) => setQuestionCount(Number(event.target.value))} className="mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-3">{[10, 20, 30, 50, 100].map((count) => <option key={count} value={count}>{count} questions</option>)}</select><span className="mt-2 block text-xs font-normal text-slate-500">{publishedQuestionCount} published questions are currently available across the active novel.</span></label> : <p className="mt-5 rounded-xl bg-white p-4 text-sm leading-6 text-slate-600">CBT uses up to 50 questions and a 30-minute timer. If fewer questions are published, the session uses the available count.</p>}
    {error && <p role="alert" className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
    <button disabled={busy || (mode === "CHAPTER" && !chapterId)} onClick={() => void start()} className="mt-6 rounded-xl bg-[#612f25] px-6 py-3 font-bold text-white disabled:opacity-50">{busy ? "Preparing session…" : "Start practice"}</button>
    <p className="mt-4 text-xs leading-5 text-slate-500">For the timed CBT, keep this page open. Submitting saves your result and displays answer explanations.</p>
  </div></main>;
}
