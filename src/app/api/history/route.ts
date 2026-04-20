import { NextResponse } from "next/server";

import { readDatabase } from "@/lib/storage";

export const runtime = "nodejs";

export async function GET() {
  const db = await readDatabase();
  return NextResponse.json({ history: db.history });
}
