import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { seededDatabase } from "@/data/seed";
import type {
  AppSettings,
  ChatMessage,
  DocumentationBundle,
  HistoryItem,
  StoredDatabase,
  StoredFile,
} from "@/types";

const storageDir = path.join(process.cwd(), "storage");
const storageFile = path.join(storageDir, "devpilot-db.json");

async function ensureStorage() {
  await mkdir(storageDir, { recursive: true });
  try {
    await readFile(storageFile, "utf8");
  } catch {
    await writeFile(storageFile, JSON.stringify(seededDatabase, null, 2), "utf8");
  }
}

export async function readDatabase(): Promise<StoredDatabase> {
  await ensureStorage();
  const raw = await readFile(storageFile, "utf8");
  return JSON.parse(raw) as StoredDatabase;
}

export async function writeDatabase(db: StoredDatabase) {
  await ensureStorage();
  await writeFile(storageFile, JSON.stringify(db, null, 2), "utf8");
}

export async function appendFiles(files: StoredFile[]) {
  const db = await readDatabase();
  db.files = [...files, ...db.files.filter((existing) => !files.some((file) => file.path === existing.path))];
  await writeDatabase(db);
  return db;
}

export async function appendHistory(item: HistoryItem) {
  const db = await readDatabase();
  db.history.unshift(item);
  await writeDatabase(db);
  return db;
}

export async function saveChatMessage(message: ChatMessage) {
  const db = await readDatabase();
  db.chat.push(message);
  await writeDatabase(db);
  return db;
}

export async function saveDocs(docs: DocumentationBundle) {
  const db = await readDatabase();
  db.docs = docs;
  await writeDatabase(db);
  return db;
}

export async function updateSettings(settings: Partial<AppSettings>) {
  const db = await readDatabase();
  db.settings = { ...db.settings, ...settings };
  await writeDatabase(db);
  return db.settings;
}
