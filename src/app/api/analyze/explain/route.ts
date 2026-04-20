import { NextResponse } from "next/server";

import { explainFile } from "@/lib/analysis";
import { appendHistory, readDatabase } from "@/lib/storage";
import type { ExplainMode } from "@/types";
import { uid } from "@/lib/utils";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const { fileId, mode } = (await request.json()) as { fileId?: string; mode?: ExplainMode };
  const db = await readDatabase();
  const file = db.files.find((item) => item.id === fileId);

  if (!file) {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }

  const result = explainFile(file, mode || "deep-dive");
  await appendHistory({
    id: uid("hist"),
    action: "explain",
    fileName: file.name,
    timestamp: new Date().toISOString(),
    summary: `Generated ${result.mode} explanation for ${file.name}.`,
    detail: result.overview,
  });

  return NextResponse.json(result);
}
