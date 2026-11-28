import Papa from "papaparse";
import { resolveCategory } from "./categories.ts";
import { splitMeaning } from "./meaning.ts";
import type { TermSource } from "../types.ts";

export type ImportedDraft = {
  word: string;
  gloss: string;
  explanation: string;
  example: string;
  categoryId: string;
  categoryName: string;
  source: TermSource;
};

const HEADER_ALIASES: Record<string, "word" | "meaning" | "example" | "category"> = {
  单词: "word",
  word: "word",
  term: "word",
  释义: "meaning",
  meaning: "meaning",
  definition: "meaning",
  例句: "example",
  example: "example",
  sentence: "example",
  分类: "category",
  category: "category",
  deck: "category",
};

export function parseCsv(text: string): { drafts: ImportedDraft[]; skipped: number } {
  const cleaned = text.replace(/^\uFEFF/, "");
  const parsed = Papa.parse<string[]>(cleaned, { skipEmptyLines: "greedy" });
  const rows = parsed.data.filter((row) => row.some((cell) => cell.trim()));
  if (rows.length === 0) return { drafts: [], skipped: 0 };

  const headerCells = rows[0]?.map((cell) => cell.trim().toLowerCase()) ?? [];
  const mapping = new Map<"word" | "meaning" | "example" | "category", number>();
  headerCells.forEach((cell, index) => {
    const key = HEADER_ALIASES[cell];
    if (key && !mapping.has(key)) mapping.set(key, index);
  });
  const hasHeader = mapping.has("word") && mapping.has("meaning");
  const dataRows = hasHeader ? rows.slice(1) : rows;
  const indexOf = (key: "word" | "meaning" | "example" | "category", fallback: number) =>
    hasHeader ? mapping.get(key) ?? -1 : fallback;

  const drafts: ImportedDraft[] = [];
  let skipped = 0;
  for (const row of dataRows) {
    const word = (row[indexOf("word", 0)] ?? "").trim();
    const meaning = (row[indexOf("meaning", 1)] ?? "").trim();
    const exampleIndex = indexOf("example", 2);
    const categoryIndex = indexOf("category", 3);
    const example = exampleIndex >= 0 ? (row[exampleIndex] ?? "").trim() : "";
    const category = categoryIndex >= 0 ? (row[categoryIndex] ?? "").trim() : "";
    if (!word || !meaning) {
      skipped += 1;
      continue;
    }
    const split = splitMeaning(meaning);
    const resolved = resolveCategory(category);
    drafts.push({
      word,
      gloss: split.gloss,
      explanation: split.explanation,
      example,
      categoryId: resolved.id,
      categoryName: resolved.name,
      source: "import",
    });
  }
  return { drafts, skipped };
}
