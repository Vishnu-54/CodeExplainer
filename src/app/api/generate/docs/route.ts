import { NextResponse } from "next/server";

import { generateDocs } from "@/lib/analysis";
import { appendHistory, readDatabase, saveDocs } from "@/lib/storage";
import { uid } from "@/lib/utils";

export const runtime = "nodejs";

export async function GET() {
  const db = await readDatabase();
  return NextResponse.json({ docs: db.docs });
}

export async function POST() {
  const db = await readDatabase();
  const docs = generateDocs(db.files);
  await saveDocs(docs);
  await appendHistory({
    id: uid("hist"),
    action: "docs-gen",
    fileName: "Repository",
    timestamp: new Date().toISOString(),
    summary: "Generated repository documentation bundle.",
    detail: "README, architecture summary, onboarding guide, and API notes refreshed.",
  });

  return NextResponse.json(docs);
}
