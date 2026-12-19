import { NextResponse } from "next/server";
import { estimate } from "@/lib/engine";

export const runtime = "nodejs";
export async function POST(request) {
  try {
    const body = await request.json();
    const result = estimate(body);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: "Unable to estimate workload", detail: error.message }, { status: 400 });
  }
}
