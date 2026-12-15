import Link from "next/link";
import { LogoutButton } from "@/components/auth/logout-button";
import { ProfileEditor } from "@/components/dashboard/profile-editor";

type DashboardData = Awaited<ReturnType<typeof import("@/lib/dashboard/student-dashboard").getStudentDashboardData>>;

const navItems = [
  { label: "Dashboard", href: "#overview", icon: "▦" },
  { label: "Study novel", href: "#study", icon: "▤" },
  { label: "Practice", href: "/practice", icon: "◉" },
  { label: "My results", href: "/results", icon: "▥" },
  { label: "Profile", href: "#profile", icon: "○" },
];

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");
}

function StatCard({ label, value, detail, icon, tone = "blue" }: {
  label: string; value: string; detail: string; icon: string; tone?: "blue" | "orange" | "green" | "violet";
}) {
  const tones = {
    blue: "bg-blue-50 text-[#164b8c]",
    orange: "bg-amber-50 text-amber-700",
    green: "bg-emerald-50 text-emerald-700",
    violet: "bg-violet-50 text-violet-700",
  };
  return <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(23,43,69,0.03)]">
    <div className="flex items-start justify-between gap-4">
      <div><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-3 text-3xl font-bold tracking-tight text-[#172b45]">{value}</p></div>
      <span aria-hidden="true" className={`grid h-11 w-11 place-items-center rounded-xl text-lg font-bold ${tones[tone]}`}>{icon}</span>
    </div>
    <p className="mt-3 text-xs text-slate-500">{detail}</p>
  </article>;
}

function SectionHeading({ eyebrow, title, href, linkText }: { eyebrow: string; title: string; href?: string; linkText?: string }) {
  return <div className="mb-5 flex items-end justify-between gap-4">
    <div><p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#2878d0]">{eyebrow}</p><h2 className="mt-1 text-xl font-bold tracking-tight text-[#172b45]">{title}</h2></div>
    {href && linkText && <Link href={href} className="shrink-0 text-sm font-semibold text-[#164b8c] hover:text-[#2878d0]">{linkText} <span aria-hidden="true">→</span></Link>}
  </div>;
}

function scoreLabel(score: number) {
  return `${Math.round(score)}%`;
}

function attemptLabel(type: string, chapter: { chapterNumber: number; title: string } | null) {
  if (type === "CHAPTER" && chapter) return `Chapter ${chapter.chapterNumber} · ${chapter.title}`;
  if (type === "CBT") return "Full novel CBT";
  return "Random practice";
}

