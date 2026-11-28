import aiRaw from "./ai.tsv?raw";
import engineeringRaw from "./engineering.tsv?raw";
import programmingRaw from "./programming.tsv?raw";
import { builtinCategory } from "../lib/categories.ts";
import { slug } from "../lib/ids.ts";
import type { Term } from "../types.ts";

function parseTable(raw: string, categoryId: string): Term[] {
  const category = builtinCategory(categoryId);
  if (!category) throw new Error(`Unknown category ${categoryId}`);
  const terms: Term[] = [];
  const seen = new Set<string>();
  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const [word, gloss, explanation, example] = trimmed.split("\t");
    if (!word || !gloss || !explanation || !example) {
      throw new Error(`Bad term row: ${trimmed}`);
    }
    const id = `builtin:${categoryId}:${slug(word)}`;
    if (seen.has(id)) throw new Error(`Duplicate term id ${id}`);
    seen.add(id);
    terms.push({
      id,
      word,
      gloss,
      explanation,
      example,
      categoryId,
      categoryName: category.name,
      source: "original",
    });
  }
  return terms;
}

export const programmingTerms = parseTable(programmingRaw, "programming");
export const engineeringTerms = parseTable(engineeringRaw, "engineering");
export const aiTerms = parseTable(aiRaw, "ai");

export const builtinTerms: Term[] = [
  ...programmingTerms,
  ...engineeringTerms,
  ...aiTerms,
];
