import Link from "next/link";
import { requirePageRole } from "@/lib/auth/session";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const pageSize = 25;
const dateFormat = new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeZone: "Africa/Lagos" });

export default async function AdminUsersPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  await requirePageRole("ADMIN");
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 100);
  const requestedPage = Number(params.page ?? "1");
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const where = {
    role: "STUDENT" as const,
    ...(query ? { OR: [
      { fullName: { contains: query, mode: "insensitive" as const } },
      { email: { contains: query, mode: "insensitive" as const } },
    ] } : {}),
  };
  const total = await db.user.count({ where });
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, pages);
  const students = await db.user.findMany({
    where, orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (currentPage - 1) * pageSize, take: pageSize,
    select: { id: true, fullName: true, email: true, createdAt: true, emailVerifiedAt: true, isActive: true, annualAccessUntil: true, _count: { select: { attempts: { where: { submittedAt: { not: null } } } } } },
  });
  const now = new Date();
  function pageUrl(number: number) {
    const search = new URLSearchParams();
    if (query) search.set("q", query);
    search.set("page", String(number));
    return `/admin/users?${search.toString()}`;
  }
  return <main className="min-h-screen bg-[#fffaf0] px-5 py-8 text-[#33251f] sm:px-8">
    <div className="mx-auto max-w-6xl">
      <Link href="/admin" className="text-sm font-bold text-[#612f25] hover:underline">← Admin dashboard</Link>
      <p className="mt-8 text-xs font-extrabold uppercase tracking-[.16em] text-[#bd6532]">Student directory</p>
      <h1 className="mt-2 font-serif text-3xl font-black text-[#48261f] sm:text-4xl">Registered students</h1>
      <p className="mt-2 text-sm text-[#735f52]">View student details, registration dates and practice activity.</p>
      <form action="/admin/users" className="mt-6 flex flex-wrap gap-3">
        <label className="sr-only" htmlFor="student-search">Search by name or email</label>
        <input id="student-search" name="q" defaultValue={query} placeholder="Search by name or email" maxLength={100} className="min-w-0 flex-1 rounded-xl border border-[#dbc9ad] bg-white px-4 py-3 text-sm" />
        <button className="rounded-xl bg-[#612f25] px-5 py-3 text-sm font-bold text-white">Search</button>
        {query && <Link href="/admin/users" className="rounded-xl border border-[#dbc9ad] bg-white px-4 py-3 text-sm font-bold text-[#612f25]">Clear</Link>}
      </form>
      <p className="mt-5 text-sm font-semibold text-[#735f52]">{total} {total === 1 ? "student" : "students"}{query ? " found" : " registered"}</p>
      <div className="mt-3 space-y-3">
        {students.length === 0 && <p className="rounded-2xl border border-[#eadbc3] bg-white p-6 text-[#735f52]">No students found.</p>}
        {students.map((student) => {
          const hasPass = Boolean(student.annualAccessUntil && student.annualAccessUntil > now);
          return <article key={student.id} className="rounded-2xl border border-[#eadbc3] bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0"><h2 className="break-words font-serif text-xl font-bold text-[#48261f]">{student.fullName}</h2><p className="mt-1 break-all text-sm text-[#735f52]">{student.email}</p></div>
              <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${student.isActive ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`}>{student.isActive ? "Active" : "Inactive"}</span>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[#f1e5d2] pt-4 sm:grid-cols-4">
              {[["Registered", dateFormat.format(student.createdAt)], ["Email", student.emailVerifiedAt ? "Verified" : "Unverified"], ["Annual pass", hasPass ? `Until ${dateFormat.format(student.annualAccessUntil!)}` : "No active pass"], ["Completed sessions", student._count.attempts]].map(([label, value]) => <div key={label}><dt className="text-xs font-bold text-[#8a7767]">{label}</dt><dd className="mt-1 text-sm font-semibold text-[#48261f]">{value}</dd></div>)}
            </dl>
          </article>;
        })}
      </div>
      {pages > 1 && <nav aria-label="Student directory pages" className="mt-6 flex items-center justify-between gap-3 text-sm font-bold text-[#612f25]">
        {currentPage > 1 ? <Link href={pageUrl(currentPage - 1)}>← Previous</Link> : <span />}
        <span>Page {currentPage} of {pages}</span>
        {currentPage < pages ? <Link href={pageUrl(currentPage + 1)}>Next →</Link> : <span />}
      </nav>}
    </div>
  </main>;
}
