import { requirePageRole } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { PracticeWorkspace } from "@/components/practice/practice-workspace";
import { ManualAnnualPassCard } from "@/components/payments/manual-annual-pass-card";
import { getAnnualPassPrice } from "@/lib/payments/settings";

export const dynamic = "force-dynamic";

export default async function PracticePage({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  const { mode: requestedMode } = await searchParams;
  const user = await requirePageRole("STUDENT");
  const [chapters, annualPassPrice] = await Promise.all([db.chapter.findMany({
    where: { novel: { isActive: true }, questions: { some: { status: "PUBLISHED" } } },
    orderBy: { chapterNumber: "asc" },
    select: { id: true, chapterNumber: true, title: true, _count: { select: { questions: { where: { status: "PUBLISHED" } } } } },
  }), getAnnualPassPrice()]);
  const publishedQuestionCount = chapters.reduce((sum, chapter) => sum + chapter._count.questions, 0);
  const account = await db.user.findUnique({ where: { id: user.id }, select: { annualAccessUntil: true } });
  const accessUntil = account?.annualAccessUntil?.toISOString() ?? null;
  const hasAnnualAccess = user.role === "ADMIN" || Boolean(account?.annualAccessUntil && account.annualAccessUntil > new Date());
  const initialMode = requestedMode === "RANDOM" || requestedMode === "CBT" ? requestedMode : "CHAPTER";
  return <>
    <div className="mx-auto max-w-4xl px-5 pt-8 sm:px-8"><ManualAnnualPassCard accessUntil={accessUntil} price={annualPassPrice} /></div>
    <PracticeWorkspace chapters={chapters.map(({ _count, ...chapter }) => ({ ...chapter, questionCount: _count.questions }))} publishedQuestionCount={publishedQuestionCount} initialMode={initialMode} hasAnnualAccess={hasAnnualAccess} annualPassPrice={annualPassPrice} />
  </>;
}
