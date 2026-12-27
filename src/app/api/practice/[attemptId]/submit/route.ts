import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/auth/session";
import { db } from "@/lib/db";

export const runtime = "nodejs";

const submitSchema = z.object({
  answers: z.array(z.object({ questionId: z.string(), selectedOption: z.enum(["A", "B", "C", "D"]).nullable() })).max(100),
});

export async function POST(request: Request, { params }: { params: Promise<{ attemptId: string }> }) {
  const auth = await requireApiRole("STUDENT");
  if (auth.response) return auth.response;
  const { attemptId } = await params;
  const parsed = submitSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Your answers could not be submitted." }, { status: 400 });

  const result = await db.$transaction(async (tx) => {
    const attempt = await tx.practiceAttempt.findFirst({
      where: { id: attemptId, userId: auth.user!.id },
      include: {
        answers: {
          include: {
            question: {
              select: {
                id: true,
                correctOption: true,
                explanation: true,
                options: {
                  orderBy: { optionLabel: "asc" },
                  select: { optionLabel: true, optionText: true },
                },
              },
            },
          },
        },
      },
    });
    if (!attempt) return { error: "Practice session not found." as const, status: 404 };
    if (attempt.submittedAt) return { error: "This session has already been submitted." as const, status: 409 };

    const received = new Map(parsed.data.answers.map((answer) => [answer.questionId, answer.selectedOption]));
    if (received.size !== parsed.data.answers.length || parsed.data.answers.some((answer) => !attempt.answers.some((saved) => saved.questionId === answer.questionId))) {
      return { error: "The submitted answers do not match this session." as const, status: 400 };
    }

    let correctAnswers = 0;
    const reviewed = attempt.answers.map((answer) => {
      const selectedOption = received.get(answer.questionId) ?? null;
      const isCorrect = selectedOption === answer.question.correctOption;
      if (isCorrect) correctAnswers++;
      return { answerId: answer.id, selectedOption, isCorrect, question: answer.question };
    });
    const submittedAt = new Date();
    const score = Math.round((correctAnswers / attempt.totalQuestions) * 10000) / 100;
    await Promise.all(reviewed.map((answer) => tx.studentAnswer.update({
      where: { id: answer.answerId },
      data: { selectedOption: answer.selectedOption, isCorrect: answer.isCorrect, answeredAt: answer.selectedOption ? submittedAt : null },
    })));
    await tx.practiceAttempt.update({
      where: { id: attempt.id },
      data: { correctAnswers, incorrectAnswers: attempt.totalQuestions - correctAnswers, score, submittedAt, durationSeconds: Math.max(0, Math.floor((submittedAt.getTime() - attempt.startedAt.getTime()) / 1000)) },
    });
    return {
      score,
      correctAnswers,
      totalQuestions: attempt.totalQuestions,
      durationSeconds: Math.max(0, Math.floor((submittedAt.getTime() - attempt.startedAt.getTime()) / 1000)),
      answers: reviewed.map(({ selectedOption, isCorrect, question }) => ({ questionId: question.id, selectedOption, isCorrect, correctOption: question.correctOption, explanation: question.explanation, options: question.options })),
    };
  });

  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result);
}
