import { NextResponse } from "next/server";

import { generateAgentAnswer } from "@/lib/ai-provider";
import { appendHistory, readDatabase, saveChatMessage } from "@/lib/storage";
import { uid } from "@/lib/utils";

export const runtime = "nodejs";

export async function GET() {
  const db = await readDatabase();
  return NextResponse.json({ messages: db.chat });
}

export async function POST(request: Request) {
  const { question } = (await request.json()) as { question?: string };
  if (!question?.trim()) {
    return NextResponse.json({ error: "Question is required." }, { status: 400 });
  }

  const db = await readDatabase();
  const userMessage = {
    id: uid("chat"),
    role: "user" as const,
    content: question,
    createdAt: new Date().toISOString(),
  };
  await saveChatMessage(userMessage);

  const result = await generateAgentAnswer({
    question,
    files: db.files,
    settings: db.settings,
  });
  const assistantMessage = {
    id: uid("chat"),
    role: "assistant" as const,
    content: result.answer,
    citations: result.citations,
    provider: result.provider,
    confidence: result.confidence,
    steps: result.steps,
    retrievedChunks: result.retrievedChunks,
    createdAt: new Date().toISOString(),
  };

  await saveChatMessage(assistantMessage);
  await appendHistory({
    id: uid("hist"),
    action: "chat",
    fileName: "Repository",
    timestamp: new Date().toISOString(),
    summary: `Answered repository-aware chat query using ${result.provider}.`,
    detail: question,
  });

  return NextResponse.json({ message: assistantMessage });
}
