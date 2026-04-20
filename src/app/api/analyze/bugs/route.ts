import { NextResponse } from "next/server";

import { detectBugs } from "@/lib/analysis";
import { appendHistory, readDatabase } from "@/lib/storage";
import { uid } from "@/lib/utils";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const { fileId } = (await request.json()) as { fileId?: string };
  const db = await readDatabase();
  const file = db.files.find((item) => item.id === fileId);
  if (!file) {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }

  const issues = detectBugs(file);
  await appendHistory({
    id: uid("hist"),
    action: "bug-scan",
    fileName: file.name,
    timestamp: new Date().toISOString(),
    summary: `Scanned ${file.name} and found ${issues.length} issue${issues.length > 1 ? "s" : ""}.`,
    detail: issues.map((issue) => issue.title).join(", "),
  });

  return NextResponse.json({ issues });
}
