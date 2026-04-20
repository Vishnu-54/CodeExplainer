import { NextResponse } from "next/server";

import { generateTests } from "@/lib/analysis";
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

  const artifact = generateTests(file);
  await appendHistory({
    id: uid("hist"),
    action: "test-gen",
    fileName: file.name,
    timestamp: new Date().toISOString(),
    summary: `Generated ${artifact.framework} tests for ${file.name}.`,
    detail: artifact.rationale.join(" "),
  });

  return NextResponse.json(artifact);
}
