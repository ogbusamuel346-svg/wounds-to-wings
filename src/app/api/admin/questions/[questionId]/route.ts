import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/auth/session";
import { db } from "@/lib/db";

export const runtime = "nodejs";

const actionSchema = z.object({ action: z.enum(["PUBLISH", "UNPUBLISH", "REJECT"]) });

export async function PATCH(request: Request, { params }: { params: Promise<{ questionId: string }> }) {
  const auth = await requireApiRole("ADMIN");
  if (auth.response) return auth.response;
  const { questionId } = await params;
  const parsed = actionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Choose a valid review action." }, { status: 400 });

  const question = await db.question.findUnique({ where: { id: questionId }, select: { id: true, status: true, options: { select: { optionLabel: true } } } });
  if (!question) return NextResponse.json({ error: "Question not found." }, { status: 404 });
  const action = parsed.data.action;
  if (action === "PUBLISH" && (question.options.length !== 4 || new Set(question.options.map((option) => option.optionLabel)).size !== 4)) {
    return NextResponse.json({ error: "This question needs four distinct answer options before it can be published." }, { status: 400 });
  }
  if (action === "PUBLISH" && question.status === "PUBLISHED") return NextResponse.json({ message: "Question is already published." });
  if (action === "UNPUBLISH" && question.status !== "PUBLISHED") return NextResponse.json({ error: "Only a published question can be unpublished." }, { status: 400 });
  if (action === "REJECT" && question.status === "PUBLISHED") return NextResponse.json({ error: "Unpublish this question before rejecting it." }, { status: 400 });

  const status = action === "PUBLISH" ? "PUBLISHED" : action === "UNPUBLISH" ? "APPROVED" : "REJECTED";
  await db.$transaction([
    db.question.update({ where: { id: questionId }, data: { status, reviewedById: auth.user!.id, publishedAt: action === "PUBLISH" ? new Date() : null } }),
    db.questionReview.create({ data: { questionId, adminId: auth.user!.id, action, reviewNotes: null } }),
  ]);
  return NextResponse.json({ message: action === "PUBLISH" ? "Question published for students." : action === "UNPUBLISH" ? "Question removed from student practice." : "Question rejected." });
}
