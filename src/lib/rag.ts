import type { RetrievedChunk, StoredFile } from "@/types";
import { chunkContent } from "@/lib/parser";
import { normalizeText, uid } from "@/lib/utils";

function scoreChunk(question: string, file: StoredFile, chunk: string) {
  const tokens = normalizeText(question).split(/\s+/).filter((token) => token.length > 2);
  const corpus = normalizeText(`${file.path} ${file.summary} ${chunk}`);
  const overlap = tokens.reduce((sum, token) => sum + (corpus.includes(token) ? 1 : 0), 0);
  const pathBonus = tokens.some((token) => normalizeText(file.path).includes(token)) ? 1.5 : 0;
  const tagBonus = file.tags.some((tag) => tokens.includes(tag)) ? 1 : 0;
  return overlap + pathBonus + tagBonus;
}

export function retrieveRelevantChunks(question: string, files: StoredFile[], topK = 6): RetrievedChunk[] {
  return files
    .flatMap((file) =>
      chunkContent(file.content, 420).map((chunk) => ({
        id: uid("chunk"),
        fileId: file.id,
        filePath: file.path,
        preview: chunk.trim().slice(0, 320),
        score: scoreChunk(question, file, chunk),
      })),
    )
    .filter((chunk) => chunk.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

export function buildRagContext(chunks: RetrievedChunk[]) {
  return chunks
    .map(
      (chunk, index) =>
        `Context ${index + 1}\nFile: ${chunk.filePath}\nRelevance: ${chunk.score.toFixed(2)}\nSnippet:\n${chunk.preview}\n`,
    )
    .join("\n---\n");
}
