"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type Chapter = { id: string; chapterNumber: number; title: string };
type Question = { id: string; questionText: string; status: string; difficulty: string; category: string; sourcePage: number | null; createdAt: string; chapter: { chapterNumber: number; title: string }; options: { optionLabel: string; optionText: string }[] };

const blankOptions = { A: "", B: "", C: "", D: "" };

export function AdminQuestionWorkspace({ chapters, initialQuestions }: { chapters: Chapter[]; initialQuestions: Question[] }) {
  const [questions, setQuestions] = useState(initialQuestions);
  const [chapterId, setChapterId] = useState(chapters[0]?.id ?? "");
  const [questionText, setQuestionText] = useState("");
  const [options, setOptions] = useState(blankOptions);
  const [correctOption, setCorrectOption] = useState<"A" | "B" | "C" | "D">("A");
  const [explanation, setExplanation] = useState("");
  const [difficulty, setDifficulty] = useState("MEDIUM");
  const [category, setCategory] = useState("Comprehension");
  const [sourcePage, setSourcePage] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function createQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/admin/questions", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chapterId, questionText, options, correctOption, explanation, difficulty, category, sourcePage: sourcePage ? Number(sourcePage) : null }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save this question.");
      setQuestions((previous) => [data.question, ...previous]);
      setMessage("Saved as a draft. Check the question and answer before publishing.");
      setQuestionText(""); setOptions(blankOptions); setCorrectOption("A"); setExplanation(""); setSourcePage("");
      router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not save this question."); }
    finally { setBusy(false); }
  }

  async function reviewQuestion(questionId: string, action: "PUBLISH" | "UNPUBLISH" | "REJECT") {
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch(`/api/admin/questions/${questionId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not update question status.");
      const status = action === "PUBLISH" ? "PUBLISHED" : action === "UNPUBLISH" ? "APPROVED" : "REJECTED";
      setQuestions((previous) => previous.map((question) => question.id === questionId ? { ...question, status } : question));
      setMessage(data.message);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not update question status."); }
    finally { setBusy(false); }
  }

  return <div className="space-y-10">
    <section className="rounded-2xl border border-[#eadbc3] bg-white p-5 shadow-sm sm:p-7">
      <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#bd6532]">Manual question authoring</p>
      <h2 className="mt-1 text-xl font-bold">Add a question from the source</h2>
      <p className="mt-2 text-sm leading-6 text-[#735f52]">Write an original question, record its source page, and explain the answer. New questions are drafts and are never visible to students until you publish them.</p>
      {chapters.length === 0 ? <p className="mt-5 rounded-xl bg-[#f7eddb] p-4 text-sm text-amber-900">No chapters are configured for an active novel yet.</p> : <form onSubmit={createQuestion} className="mt-6 space-y-5">
        <label className="block text-sm font-semibold">Chapter<select value={chapterId} onChange={(event) => setChapterId(event.target.value)} className="mt-2 block w-full rounded-xl border border-[#eadbc3] px-4 py-3">{chapters.map((chapter) => <option value={chapter.id} key={chapter.id}>Chapter {chapter.chapterNumber}: {chapter.title}</option>)}</select></label>
        <label className="block text-sm font-semibold">Question<textarea required minLength={10} maxLength={2000} rows={3} value={questionText} onChange={(event) => setQuestionText(event.target.value)} className="mt-2 block w-full rounded-xl border border-[#eadbc3] px-4 py-3 font-normal" placeholder="Write an original question based on the chapter" /></label>
        <div className="grid gap-4 sm:grid-cols-2">{(["A", "B", "C", "D"] as const).map((label) => <label key={label} className="block text-sm font-semibold">Option {label}<input required maxLength={500} value={options[label]} onChange={(event) => setOptions((previous) => ({ ...previous, [label]: event.target.value }))} className="mt-2 block w-full rounded-xl border border-[#eadbc3] px-4 py-3 font-normal" /></label>)}</div>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block text-sm font-semibold">Correct answer<select value={correctOption} onChange={(event) => setCorrectOption(event.target.value as "A" | "B" | "C" | "D")} className="mt-2 block w-full rounded-xl border border-[#eadbc3] bg-white px-4 py-3">{["A", "B", "C", "D"].map((letter) => <option key={letter} value={letter}>Option {letter}</option>)}</select></label>
          <label className="block text-sm font-semibold">Difficulty<select value={difficulty} onChange={(event) => setDifficulty(event.target.value)} className="mt-2 block w-full rounded-xl border border-[#eadbc3] bg-white px-4 py-3"><option value="EASY">Easy</option><option value="MEDIUM">Medium</option><option value="HARD">Hard</option></select></label>
          <label className="block text-sm font-semibold">Source page<input type="number" min={1} max={65} value={sourcePage} onChange={(event) => setSourcePage(event.target.value)} className="mt-2 block w-full rounded-xl border border-[#eadbc3] px-4 py-3 font-normal" placeholder="Optional" /></label>
        </div>
        <label className="block text-sm font-semibold">Category<input required maxLength={80} value={category} onChange={(event) => setCategory(event.target.value)} className="mt-2 block w-full rounded-xl border border-[#eadbc3] px-4 py-3 font-normal" /></label>
        <label className="block text-sm font-semibold">Answer explanation<textarea required minLength={10} maxLength={3000} rows={3} value={explanation} onChange={(event) => setExplanation(event.target.value)} className="mt-2 block w-full rounded-xl border border-[#eadbc3] px-4 py-3 font-normal" placeholder="Explain why the answer is supported by the novel" /></label>
        <button disabled={busy || !chapterId} className="rounded-xl bg-[#612f25] px-5 py-3 text-sm font-bold text-white disabled:opacity-50">{busy ? "Saving…" : "Save question as draft"}</button>
      </form>}
      {(error || message) && <p role={error ? "alert" : "status"} className={`mt-4 rounded-lg p-3 text-sm ${error ? "bg-rose-50 text-rose-800" : "bg-emerald-50 text-emerald-800"}`}>{error || message}</p>}
    </section>

    <section>
      <div className="mb-4"><p className="text-xs font-bold uppercase tracking-[0.15em] text-[#bd6532]">Review queue</p><h2 className="mt-1 text-xl font-bold">Questions in the bank ({questions.length})</h2><p className="mt-1 text-sm text-[#735f52]">Review the source and answer, then publish verified questions for student practice.</p></div>
      {questions.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-7 text-sm text-[#735f52]">No questions yet. Add your first question above.</div> : <div className="space-y-4">{questions.map((question) => <article key={question.id} className="rounded-2xl border border-[#eadbc3] bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-slate-400">Chapter {question.chapter.chapterNumber} · {question.category} · {question.difficulty}</p><h3 className="mt-2 font-semibold leading-6">{question.questionText}</h3>{question.sourcePage && <p className="mt-1 text-xs text-[#8a7767]">Source page {question.sourcePage}</p>}</div><span className={`rounded-full px-3 py-1 text-xs font-bold ${question.status === "PUBLISHED" ? "bg-emerald-50 text-emerald-800" : question.status === "REJECTED" ? "bg-rose-50 text-rose-800" : "bg-[#f7eddb] text-amber-900"}`}>{question.status.replace("_", " ")}</span></div>
        <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">{question.options.map((option) => <li className="rounded-lg bg-[#fffaf2] px-3 py-2" key={option.optionLabel}><b>{option.optionLabel}.</b> {option.optionText}</li>)}</ul>
        <div className="mt-4 flex flex-wrap gap-2">{question.status !== "PUBLISHED" && question.status !== "REJECTED" && <button disabled={busy} onClick={() => void reviewQuestion(question.id, "PUBLISH")} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">Publish for students</button>}{question.status === "PUBLISHED" && <button disabled={busy} onClick={() => void reviewQuestion(question.id, "UNPUBLISH")} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-50">Unpublish</button>}{question.status !== "PUBLISHED" && question.status !== "REJECTED" && <button disabled={busy} onClick={() => void reviewQuestion(question.id, "REJECT")} className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700 disabled:opacity-50">Reject</button>}</div>
      </article>)}</div>}
    </section>
  </div>;
}
