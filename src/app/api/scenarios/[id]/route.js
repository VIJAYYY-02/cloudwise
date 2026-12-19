import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(_request, { params }) {
  try {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured.");
    const { id } = await params;
    const sql = neon(process.env.DATABASE_URL);
    const rows = await sql`SELECT id, name, workload, result, created_at FROM scenarios WHERE id = ${id} LIMIT 1`;
    if (!rows.length) return NextResponse.json({ error: "Scenario not found" }, { status: 404 });
    return NextResponse.json(rows[0]);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }
}
