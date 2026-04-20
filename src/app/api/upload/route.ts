import { NextResponse } from "next/server";

import { createStoredFile } from "@/lib/parser";
import { appendFiles, appendHistory } from "@/lib/storage";
import { uid } from "@/lib/utils";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const formData = await request.formData();
  const entries = formData.getAll("files");
  const created = [];

  for (const entry of entries) {
    if (entry instanceof File) {
      const content = await entry.text();
      if (content.trim()) {
        created.push(createStoredFile(entry.name, content));
      }
    }
  }

  const manualPath = formData.get("manualPath");
  const manualCode = formData.get("manualCode");
  if (typeof manualPath === "string" && typeof manualCode === "string" && manualPath.trim() && manualCode.trim()) {
    created.push(createStoredFile(manualPath.trim(), manualCode));
  }

  if (!created.length) {
    return NextResponse.json({ error: "No files or manual code submitted." }, { status: 400 });
  }

  const db = await appendFiles(created);
  await appendHistory({
    id: uid("hist"),
    action: "upload",
    fileName: `${created.length} file(s)`,
    timestamp: new Date().toISOString(),
    summary: `Indexed ${created.length} new repository asset${created.length > 1 ? "s" : ""}.`,
    detail: `Added ${created.map((file) => file.name).join(", ")} to the DevPilot workspace.`,
  });

  return NextResponse.json({ files: db.files, uploaded: created.length });
}
