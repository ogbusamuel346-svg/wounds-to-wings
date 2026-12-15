import { requirePageRole } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { PracticeWorkspace } from "@/components/practice/practice-workspace";

export const dynamic = "force-dynamic";

export default async function PracticePage({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  const { mode: requestedMode } = await searchParams;
  await requirePageRole("STUDENT");
  const chapters = await db.chapter.findMany({
    where: { novel: { isActive: true }, questions: { some: { status: "PUBLISHED" } } },
    orderBy: { chapterNumber: "asc" },
    select: { id: true, chapterNumber: true, title: true, _count: { select: { questions: { where: { status: "PUBLISHED" } } } } },
  });
  const publishedQuestionCount = chapters.reduce((sum, chapter) => sum + chapter._count.questions, 0);
  const initialMode = requestedMode === "RANDOM" || requestedMode === "CBT" ? requestedMode : "CHAPTER";
  return <PracticeWorkspace chapters={chapters.map(({ _count, ...chapter }) => ({ ...chapter, questionCount: _count.questions }))} publishedQuestionCount={publishedQuestionCount} initialMode={initialMode} />;
}
