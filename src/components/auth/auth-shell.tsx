import Link from "next/link";

export function AuthShell({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-[#f7f9fc] px-5 py-10 text-[#172b45] sm:py-16">
      <div className="mx-auto max-w-md">
        <Link className="text-lg font-extrabold tracking-tight text-[#164b8c]" href="/">SamEduHub</Link>
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[.14em] text-[#2878d0]">Wounds to Wings JAMB Practice</p>
          <h1 className="mt-3 text-2xl font-bold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
          <div className="mt-6">{children}</div>
        </section>
        <p className="mt-6 text-center text-xs text-slate-500">Study with purpose. Grow with confidence.</p>
      </div>
    </main>
  );
}
