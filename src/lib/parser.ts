import type { Language, StoredFile } from "@/types";
import { uid } from "@/lib/utils";

export function inferLanguage(filename: string): Language {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".ts")) return "typescript";
  if (lower.endsWith(".js")) return "javascript";
  if (lower.endsWith(".py")) return "python";
  if (lower.endsWith(".java")) return "java";
  if (lower.endsWith(".json")) return "json";
  if (lower.endsWith(".sql")) return "sql";
  if (lower.endsWith(".html")) return "html";
  if (lower.endsWith(".css")) return "css";
  if (lower.endsWith(".md")) return "markdown";
  return "text";
}

export function summarizeContent(content: string) {
  const lines = content.split("\n").filter(Boolean);
  const first = lines.slice(0, 4).join(" ").slice(0, 180);
  return first || "Code file uploaded for repository analysis.";
}

export function extractTags(path: string, content: string) {
  const basis = `${path} ${content}`.toLowerCase();
  const dictionary = [
    "auth",
    "login",
    "payment",
    "api",
    "service",
    "controller",
    "db",
    "sql",
    "react",
    "hook",
    "test",
    "cache",
    "queue",
  ];
  return dictionary.filter((tag) => basis.includes(tag)).slice(0, 5);
}

export function createStoredFile(path: string, content: string): StoredFile {
  const name = path.split(/[\\/]/).at(-1) || path;
  return {
    id: uid("file"),
    name,
    path,
    language: inferLanguage(name),
    size: content.length,
    content,
    summary: summarizeContent(content),
    uploadedAt: new Date().toISOString(),
    tags: extractTags(path, content),
  };
}

export function chunkContent(content: string, chunkSize = 500) {
  const lines = content.split("\n");
  const chunks: string[] = [];
  let current = "";
  for (const line of lines) {
    if ((current + line).length > chunkSize) {
      chunks.push(current);
      current = `${line}\n`;
    } else {
      current += `${line}\n`;
    }
  }
  if (current.trim()) chunks.push(current);
  return chunks;
}
