export type TermSource = "original" | "google-ml-glossary" | "import";

export type Term = {
  id: string;
  word: string;
  gloss: string;
  explanation: string;
  example: string;
  categoryId: string;
  categoryName: string;
  source: TermSource;
};

export type TermSeed = {
  word: string;
  gloss: string;
  explanation: string;
  example: string;
  source: TermSource;
};

/** FSRS card persisted locally. Dates are ISO strings. */
export type StoredCard = {
  termId: string;
  due: string;
  stability: number;
  difficulty: number;
  elapsed_days: number;
  scheduled_days: number;
  learning_steps: number;
  reps: number;
  lapses: number;
  state: number;
  last_review?: string;
  /** Local calendar day (YYYY-MM-DD) this card entered the new-card queue. */
  introducedOn?: string;
};

export type Answer = "again" | "hard" | "good";

export type Settings = {
  enabled: Record<string, boolean>;
};

export type BackupFile = {
  app: "cian";
  version: 1;
  exportedAt: string;
  settings: Settings;
  customTerms: Term[];
  progress: StoredCard[];
};
