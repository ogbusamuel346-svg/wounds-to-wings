import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f7f9fc] text-[#172b45]">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link className="text-xl font-bold text-[#164b8c]" href="/">SamEduHub</Link>
        <nav className="flex items-center gap-3 text-sm font-semibold">
          <a className="rounded-lg px-4 py-2 text-[#164b8c] hover:bg-blue-50" href="/login">Log in</a>
          <a className="rounded-lg bg-[#164b8c] px-4 py-2 text-white hover:bg-[#123e74]" href="/register">Create account</a>
        </nav>
      </header>
      <section className="mx-auto grid max-w-6xl gap-12 px-6 pb-20 pt-16 md:grid-cols-[1.2fr_.8fr] md:items-center md:pt-24">
        <div>
          <p className="mb-5 inline-flex rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-[#164b8c]">Focused JAMB literature practice</p>
          <h1 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight md:text-6xl">Prepare for <span className="text-[#2878d0]">Wounds to Wings</span> with confidence.</h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">Study chapter by chapter, practise with objective questions and see where you can improve, all in one focused learning space.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="/register" className="rounded-lg bg-[#164b8c] px-6 py-3 font-semibold text-white shadow-sm hover:bg-[#123e74]">Start practising <span aria-hidden="true">→</span></a>
            <a href="/login" className="rounded-lg border border-slate-300 bg-white px-6 py-3 font-semibold text-[#164b8c] hover:bg-slate-50">I already have an account</a>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm md:p-9">
          <p className="text-sm font-bold uppercase tracking-wider text-[#2878d0]">A clear way to prepare</p>
          <div className="mt-6 space-y-5">
            {[['01', 'Practise by chapter', 'Build understanding one part of the novel at a time.'], ['02', 'Try a mixed session', 'Check your recall across the material you have studied.'], ['03', 'Review your progress', 'Use your results to guide what you revise next.']].map(([number, title, description]) => (
              <div className="flex gap-4" key={number}><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-amber-700">{number}</span><div><h2 className="font-semibold">{title}</h2><p className="mt-1 text-sm leading-6 text-slate-600">{description}</p></div></div>
            ))}
          </div>
        </div>
      </section>
      <footer className="border-t border-slate-200 bg-white px-6 py-6 text-center text-sm text-slate-500">SamEduHub · Wounds to Wings JAMB Practice</footer>
    </main>
  );
}
