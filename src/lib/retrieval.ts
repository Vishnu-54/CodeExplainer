import type { StoredFile } from "@/types";
import { normalizeText } from "@/lib/utils";

export function retrieveRelevantFiles(question: string, files: StoredFile[]) {
  const tokens = normalizeText(question).split(/\s+/).filter((token) => token.length > 2);
  return files
    .map((file) => {
      const corpus = normalizeText(`${file.path} ${file.summary} ${file.content}`);
      const score = tokens.reduce((sum, token) => sum + (corpus.includes(token) ? 1 : 0), 0);
      return { file, score };
    })
    .sort((a, b) => b.score - a.score)
    .filter((entry) => entry.score > 0)
    .slice(0, 4)
    .map((entry) => entry.file);
}

export function answerQuestion(question: string, files: StoredFile[]) {
  const relevant = retrieveRelevantFiles(question, files);
  const q = question.toLowerCase();

  if (relevant.length === 0) {
    return {
      answer:
        "I could not find a strong repository match yet. Upload more files or ask about auth, APIs, data flow, tests, or architecture to get a sharper answer.",
      citations: [],
    };
  }

  if (q.includes("auth")) {
    return {
      answer: `Authentication is primarily handled in ${relevant[0]?.path}. That file appears responsible for validating credentials and issuing a token, while related SQL or user lookup logic likely sits nearby in ${relevant[1]?.path || "the indexed data layer"}.`,
      citations: relevant.map((file) => file.path),
    };
  }

  if (q.includes("payment")) {
    return {
      answer: `The payment flow enters through ${relevant[0]?.path}. From there, request payloads are forwarded into service logic where charge orchestration likely occurs. I would review validation and downstream service calls next to confirm retries, idempotency, and failure handling.`,
      citations: relevant.map((file) => file.path),
    };
  }

  if (q.includes("optimiz") || q.includes("performance")) {
    return {
      answer: `The most optimization-sensitive areas appear to be ${relevant.map((file) => file.name).join(", ")}. I would start by reducing repeated I/O, tightening error boundaries, and adding tests around the hottest service or query path before refactoring.`,
      citations: relevant.map((file) => file.path),
    };
  }

  return {
    answer: `Here’s the repository-aware summary: ${relevant[0]?.summary} Supporting context also points to ${relevant
      .slice(1)
      .map((file) => file.path)
      .join(", ")}. Together these files suggest a layered architecture where request entry points, service orchestration, and data access are separated well enough for targeted debugging.`,
    citations: relevant.map((file) => file.path),
  };
}
