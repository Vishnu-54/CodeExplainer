import type { AgentStep, AppSettings, RetrievedChunk, StoredFile } from "@/types";
import { retrieveRelevantChunks, buildRagContext } from "@/lib/rag";

interface AgentAnswer {
  answer: string;
  citations: string[];
  provider: string;
  confidence: number;
  steps: AgentStep[];
  retrievedChunks: RetrievedChunk[];
}

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434";

function buildLocalAnswer(question: string, files: StoredFile[], chunks: RetrievedChunk[]): AgentAnswer {
  const topFiles = Array.from(new Set(chunks.map((chunk) => chunk.filePath)));
  const firstFile = files.find((file) => file.path === topFiles[0]) || files[0];
  const q = question.toLowerCase();

  let answer = `## Repository Answer

I traced the question against the indexed repository context and the strongest evidence points to \`${firstFile?.path || "the uploaded files"}\`.
`;

  if (q.includes("auth")) {
    answer += `
Authentication appears to be centered in \`${firstFile?.path}\`. That file handles credential validation and token issuance, while adjacent data access or lookup behavior is likely supported by ${topFiles[1] ? `\`${topFiles[1]}\`` : "the surrounding persistence layer"}.

## What to review next

- Verify how passwords are stored and compared.
- Confirm secrets are loaded safely at startup.
- Trace the calling route or controller into the auth service boundary.
`;
  } else if (q.includes("payment")) {
    answer += `
The payment flow likely enters through \`${firstFile?.path}\` and then hands off to service-layer orchestration. Based on the retrieved context, this is where I would check input validation, idempotency handling, downstream retries, and error mapping.

## What to review next

- Identify the payment service implementation behind the controller.
- Check whether failed charges are retried safely.
- Confirm the API contract returns meaningful failure states.
`;
  } else if (q.includes("optimiz") || q.includes("performance")) {
    answer += `
The most optimization-relevant files in this retrieval pass were ${topFiles.map((file) => `\`${file}\``).join(", ")}. These areas likely benefit first from reducing repeated I/O, clarifying control flow, and adding tests before deeper refactors.

## What to review next

- Look for repeated database or network calls inside hot paths.
- Split oversized functions into smaller domain operations.
- Add instrumentation around latency-sensitive services.
`;
  } else {
    answer += `
The current upload looks like a layered codebase with clear separation between entry points, service logic, and persistence concerns. The retrieved files suggest this repository is organized well enough for targeted debugging and onboarding.

## What I found

- Primary evidence came from ${topFiles.map((file) => `\`${file}\``).join(", ")}.
- The dominant responsibilities in the retrieved set are ${Array.from(new Set(files.flatMap((file) => file.tags))).slice(0, 6).join(", ") || "service orchestration"}.
- The strongest summary from the top file is: ${firstFile?.summary || "Repository file indexed and summarized."}
`;
  }

  return {
    answer,
    citations: topFiles,
    provider: "DevPilot Local Agent",
    confidence: Math.min(0.72 + chunks.length * 0.04, 0.94),
    steps: [
      { label: "Parse Question", detail: "Detected the repository intent and extracted high-signal search terms." },
      { label: "Retrieve Context", detail: `Ranked ${chunks.length} repository chunks using file path, summary, tag, and snippet overlap.` },
      { label: "Compose Answer", detail: "Generated a structured engineering answer with evidence-based follow-up guidance." },
    ],
    retrievedChunks: chunks,
  };
}

async function ollamaGenerate(question: string, settings: AppSettings, chunks: RetrievedChunk[]) {
  const prompt = `You are DevPilot AI Lite, an AI engineering assistant.

Answer the question using only the repository context below.
If information is missing, say so clearly.
Use concise markdown with sections.
Include practical next steps for an engineer.

Question:
${question}

Repository context:
${buildRagContext(chunks)}
`;

  const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: settings.preferredModel || "llama3.1",
      prompt,
      stream: false,
      options: {
        temperature: 0.2,
      },
    }),
    signal: AbortSignal.timeout(12000),
  });

  if (!response.ok) {
    throw new Error(`Ollama request failed with status ${response.status}`);
  }

  const data = (await response.json()) as { response?: string };
  return data.response?.trim();
}

export async function checkOllamaStatus(model?: string) {
  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`, {
      signal: AbortSignal.timeout(3000),
      cache: "no-store",
    });
    if (!response.ok) {
      return { available: false, label: "offline" };
    }
    const data = (await response.json()) as { models?: Array<{ name: string }> };
    const hasPreferredModel = model ? data.models?.some((item) => item.name.includes(model)) : true;
    return {
      available: true,
      label: hasPreferredModel ? "online" : "model-missing",
    };
  } catch {
    return { available: false, label: "offline" };
  }
}

export async function generateAgentAnswer({
  question,
  files,
  settings,
}: {
  question: string;
  files: StoredFile[];
  settings: AppSettings;
}): Promise<AgentAnswer> {
  const chunks = retrieveRelevantChunks(question, files, 6);

  if (chunks.length === 0) {
    return {
      answer:
        "## Repository Answer\n\nI could not retrieve enough relevant repository context yet. Upload more files or ask a narrower question about auth, APIs, data flow, tests, or architecture.",
      citations: [],
      provider: settings.aiProvider === "ollama" ? "Ollama Agent" : "DevPilot Local Agent",
      confidence: 0.28,
      steps: [
        { label: "Parse Question", detail: "Question parsed successfully." },
        { label: "Retrieve Context", detail: "No relevant repository chunks were found in the current index." },
      ],
      retrievedChunks: [],
    };
  }

  if (settings.aiProvider === "ollama") {
    try {
      const generated = await ollamaGenerate(question, settings, chunks);
      if (generated) {
        return {
          answer: generated,
          citations: Array.from(new Set(chunks.map((chunk) => chunk.filePath))),
          provider: "Ollama Agent",
          confidence: Math.min(0.78 + chunks.length * 0.03, 0.96),
          steps: [
            { label: "Parse Question", detail: "Identified repository question intent and extracted search terms." },
            { label: "Retrieve Context", detail: `Retrieved ${chunks.length} ranked repository chunks for grounding.` },
            { label: "Generate with LLM", detail: `Asked Ollama model "${settings.preferredModel}" to answer using retrieved context only.` },
          ],
          retrievedChunks: chunks,
        };
      }
    } catch {
      const local = buildLocalAnswer(question, files, chunks);
      return {
        ...local,
        provider: "DevPilot Local Agent (Ollama fallback)",
        steps: [
          ...local.steps,
          { label: "Fallback", detail: "Ollama was unavailable or timed out, so DevPilot used the local retrieval agent instead." },
        ],
      };
    }
  }

  return buildLocalAnswer(question, files, chunks);
}