export function StudentDashboardView({ user, data }: { user: { fullName: string; email: string }; data: DashboardData }) {
  const firstName = user.fullName.trim().split(/\s+/)[0] || "Student";
  const date = new Intl.DateTimeFormat("en-NG", { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Lagos" }).format(new Date());
  const modes = [
    { number: "01", title: "Chapter practice", description: "Build understanding one chapter at a time.", meta: `${data.chapters.filter((chapter) => chapter.availableQuestions > 0).length} ${data.chapters.filter((chapter) => chapter.availableQuestions > 0).length === 1 ? "chapter" : "chapters"} with published questions`, href: "/practice?mode=CHAPTER", action: "Choose a chapter", accent: "blue" },
    { number: "02", title: "Random practice", description: "Mix questions from the published question bank.", meta: `${data.publishedQuestionCount} published ${data.publishedQuestionCount === 1 ? "question" : "questions"}`, href: "/practice?mode=RANDOM", action: "Start random practice", accent: "orange" },
    { number: "03", title: "Full novel CBT", description: "Prepare for a timed, exam-style session.", meta: "50 questions · 30 minutes", href: "/practice?mode=CBT", action: "Start full novel CBT", accent: "green" },
  ] as const;

  return <div className="min-h-screen bg-[#f4f7fb] text-[#172b45]">
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-[252px] flex-col border-r border-slate-200 bg-white px-5 py-6 lg:flex">
      <Link href="/" className="flex items-center gap-3 px-2">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#164b8c] text-lg font-extrabold text-white">S</span>
        <span><span className="block text-[17px] font-extrabold tracking-tight text-[#164b8c]">SamEduHub</span><span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">Wounds to Wings</span></span>
      </Link>
      <p className="mb-3 mt-10 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Learning space</p>
      <nav aria-label="Student navigation" className="space-y-1">
        {navItems.map((item, index) => <a key={item.label} href={item.href} aria-current={index === 0 ? "page" : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${index === 0 ? "bg-blue-50 text-[#164b8c]" : "text-slate-500 hover:bg-slate-50 hover:text-[#172b45]"}`}>
          <span aria-hidden="true" className="grid h-6 w-6 place-items-center text-base">{item.icon}</span>{item.label}
        </a>)}
      </nav>
      <div className="mt-auto rounded-2xl bg-[#f7f9fc] p-4">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-[#dcecff] text-sm font-bold text-[#164b8c]">{initials(user.fullName)}</span><div className="min-w-0"><p className="truncate text-sm font-bold text-[#172b45]">{user.fullName}</p><p className="truncate text-xs text-slate-500">Student account</p></div></div>
        <div className="mt-4"><LogoutButton /></div>
      </div>
    </aside>

    <main id="overview" className="min-h-screen lg:pl-[252px]">
      <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-3.5 sm:px-8 lg:px-10">
          <Link href="/" className="flex items-center gap-2.5 lg:hidden"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#164b8c] font-extrabold text-white">S</span><span className="font-extrabold text-[#164b8c]">SamEduHub</span></Link>
          <div className="hidden text-sm text-slate-500 sm:block">Wounds to Wings <span className="mx-2 text-slate-300">/</span> <span className="font-semibold text-[#172b45]">Dashboard</span></div>
          <div className="flex items-center gap-3"><span className="hidden text-sm text-slate-500 md:block">{date}</span><span className="grid h-9 w-9 place-items-center rounded-full bg-[#dcecff] text-xs font-bold text-[#164b8c] lg:hidden">{initials(user.fullName)}</span><span className="lg:hidden"><LogoutButton /></span></div>
        </div>
        <nav aria-label="Student navigation" className="flex gap-1 overflow-x-auto border-t border-slate-100 px-4 py-2 lg:hidden">
          {navItems.map((item, index) => <a key={item.label} href={item.href} aria-current={index === 0 ? "page" : undefined} className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold ${index === 0 ? "bg-blue-50 text-[#164b8c]" : "text-slate-500 hover:bg-slate-50"}`}>{item.label}</a>)}
        </nav>
      </header>

      <div className="mx-auto max-w-[1440px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10 lg:py-10">
        <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div><p className="text-sm font-semibold text-[#2878d0]">Your learning overview</p><h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#172b45] sm:text-[34px]">Welcome back, {firstName}</h1><p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">A little focused practice can make a big difference. Choose a study path and keep moving forward.</p></div>
          <Link href="/practice" className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#164b8c] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#123e74]">Explore practice <span aria-hidden="true">→</span></Link>
        </section>

        <section aria-label="Performance summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Questions attempted" value={data.stats.attemptedQuestions.toLocaleString("en-NG")} detail="Across your completed practice sessions" icon="✓" tone="blue" />
          <StatCard label="Practice sessions" value={data.stats.practiceSessions.toLocaleString("en-NG")} detail="Completed sessions saved to your account" icon="↗" tone="orange" />
          <StatCard label="Average score" value={scoreLabel(data.stats.averageScore)} detail="Average across completed sessions" icon="◌" tone="green" />
          <StatCard label="Highest score" value={scoreLabel(data.stats.highestScore)} detail="Your best completed session" icon="★" tone="violet" />
        </section>

        <section id="practice" className="mt-10 scroll-mt-28">
          <SectionHeading eyebrow="Choose how to study" title="Practice your way" />
          <div className="grid gap-4 xl:grid-cols-3">
            {modes.map((mode) => <article key={mode.number} className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(23,43,69,0.03)] transition hover:-translate-y-0.5 hover:shadow-md sm:p-6">
              <div className="flex items-start justify-between"><span className="text-xs font-extrabold tracking-[0.16em] text-slate-300">{mode.number}</span><span className={`h-2.5 w-2.5 rounded-full ${mode.accent === "blue" ? "bg-[#2878d0]" : mode.accent === "orange" ? "bg-[#f59e0b]" : "bg-emerald-500"}`} /></div>
              <h3 className="mt-5 text-lg font-bold text-[#172b45]">{mode.title}</h3><p className="mt-2 min-h-10 text-sm leading-5 text-slate-500">{mode.description}</p>
              <p className="mt-5 border-t border-slate-100 pt-4 text-xs font-semibold text-slate-500">{mode.meta}</p>
              <Link href={mode.href} className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#164b8c] group-hover:text-[#2878d0]">{mode.action}<span aria-hidden="true">→</span></Link>
            </article>)}
          </div>
        </section>

        <div className="mt-10 grid gap-8 xl:grid-cols-[1.35fr_0.85fr]">
          <section id="chapters" className="scroll-mt-28">
            <SectionHeading eyebrow="Study novel" title="Chapter progress" href="#study" linkText="Study guide" />
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(23,43,69,0.03)] sm:p-6">
              {data.chapters.length === 0 ? <div className="rounded-xl bg-[#f7f9fc] px-5 py-8 text-center"><span className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-xl text-[#164b8c]">▤</span><h3 className="mt-3 font-bold text-[#172b45]">Chapter content is being prepared</h3><p className="mx-auto mt-1.5 max-w-sm text-sm leading-5 text-slate-500">Published chapters and their practice progress will appear here when they are added to SamEduHub.</p></div> : <div className="divide-y divide-slate-100">
                {data.chapters.map((chapter) => <article key={chapter.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">Chapter {chapter.chapterNumber}</p><h3 className="mt-1 text-sm font-bold text-[#172b45]">{chapter.title}</h3></div><span className="rounded-full bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-500">{chapter.availableQuestions} {chapter.availableQuestions === 1 ? "question" : "questions"}</span></div>
                  <div className="mt-3 flex items-center gap-3"><div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#2878d0] transition-all" style={{ width: `${chapter.progress}%` }} /></div><span className="w-10 text-right text-xs font-bold text-slate-500" aria-label={`${chapter.progress}% progress`}>{chapter.progress}%</span></div>
                  <p className="mt-1.5 text-[11px] text-slate-400">{chapter.attemptedQuestions} of {chapter.availableQuestions} published questions attempted</p>
                </article>)}
              </div>}
            </div>
          </section>

          <section id="results" className="scroll-mt-28">
            <SectionHeading eyebrow="Your activity" title="Recent results" href="/results" linkText="View all" />
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(23,43,69,0.03)] sm:p-6">
              {data.recentAttempts.length === 0 ? <div className="rounded-xl bg-[#f7f9fc] px-5 py-8 text-center"><span className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-amber-50 text-xl text-amber-700">↗</span><h3 className="mt-3 font-bold text-[#172b45]">Your results will appear here</h3><p className="mx-auto mt-1.5 max-w-xs text-sm leading-5 text-slate-500">Complete a practice session to see your score and history.</p></div> : <ul className="divide-y divide-slate-100">
                {data.recentAttempts.map((attempt) => <li key={attempt.id} className="flex items-center justify-between gap-3 py-4 first:pt-0 last:pb-0">
                  <div className="min-w-0"><p className="truncate text-sm font-bold text-[#172b45]">{attemptLabel(attempt.practiceType, attempt.chapter)}</p><p className="mt-1 text-xs text-slate-500">{attempt.correctAnswers}/{attempt.totalQuestions} correct{attempt.submittedAt ? ` · ${new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", timeZone: "Africa/Lagos" }).format(new Date(attempt.submittedAt))}` : ""}</p></div>
                  <span className={`shrink-0 rounded-lg px-2.5 py-1.5 text-sm font-extrabold ${attempt.score >= 70 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{scoreLabel(attempt.score)}</span>
                </li>)}
              </ul>}
            </div>
          </section>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <section id="study" className="scroll-mt-28 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(23,43,69,0.03)] sm:p-6">
            <SectionHeading eyebrow="Revision space" title="Study the novel" />
            <p className="text-sm leading-6 text-slate-500">Use chapter summaries and other verified revision notes to strengthen your understanding of <em>Wounds to Wings</em>.</p>
            {data.chapters.some((chapter) => chapter.summary) ? <div className="mt-4 space-y-2">{data.chapters.filter((chapter) => chapter.summary).slice(0, 3).map((chapter) => <details key={chapter.id} className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3"><summary className="cursor-pointer text-sm font-semibold text-[#164b8c]">Chapter {chapter.chapterNumber}: {chapter.title}</summary><p className="mt-3 text-sm leading-6 text-slate-600">{chapter.summary}</p></details>)}</div> : <p className="mt-4 rounded-xl bg-blue-50/70 px-4 py-3 text-xs leading-5 text-[#164b8c]">Verified study notes will be shown here when they are added.</p>}
          </section>

          <section id="question-bank" className="scroll-mt-28 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(23,43,69,0.03)] sm:p-6">
            <SectionHeading eyebrow="Question bank" title="Published for practice" />
            <div className="flex items-center gap-4 rounded-xl bg-[#f7f9fc] p-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white text-xl font-bold text-[#164b8c] shadow-sm">{data.publishedQuestionCount}</span><div><p className="text-sm font-bold text-[#172b45]">Available questions</p><p className="mt-1 text-xs leading-5 text-slate-500">Only reviewed and published questions are counted here.</p></div></div>
            <p className="mt-4 text-sm leading-6 text-slate-500">Chapter, random and full-novel practice draw from the published question bank.</p>
            <div id="exam-format" className="mt-4 flex flex-wrap gap-2 scroll-mt-28"><span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#164b8c]">Full novel CBT: 50 questions</span><span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">30 minutes</span></div>
          </section>
        </div>

        <section id="profile" className="mt-8 scroll-mt-28 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(23,43,69,0.03)] sm:p-6">
          <SectionHeading eyebrow="Your account" title="Profile and security" />
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div className="flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-full bg-[#dcecff] font-bold text-[#164b8c]">{initials(user.fullName)}</span><div><p className="font-bold text-[#172b45]">{user.fullName}</p><p className="mt-1 text-sm text-slate-500">{user.email}</p></div></div><span className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Verified student account</span></div>
          <ProfileEditor fullName={user.fullName} />
        </section>

        <footer className="py-8 text-center text-xs text-slate-400">SamEduHub · Wounds to Wings JAMB Practice</footer>
      </div>
    </main>
  </div>;
}
