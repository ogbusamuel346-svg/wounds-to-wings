import Link from "next/link";

export function AuthShell({ title, description, children, showBackLink = false }: { title: string; description: string; children: React.ReactNode; showBackLink?: boolean }) {
  return (
    <main className="relative min-h-[100svh] w-full overflow-x-hidden bg-[#fffaf0] px-4 py-6 text-[#33251f] sm:px-5 sm:py-16">
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-[#f7d989]/30 blur-3xl" />
      <div className="relative mx-auto w-full max-w-md min-w-0">
        {showBackLink && <Link href="/" aria-label="Back to SamEduHub home" className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#eadbc3] bg-white/80 px-4 py-2 text-sm font-bold text-[#612f25] shadow-sm transition hover:-translate-x-0.5 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#bd6532] sm:mb-5"><span aria-hidden="true" className="text-lg leading-none">←</span><span>Back to home</span></Link>}
        <Link className="flex items-center gap-3 text-lg font-extrabold tracking-tight text-[#612f25]" href="/"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#612f25] text-[#ffcf61]">S</span>SamEduHub</Link>
        <section className="mt-6 min-w-0 rounded-2xl border border-[#eadbc3] bg-white p-5 shadow-[0_18px_50px_rgba(97,47,37,.08)] sm:mt-8 sm:rounded-3xl sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[.14em] text-[#bd6532]">Wounds to Wings JAMB Practice</p>
          <h1 className="mt-3 text-2xl font-bold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
          <div className="mt-6">{children}</div>
        </section>
        <p className="mt-6 text-center text-xs text-[#8a7767]">Study with purpose. Grow with confidence.</p>
      </div>
    </main>
  );
}
