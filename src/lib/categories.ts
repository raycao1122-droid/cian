import { slug } from "./ids.ts";

export type CategoryInfo = {
  id: string;
  name: string;
  short: string;
};

export const BUILTIN_CATEGORIES: readonly CategoryInfo[] = [
  { id: "programming", name: "编程基础", short: "编程" },
  { id: "engineering", name: "工程与工作用语", short: "工程" },
  { id: "ai", name: "AI 与机器学习", short: "AI" },
];

const ALIASES: Record<string, string> = {
  编程基础: "programming",
  编程: "programming",
  programming: "programming",
  工程与工作用语: "engineering",
  工程: "engineering",
  engineering: "engineering",
  ai与机器学习: "ai",
  ai: "ai",
  机器学习: "ai",
  machinelearning: "ai",
};

export function builtinCategory(id: string): CategoryInfo | undefined {
  return BUILTIN_CATEGORIES.find((category) => category.id === id);
}

export function categoryShort(id: string, name: string): string {
  return builtinCategory(id)?.short ?? name.slice(0, 6);
}

export function resolveCategory(raw: string | undefined): CategoryInfo {
  const name = (raw ?? "").trim() || "未分类";
  const key = name.toLowerCase().replace(/\s+/g, "");
  const builtinId = ALIASES[key];
  if (builtinId) {
    return builtinCategory(builtinId) ?? { id: builtinId, name, short: name.slice(0, 6) };
  }
  return { id: `custom:${slug(name)}`, name, short: name.slice(0, 6) };
}

export function isCategoryEnabled(enabled: Record<string, boolean>, id: string): boolean {
  return enabled[id] !== false;
}
