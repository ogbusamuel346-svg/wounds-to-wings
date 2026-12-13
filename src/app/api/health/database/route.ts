import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await db.$queryRaw<Array<{ database: string }>>`SELECT current_database()::text AS database`;
    return NextResponse.json({ ok: true, database: rows[0]?.database ?? "unknown" }, { status: 200 });
  } catch (error) {
    console.error("Database health check failed", error);
    return NextResponse.json(
      { ok: false, error: "Database connection failed or DATABASE_URL is not configured." },
      { status: 503 },
    );
  }
}
