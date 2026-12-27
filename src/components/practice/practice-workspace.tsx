"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Chapter = { id: string; chapterNumber: number; title: string; questionCount: number };
type Question = { id: string; questionText: string; options: { optionLabel: string; optionText: string }[] };
type Answer = { questionId: string; selectedOption: string | null; isCorrect: boolean; correctOption: string; explanation: string; options: { optionLabel: string; optionText: string }[] };
type Review = { score: number; correctAnswers: number; totalQuestions: number; durationSeconds: number; answers: Answer[] };

export function PracticeWorkspace({ chapters, publishedQuestionCount, initialMode = "CHAPTER", hasAnnualAccess = false, annualPassPrice }: { chapters: Chapter[]; publishedQuestionCount: number; initialMode?: "CHAPTER" | "RANDOM" | "CBT"; hasAnnualAccess?: boolean; annualPassPrice: number }) {
  const [mode, setMode] = useState<"CHAPTER" | "RANDOM" | "CBT">(initialMode);
  const [chapterId, setChapterId] = useState(chapters[0]?.id ?? "");
  const [questionCount, setQuestionCount] = useState(10);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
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
      setQuestions(data.questions); setAttemptId(data.attemptId); setCurrentIndex(0); setSecondsLeft(30 * 60);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not start practice."); }
    finally { setBusy(false); }
  }

  function leaveSession() { setAttemptId(""); setQuestions([]); setReview(null); setAnswers({}); setCurrentIndex(0); }
  if (attemptId && review) {
    const unanswered = review.answers.filter((answer) => !answer.selectedOption).length;
    const incorrect = review.totalQuestions - review.correctAnswers - unanswered;
    const timeTaken = `${Math.floor(review.durationSeconds / 60).toString().padStart(2, "0")}:${(review.durationSeconds % 60).toString().padStart(2, "0")}`;
    return <main className="mx-auto min-h-screen max-w-4xl px-5 py-10 text-[#33251f] sm:px-8">
    <Link href="/dashboard#results" className="text-sm font-semibold text-[#612f25] hover:underline">← Back to dashboard</Link>
    <section className="mt-8 overflow-hidden rounded-3xl border border-[#eadbc3] bg-white shadow-[0_14px_40px_rgba(97,47,37,.08)]">
      <div className="bg-[#48261f] px-6 py-6 text-white sm:px-9 sm:py-8"><p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#ffcf61]">{mode === "CBT" ? "CBT score report" : "Practice score report"}</p><h1 className="mt-2 font-serif text-3xl font-black sm:text-4xl">Session complete</h1><p className="mt-2 text-sm text-[#f4dfb9]">Your result has been saved to your practice history.</p></div>
      <div className="grid gap-5 p-6 sm:grid-cols-[1fr_1.4fr] sm:items-center sm:px-9 sm:py-8">
        <div className="rounded-2xl bg-[#fff6e5] p-5 text-center"><p className="text-xs font-extrabold uppercase tracking-[.14em] text-[#8b4b2c]">Final score</p><p className="mt-1 font-serif text-6xl font-black tracking-tight text-[#612f25]">{Math.round(review.score)}<span className="text-3xl">%</span></p><p className="mt-2 text-sm font-bold text-[#735f52]">{review.correctAnswers} / {review.totalQuestions} marks</p></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[{ label: "Correct", value: review.correctAnswers, style: "bg-emerald-50 text-emerald-800" }, { label: "Incorrect", value: incorrect, style: "bg-rose-50 text-rose-800" }, { label: "Unanswered", value: unanswered, style: "bg-[#f7eddb] text-[#735f52]" }, { label: "Time used", value: timeTaken, style: "bg-[#f4f0ff] text-[#5d438b]" }].map((stat) => <div key={stat.label} className={`rounded-2xl p-4 ${stat.style}`}><p className="text-xs font-bold">{stat.label}</p><p className="mt-2 text-2xl font-extrabold tabular-nums">{stat.value}</p></div>)}
        </div>
      </div>
    </section>
    <h2 className="mb-4 mt-9 text-xl font-bold">Answer review</h2>
    <div className="space-y-4">{questions.map((question, index) => { const answer = review.answers.find((item) => item.questionId === question.id)!; return <article key={question.id} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-bold text-slate-400">QUESTION {index + 1} · <span className={answer.isCorrect ? "text-emerald-700" : "text-rose-700"}>{answer.isCorrect ? "CORRECT" : "REVIEW"}</span></p><h3 className="mt-2 font-semibold">{question.questionText}</h3><ul className="mt-3 space-y-2 text-sm">{answer.options.map((option) => <li key={option.optionLabel} className={`rounded-lg px-3 py-2 ${option.optionLabel === answer.correctOption ? "bg-emerald-50 font-semibold text-emerald-800" : option.optionLabel === answer.selectedOption ? "bg-rose-50 text-rose-800" : "bg-slate-50 text-slate-600"}`}>{option.optionLabel}. {option.optionText}{option.optionLabel === answer.correctOption ? " · Correct answer" : ""}</li>)}</ul><p className="mt-3 rounded-lg bg-[#f7eddb] px-3 py-2 text-sm leading-6 text-slate-700"><strong>Explanation:</strong> {answer.explanation}</p></article>; })}</div>
    <button onClick={leaveSession} className="mt-6 rounded-xl bg-[#612f25] px-5 py-3 text-sm font-bold text-white">Choose another practice mode</button>
  </main>;
  }

  if (attemptId) {
    const question = questions[currentIndex];
    const answeredCount = Object.keys(answers).length;
    const progress = questions.length ? ((currentIndex + 1) / questions.length) * 100 : 0;

    return <main className="min-h-screen bg-[#fffaf0] px-4 py-5 text-[#33251f] sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between gap-4">
          <button onClick={leaveSession} className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-bold text-[#612f25] transition hover:bg-[#f7eddb]"><span aria-hidden="true">←</span> Exit session</button>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs font-bold uppercase tracking-[.14em] text-[#8a7767] sm:inline">{mode === "CBT" ? "Timed CBT" : mode === "RANDOM" ? "Random practice" : "Chapter practice"}</span>
            {mode === "CBT" && <p role="timer" aria-live="off" className={`rounded-xl border px-4 py-2 font-mono text-sm font-bold ${secondsLeft < 300 ? "border-rose-200 bg-rose-50 text-rose-700" : "border-[#eadbc3] bg-white text-[#612f25]"}`}>{Math.floor(secondsLeft / 60).toString().padStart(2, "0")}:{(secondsLeft % 60).toString().padStart(2, "0")}</p>}
          </div>
        </header>

        <section aria-label="Practice progress" className="mt-5 rounded-2xl border border-[#eadbc3] bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-center justify-between gap-3 text-sm"><p className="font-bold text-[#48261f]">Question {currentIndex + 1} <span className="font-medium text-[#8a7767]">of {questions.length}</span></p><p className="text-xs font-semibold text-[#735f52]">{answeredCount} answered</p></div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#f1e5d2]"><div className="h-full rounded-full bg-[#bd6532] transition-all duration-300" style={{ width: `${progress}%` }} /></div>
        </section>

        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
          <section className="overflow-hidden rounded-3xl border border-[#eadbc3] bg-white shadow-[0_14px_40px_rgba(97,47,37,.07)]" aria-label={`Question ${currentIndex + 1}`}>
            {question && <>
              <div className="border-b border-[#f1e5d2] bg-[#fffaf2] px-5 py-4 sm:px-8"><p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#bd6532]">Question {String(currentIndex + 1).padStart(2, "0")}</p></div>
              <div className="px-5 py-7 sm:px-8 sm:py-9">
                <h1 className="max-w-3xl font-serif text-xl font-bold leading-8 text-[#48261f] sm:text-2xl sm:leading-9">{question.questionText}</h1>
                <fieldset className="mt-7 space-y-3">
                  <legend className="sr-only">Choose one answer</legend>
                  {question.options.map((option) => {
                    const selected = answers[question.id] === option.optionLabel;
                    return <label key={option.optionLabel} className={`flex cursor-pointer items-start gap-4 rounded-2xl border p-4 text-sm leading-6 transition-colors sm:p-5 ${selected ? "border-[#bd6532] bg-[#fff6e5] shadow-[0_0_0_1px_#bd6532]" : "border-[#eadbc3] bg-white hover:border-[#d6a452] hover:bg-[#fffaf2]"}`}>
                      <input type="radio" name={question.id} value={option.optionLabel} checked={selected} onChange={() => setAnswers((previous) => ({ ...previous, [question.id]: option.optionLabel }))} className="mt-1 h-4 w-4 accent-[#612f25]" />
                      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-extrabold ${selected ? "bg-[#612f25] text-white" : "bg-[#f7eddb] text-[#612f25]"}`}>{option.optionLabel}</span>
                      <span className={selected ? "font-semibold text-[#48261f]" : "text-[#55463b]"}>{option.optionText}</span>
                    </label>;
                  })}
                </fieldset>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-[#f1e5d2] bg-[#fffaf2] px-5 py-4 sm:px-8">
                <button onClick={() => setCurrentIndex((index) => Math.max(0, index - 1))} disabled={currentIndex === 0} className="rounded-xl border border-[#eadbc3] bg-white px-4 py-2.5 text-sm font-bold text-[#612f25] transition hover:bg-[#f7eddb] disabled:cursor-not-allowed disabled:opacity-40">← Previous</button>
                {currentIndex < questions.length - 1 ? <button onClick={() => setCurrentIndex((index) => Math.min(questions.length - 1, index + 1))} className="rounded-xl bg-[#612f25] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#4d241d]">Next question <span aria-hidden="true">→</span></button> : <button onClick={() => void submit()} disabled={busy} className="rounded-xl bg-[#612f25] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#4d241d] disabled:opacity-60">{busy ? "Submitting…" : "Finish practice"}</button>}
              </div>
            </>}
          </section>

          <aside className="rounded-3xl border border-[#eadbc3] bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-extrabold uppercase tracking-[.14em] text-[#bd6532]">Question list</p><h2 className="mt-1 font-serif text-lg font-bold text-[#48261f]">Your progress</h2></div><span className="rounded-full bg-[#f7eddb] px-2.5 py-1 text-xs font-bold text-[#612f25]">{answeredCount}/{questions.length}</span></div>
            <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-5" aria-label="Go to a question">
              {questions.map((item, index) => {
                const answered = Boolean(answers[item.id]);
                const current = index === currentIndex;
                return <button key={item.id} onClick={() => setCurrentIndex(index)} aria-label={`Go to question ${index + 1}${answered ? ", answered" : ", unanswered"}`} aria-current={current ? "step" : undefined} className={`grid aspect-square place-items-center rounded-xl border text-xs font-extrabold transition ${current ? "border-[#612f25] bg-[#612f25] text-white ring-2 ring-[#edbd4f] ring-offset-1" : answered ? "border-[#d6a452] bg-[#fff6e5] text-[#612f25] hover:bg-[#f7eddb]" : "border-[#eadbc3] bg-[#fffaf2] text-[#735f52] hover:border-[#d6a452]"}`}>{index + 1}</button>;
              })}
            </div>
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[11px] font-semibold text-[#8a7767]"><span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-[#612f25]" />Current</span><span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm border border-[#d6a452] bg-[#fff6e5]" />Answered</span><span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm border border-[#eadbc3] bg-[#fffaf2]" />Unanswered</span></div>
            {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
            <button disabled={busy} onClick={() => void submit()} className="mt-5 w-full rounded-xl bg-[#bd6532] px-4 py-3 text-sm font-extrabold text-white transition hover:bg-[#a9542a] disabled:cursor-not-allowed disabled:opacity-60">{busy ? "Submitting…" : "Submit practice"}</button>
            <p className="mt-3 text-center text-xs leading-5 text-[#8a7767]">You can revisit any question before you submit.</p>
          </aside>
        </div>
      </div>
    </main>;
  }

  return <main className="min-h-screen bg-[#fffaf0] px-5 py-10 text-[#33251f] sm:px-8"><div className="mx-auto max-w-4xl">
    <Link href="/dashboard" className="text-sm font-semibold text-[#612f25] hover:underline">← Back to dashboard</Link>
    <p className="mt-8 text-sm font-semibold text-[#bd6532]">SamEduHub · Wounds to Wings</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight">Practice and revision</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">Choose a mode. Answers are checked on the server and your results are saved to your account.</p>
    <div className="mt-7 grid gap-3 sm:grid-cols-3">{([ ["CHAPTER", "Chapter practice"], ["RANDOM", "Random practice"], ["CBT", "Full novel CBT"] ] as const).map(([value, label]) => <button key={value} onClick={() => setMode(value)} className={`rounded-xl border p-4 text-left text-sm font-bold ${mode === value ? "border-[#bd6532] bg-[#f7eddb] text-[#612f25]" : "border-slate-200 bg-white text-slate-600"}`}>{label}</button>)}</div>
    {mode === "CHAPTER" ? <label className="mt-5 block text-sm font-semibold">Available chapter<select value={chapterId} onChange={(event) => setChapterId(event.target.value)} className="mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-3">{chapters.length ? chapters.map((chapter) => <option key={chapter.id} value={chapter.id}>Chapter {chapter.chapterNumber}: {chapter.title} ({chapter.questionCount} questions)</option>) : <option value="">No chapters with published questions</option>}</select>{!hasAnnualAccess && <span className="mt-2 block text-xs font-normal text-[#8a7767]">Free practice includes up to 5 questions per session.</span>}</label> : mode === "RANDOM" ? <label className="mt-5 block text-sm font-semibold">Number of questions<select value={hasAnnualAccess ? questionCount : 5} onChange={(event) => setQuestionCount(Number(event.target.value))} className="mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-3">{(hasAnnualAccess ? [10, 20, 30, 50, 100] : [5]).map((count) => <option key={count} value={count}>{count} questions</option>)}</select><span className="mt-2 block text-xs font-normal text-slate-500">{publishedQuestionCount} published questions are currently available across the active novel.{!hasAnnualAccess && " Free practice is limited to 5 questions per session."}</span></label> : <div className="mt-5 space-y-4"><p className="rounded-xl bg-white p-4 text-sm leading-6 text-slate-600">CBT uses up to 50 questions and a 30-minute timer. If fewer questions are published, the session uses the available count.</p>{!hasAnnualAccess && <div className="rounded-xl border border-[#d9b66d] bg-[#fff6e2] p-4"><p className="font-bold text-[#48261f]">Timed CBT is part of the annual pass.</p><p className="mt-1 text-sm text-[#735f52]">Get full CBT access for ₦{annualPassPrice.toLocaleString("en-NG")} for 12 months.</p></div>}</div>}
    {error && <p role="alert" className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
    <button disabled={busy || (mode === "CHAPTER" && !chapterId) || (mode === "CBT" && !hasAnnualAccess)} onClick={() => void start()} className="mt-6 rounded-xl bg-[#612f25] px-6 py-3 font-bold text-white disabled:opacity-50">{busy ? "Preparing session…" : mode === "CBT" && !hasAnnualAccess ? "Unlock CBT to continue" : "Start practice"}</button>
    <p className="mt-4 text-xs leading-5 text-slate-500">For the timed CBT, keep this page open. Submitting saves your result and displays answer explanations.</p>
  </div></main>;
}
