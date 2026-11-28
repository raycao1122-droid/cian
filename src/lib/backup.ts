import type { BackupFile, Settings, StoredCard, Term } from "../types.ts";

export function serializeBackup(input: {
  settings: Settings;
  customTerms: Term[];
  progress: StoredCard[];
  now?: Date;
}): string {
  const file: BackupFile = {
    app: "cian",
    version: 1,
    exportedAt: (input.now ?? new Date()).toISOString(),
    settings: input.settings,
    customTerms: input.customTerms,
    progress: input.progress,
  };
  return JSON.stringify(file, null, 2);
}

export function parseBackup(text: string): BackupFile {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("这个文件不是词岸的备份。");
  }
  if (!data || typeof data !== "object") throw new Error("这个文件不是词岸的备份。");
  const record = data as Partial<BackupFile>;
  if (record.app !== "cian" || record.version !== 1) {
    throw new Error("这个文件不是词岸的备份。");
  }
  if (!Array.isArray(record.customTerms) || !Array.isArray(record.progress)) {
    throw new Error("备份里缺了词条或进度。");
  }
  return {
    app: "cian",
    version: 1,
    exportedAt: typeof record.exportedAt === "string" ? record.exportedAt : new Date().toISOString(),
    settings: {
      enabled:
        record.settings && typeof record.settings === "object" && record.settings.enabled
          ? record.settings.enabled
          : {},
    },
    customTerms: record.customTerms.filter(isTerm),
    progress: record.progress.filter(isCard),
  };
}

function isTerm(value: unknown): value is Term {
  if (!value || typeof value !== "object") return false;
  const term = value as Term;
  return typeof term.id === "string" && typeof term.word === "string" && typeof term.categoryId === "string";
}

function isCard(value: unknown): value is StoredCard {
  if (!value || typeof value !== "object") return false;
  const card = value as StoredCard;
  return typeof card.termId === "string" && typeof card.due === "string" && typeof card.state === "number";
}
