import { NextResponse } from "next/server";
import { SYSTEM } from "@/lib/config";

export const runtime = "nodejs";
export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "CloudWise API",
    roll_no: SYSTEM.rollNo,
    problem: SYSTEM.problem,
    commit: process.env.APP_COMMIT || process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) || "deployment",
    timestamp: new Date().toISOString()
  });
}
