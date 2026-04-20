import { NextResponse } from "next/server";

import { readDatabase, updateSettings } from "@/lib/storage";

export const runtime = "nodejs";

export async function GET() {
  const db = await readDatabase();
  return NextResponse.json({ settings: db.settings });
}

export async function PATCH(request: Request) {
  const payload = (await request.json()) as Record<string, unknown>;
  const settings = await updateSettings(payload);
  return NextResponse.json({ settings });
}
