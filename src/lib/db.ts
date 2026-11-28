import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Settings, StoredCard, Term } from "../types.ts";

interface CianDB extends DBSchema {
  progress: { key: string; value: StoredCard };
  terms: { key: string; value: Term };
  meta: { key: string; value: Settings };
}

const DB_NAME = "cian";
const DB_VERSION = 1;

let database: Promise<IDBPDatabase<CianDB>> | undefined;

function db(): Promise<IDBPDatabase<CianDB>> {
  database ??= openDB<CianDB>(DB_NAME, DB_VERSION, {
    upgrade(database) {
      database.createObjectStore("progress", { keyPath: "termId" });
      database.createObjectStore("terms", { keyPath: "id" });
      database.createObjectStore("meta");
    },
  });
  return database;
}

export async function readProgress(): Promise<StoredCard[]> {
  return (await db()).getAll("progress");
}

export async function writeProgress(card: StoredCard): Promise<void> {
  await (await db()).put("progress", card);
}

export async function readCustomTerms(): Promise<Term[]> {
  return (await db()).getAll("terms");
}

export async function writeTerm(term: Term): Promise<void> {
  await (await db()).put("terms", term);
}

export async function readSettings(): Promise<Settings> {
  const stored = await (await db()).get("meta", "settings");
  return stored ?? { enabled: {} };
}

export async function writeSettings(settings: Settings): Promise<void> {
  await (await db()).put("meta", settings, "settings");
}

export async function replaceAll(input: {
  settings: Settings;
  customTerms: Term[];
  progress: StoredCard[];
}): Promise<void> {
  const database = await db();
  const tx = database.transaction(["progress", "terms", "meta"], "readwrite");
  await tx.objectStore("progress").clear();
  await tx.objectStore("terms").clear();
  await Promise.all(input.progress.map((card) => tx.objectStore("progress").put(card)));
  await Promise.all(input.customTerms.map((term) => tx.objectStore("terms").put(term)));
  await tx.objectStore("meta").put(input.settings, "settings");
  await tx.done;
}

/** Test hook so a fresh fake IndexedDB can be opened. */
export async function resetDatabaseForTests(): Promise<void> {
  if (database) {
    const open = await database;
    open.close();
  }
  database = undefined;
}
