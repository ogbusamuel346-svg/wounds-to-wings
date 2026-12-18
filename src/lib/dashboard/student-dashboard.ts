import "server-only";
import { db } from "@/lib/db";

export async function getStudentDashboardData(userId: string) {
  const completedAttemptFilter = { userId, submittedAt: { not: null } };

  const [summary, recentAttempts, chapters, chapterAttempts, publishedQuestionCount, account, appSettings] = await Promise.all([
    db.practiceAttempt.aggregate({
      where: completedAttemptFilter,
      _count: { _all: true },
      _sum: { totalQuestions: true },
      _avg: { score: true },
      _max: { score: true },
    }),
    db.practiceAttempt.findMany({
      where: completedAttemptFilter,
      orderBy: { submittedAt: "desc" },
      take: 5,
      select: {
        id: true,
        practiceType: true,
        totalQuestions: true,
        correctAnswers: true,
        score: true,
        submittedAt: true,
        durationSeconds: true,
        chapter: { select: { chapterNumber: true, title: true } },
      },
    }),
    db.chapter.findMany({
      where: { novel: { isActive: true } },
      orderBy: { chapterNumber: "asc" },
      select: {
        id: true,
        chapterNumber: true,
        title: true,
        summary: true,
        _count: { select: { questions: { where: { status: "PUBLISHED" } } } },
      },
    }),
    db.practiceAttempt.groupBy({
      by: ["chapterId"],
      where: { ...completedAttemptFilter, chapterId: { not: null } },
      _sum: { totalQuestions: true },
    }),
    db.question.count({ where: { status: "PUBLISHED", chapter: { novel: { isActive: true } } } }),
    db.user.findUnique({ where: { id: userId }, select: { annualAccessUntil: true } }),
    db.appSetting.upsert({ where: { id: "global" }, create: { id: "global", annualPassPrice: 700 }, update: {}, select: { annualPassPrice: true } }),
  ]);

  const attemptsByChapter = new Map(
    chapterAttempts
      .filter((entry): entry is typeof entry & { chapterId: string } => entry.chapterId !== null)
      .map((entry) => [entry.chapterId, entry._sum.totalQuestions ?? 0]),
  );

  return {
    stats: {
      attemptedQuestions: summary._sum.totalQuestions ?? 0,
      practiceSessions: summary._count._all,
      averageScore: Number(summary._avg.score ?? 0),
      highestScore: Number(summary._max.score ?? 0),
    },
    publishedQuestionCount,
    annualAccessUntil: account?.annualAccessUntil?.toISOString() ?? null,
    annualPassPrice: appSettings.annualPassPrice,
    recentAttempts: recentAttempts.map((attempt) => ({
      id: attempt.id,
      practiceType: attempt.practiceType,
      totalQuestions: attempt.totalQuestions,
      correctAnswers: attempt.correctAnswers,
      score: Number(attempt.score),
      submittedAt: attempt.submittedAt?.toISOString() ?? null,
      durationSeconds: attempt.durationSeconds,
      chapter: attempt.chapter,
    })),
    chapters: chapters.map((chapter) => {
      const availableQuestions = chapter._count.questions;
      const attemptedQuestions = attemptsByChapter.get(chapter.id) ?? 0;
      return {
        id: chapter.id,
        chapterNumber: chapter.chapterNumber,
        title: chapter.title,
        summary: chapter.summary,
        availableQuestions,
        attemptedQuestions,
        progress: availableQuestions > 0
          ? Math.min(100, Math.round((attemptedQuestions / availableQuestions) * 100))
          : 0,
      };
    }),
  };
}
