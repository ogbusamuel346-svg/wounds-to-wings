import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { getAnnualPassPrice } from "@/lib/payments/settings";

export const runtime = "nodejs";

const startSchema = z.object({
  mode: z.enum(["CHAPTER", "RANDOM", "CBT"]),
  chapterId: z.string().optional(),
  questionCount: z.number().int().min(1).max(100).optional(),
});

function shuffle<T>(items: T[]) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export async function POST(request: Request) {
  const auth = await requireApiRole("STUDENT");
  if (auth.response) return auth.response;
  const parsed = startSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Choose a valid practice mode." }, { status: 400 });
  const { mode, chapterId } = parsed.data;
  const account = await db.user.findUnique({ where: { id: auth.user!.id }, select: { annualAccessUntil: true } });
  const hasAnnualAccess = auth.user!.role === "ADMIN" || Boolean(account?.annualAccessUntil && account.annualAccessUntil > new Date());
  if (!hasAnnualAccess && mode === "CBT") {
    const price = await getAnnualPassPrice();
    return NextResponse.json({ code: "ANNUAL_PASS_REQUIRED", error: `The full timed CBT is included with the ₦${price.toLocaleString("en-NG")} annual practice pass.` }, { status: 402 });
  }

  if (mode === "CHAPTER" && !chapterId) return NextResponse.json({ error: "Choose a chapter first." }, { status: 400 });
  if (mode === "CHAPTER" && chapterId) {
    const chapter = await db.chapter.findFirst({ where: { id: chapterId, novel: { isActive: true } }, select: { id: true } });
    if (!chapter) return NextResponse.json({ error: "That chapter is not available." }, { status: 404 });
  }

  const where = {
    status: "PUBLISHED" as const,
    chapter: { novel: { isActive: true }, ...(mode === "CHAPTER" ? { id: chapterId } : {}) },
  };
  const ids = await db.question.findMany({ where, select: { id: true } });
  if (!ids.length) return NextResponse.json({ error: "There are no published questions for this selection yet." }, { status: 404 });

  const requestedCount = hasAnnualAccess
    ? mode === "CBT" ? 50 : mode === "CHAPTER" ? 20 : parsed.data.questionCount ?? 10
    : 5;
  const selectedIds = shuffle(ids).slice(0, Math.min(requestedCount, ids.length)).map(({ id }) => id);
  const questions = await db.question.findMany({
    where: { id: { in: selectedIds } },
    select: { id: true, questionText: true, options: { orderBy: { optionLabel: "asc" }, select: { optionLabel: true, optionText: true } } },
  });
  const ordered = selectedIds.map((id) => questions.find((question) => question.id === id)!).filter(Boolean);
  const attempt = await db.practiceAttempt.create({
    data: {
      userId: auth.user!.id,
      practiceType: mode,
      chapterId: mode === "CHAPTER" ? chapterId : null,
      totalQuestions: ordered.length,
      answers: { create: ordered.map(({ id }) => ({ questionId: id })) },
    },
    select: { id: true, startedAt: true },
  });

  return NextResponse.json({ attemptId: attempt.id, startedAt: attempt.startedAt.toISOString(), questions: ordered }, { status: 201 });
}
