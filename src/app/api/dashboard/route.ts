import { NextResponse } from "next/server";

import { buildDashboardData } from "@/lib/dashboard";
import { readDatabase } from "@/lib/storage";

export const runtime = "nodejs";

export async function GET() {
  const db = await readDatabase();
  return NextResponse.json(buildDashboardData(db));
}
