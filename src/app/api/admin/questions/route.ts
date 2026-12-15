import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/auth/session";
import { db } from "@/lib/db";

export const runtime = "nodejs";

const questionSchema = z.object({
  chapterId: z.string().min(1),
  questionText: z.string().trim().min(10).max(2000),
  options: z.object({ A: z.string().trim().min(1).max(500), B: z.string().trim().min(1).max(500), C: z.string().trim().min(1).max(500), D: z.string().trim().min(1).max(500) }),
  correctOption: z.enum(["A", "B", "C", "D"]),
  explanation: z.string().trim().min(10).max(3000),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  category: z.string().trim().min(2).max(80),
  sourcePage: z.number().int().min(1).max(65).nullable().optional(),
});

export async function POST(request: Request) {
  const auth = await requireApiRole("ADMIN");
  if (auth.response) return auth.response;
  const parsed = questionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Complete the question, four options, answer and explanation." }, { status: 400 });
  const chapter = await db.chapter.findFirst({ where: { id: parsed.data.chapterId, novel: { isActive: true } }, select: { id: true } });
  if (!chapter) return NextResponse.json({ error: "Choose a chapter from the active novel." }, { status: 400 });

  const question = await db.question.create({
    data: {
      chapterId: chapter.id,
      questionText: parsed.data.questionText,
      correctOption: parsed.data.correctOption,
      explanation: parsed.data.explanation,
      difficulty: parsed.data.difficulty,
      category: parsed.data.category,
      sourcePage: parsed.data.sourcePage ?? null,
      status: "DRAFT",
      createdById: auth.user!.id,
      options: { create: Object.entries(parsed.data.options).map(([optionLabel, optionText]) => ({ optionLabel, optionText })) },
    },
    select: {
      id: true, questionText: true, status: true, difficulty: true, category: true, sourcePage: true, createdAt: true,
      chapter: { select: { chapterNumber: true, title: true } },
      options: { orderBy: { optionLabel: "asc" }, select: { optionLabel: true, optionText: true } },
    },
  });
  return NextResponse.json({ question: { ...question, createdAt: question.createdAt.toISOString() }, message: "Question saved as a draft. Review it before publishing." }, { status: 201 });
}
