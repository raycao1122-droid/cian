import { unzipSync } from "fflate";
import { decompress } from "fzstd";
import initSqlJs from "sql.js";
import type { Database, SqlJsStatic } from "sql.js";
import { resolveCategory } from "./categories.ts";
import { splitMeaning } from "./meaning.ts";
import type { ImportedDraft } from "./csv.ts";
import wasmUrl from "sql.js/dist/sql-wasm.wasm?url";

let sqlPromise: Promise<SqlJsStatic> | undefined;

async function loadSql(): Promise<SqlJsStatic> {
  sqlPromise ??= initSqlJs({ locateFile: () => wasmUrl });
  return sqlPromise;
}

export async function parseApkg(buffer: ArrayBuffer): Promise<ImportedDraft[]> {
  return parseApkgWithSql(await loadSql(), buffer);
}

export function parseApkgWithSql(SQL: SqlJsStatic, buffer: ArrayBuffer): ImportedDraft[] {
  const entries = unzipSync(new Uint8Array(buffer));
  const sqliteBytes = readCollection(entries);
  const db = new SQL.Database(sqliteBytes);
  try {
    return notesToDrafts(db);
  } finally {
    db.close();
  }
}

function readCollection(entries: Record<string, Uint8Array>): Uint8Array {
  const compressed = entries["collection.anki21b"];
  if (compressed) {
    try {
      return decompress(compressed);
    } catch {
      throw new Error("这个 .apkg 的压缩格式读不了。可以改用 CSV，或在 Anki 里导出成 CSV。");
    }
  }
  const plain = entries["collection.anki21"] ?? entries["collection.anki2"];
  if (!plain) throw new Error("这个 .apkg 里没有能读取的牌组。");
  return plain;
}

function notesToDrafts(db: Database): ImportedDraft[] {
  if (!hasTable(db, "notes")) throw new Error("这个 .apkg 里没有能读取的牌组。");
  const deckNames = deckNameMap(db);
  const cardDeck = new Map<number, number>();
  if (hasTable(db, "cards")) {
    const cards = db.exec("SELECT nid, did FROM cards");
    for (const row of cards[0]?.values ?? []) {
      const nid = Number(row[0]);
      const did = Number(row[1]);
      if (!cardDeck.has(nid)) cardDeck.set(nid, did);
    }
  }
  const notes = db.exec("SELECT id, flds FROM notes");
  const drafts: ImportedDraft[] = [];
  const seen = new Set<string>();
  for (const row of notes[0]?.values ?? []) {
    const id = Number(row[0]);
    const fields = String(row[1] ?? "")
      .split("\u001f")
      .map(cleanField);
    const word = fields[0] ?? "";
    const meaning = fields[1] ?? "";
    if (!word || !meaning || word.length > 80) continue;
    const example = fields[2] ?? "";
    const did = cardDeck.get(id);
    const deck = did !== undefined ? deckNames.get(did) : undefined;
    const category = resolveCategory(deck && deck !== "Default" ? deck : fields[3] || "导入");
    const key = `${category.id}::${word.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const split = splitMeaning(meaning);
    if (!split.gloss) continue;
    drafts.push({
      word,
      gloss: split.gloss,
      explanation: split.explanation,
      example,
      categoryId: category.id,
      categoryName: category.name,
      source: "import",
    });
  }
  if (drafts.length === 0) throw new Error("这个 .apkg 里没有读出单词和释义。");
  return drafts;
}

function deckNameMap(db: Database): Map<number, string> {
  const names = new Map<number, string>();
  if (hasTable(db, "decks")) {
    const rows = db.exec("SELECT id, name FROM decks");
    for (const row of rows[0]?.values ?? []) {
      names.set(Number(row[0]), String(row[1] ?? "").replace(/::/g, " / "));
    }
    return names;
  }
  if (!hasTable(db, "col")) return names;
  const rows = db.exec("SELECT decks FROM col");
  const raw = rows[0]?.values[0]?.[0];
  if (typeof raw !== "string") return names;
  try {
    const parsed = JSON.parse(raw) as Record<string, { name?: string }>;
    for (const [id, deck] of Object.entries(parsed)) {
      if (deck?.name) names.set(Number(id), deck.name.replace(/::/g, " / "));
    }
  } catch {
    return names;
  }
  return names;
}

function hasTable(db: Database, name: string): boolean {
  const stmt = db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?");
  stmt.bind([name]);
  const ok = stmt.step();
  stmt.free();
  return ok;
}

function cleanField(value: string): string {
  return value
    .replace(/\{\{c\d+::([\s\S]*?)\}\}/g, "$1")
    .replace(/\[sound:[^\]]+\]/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/div>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
