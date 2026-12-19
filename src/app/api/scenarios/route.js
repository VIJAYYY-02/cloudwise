import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { estimate, normaliseWorkload } from "@/lib/engine";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
function db() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured. Add a Neon Postgres connection string.");
  return neon(process.env.DATABASE_URL);
}
async function ensureTable(sql) {
  await sql`CREATE TABLE IF NOT EXISTS scenarios (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    workload JSONB NOT NULL,
    result JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
}
export async function GET() {
  try {
    const sql = db(); await ensureTable(sql);
    const rows = await sql`SELECT id, name, workload, created_at FROM scenarios ORDER BY created_at DESC LIMIT 50`;
    return NextResponse.json({ scenarios: rows });
  } catch (error) {
    return NextResponse.json({ error: error.message, scenarios: [] }, { status: 503 });
  }
}
export async function POST(request) {
  try {
    const body = await request.json();
    const workload = normaliseWorkload(body.workload || body);
    const result = estimate(workload);
    const id = crypto.randomUUID();
    const sql = db(); await ensureTable(sql);
    await sql`INSERT INTO scenarios (id, name, workload, result) VALUES (${id}, ${workload.name}, ${JSON.stringify(workload)}::jsonb, ${JSON.stringify(result)}::jsonb)`;
    return NextResponse.json({ id, name: workload.name, url: `/scenario/${id}`, result }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }
}
