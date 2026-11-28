import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { builtinTerms } from "../data/terms.ts";
import { parseBackup, serializeBackup } from "../lib/backup.ts";
import { dateKey } from "../lib/dates.ts";
import {
  readCustomTerms,
  readProgress,
  readSettings,
  replaceAll,
  writeProgress,
  writeSettings,
  writeTerm,
} from "../lib/db.ts";
import { planToday, type TodayPlan } from "../lib/queue.ts";
import { emptyCard, fromCard, reviewCard, toCard } from "../lib/scheduler.ts";
import { slug } from "../lib/ids.ts";
import { isCategoryEnabled } from "../lib/categories.ts";
import type { ImportedDraft } from "../lib/csv.ts";
import type { Answer, Settings, StoredCard, Term } from "../types.ts";

type CianContextValue = {
  ready: boolean;
  error: string | null;
  terms: Term[];
  progress: Map<string, StoredCard>;
  settings: Settings;
  plan: TodayPlan;
  setCategoryEnabled: (categoryId: string, enabled: boolean) => Promise<void>;
  beginSession: () => Promise<string[]>;
  rate: (termId: string, answer: Answer) => Promise<void>;
  importDrafts: (drafts: ImportedDraft[]) => Promise<{ added: number; updated: number }>;
  exportBackup: () => Promise<void>;
  restoreBackup: (text: string) => Promise<void>;
  termById: (id: string) => Term | undefined;
};

const CianContext = createContext<CianContextValue | null>(null);

function termIdForDraft(draft: ImportedDraft): string {
  return `user:${draft.categoryId}:${slug(draft.word)}`;
}

export function CianProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [customTerms, setCustomTerms] = useState<Term[]>([]);
  const [progress, setProgress] = useState<Map<string, StoredCard>>(new Map());
  const [settings, setSettings] = useState<Settings>({ enabled: {} });

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const [storedTerms, storedProgress, storedSettings] = await Promise.all([
          readCustomTerms(),
          readProgress(),
          readSettings(),
        ]);
        if (cancelled) return;
        setCustomTerms(storedTerms);
        setProgress(new Map(storedProgress.map((card) => [card.termId, card])));
        setSettings(storedSettings);
        setReady(true);
      } catch {
        if (!cancelled) setError("本地数据打不开，复习进度这次可能存不住。");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const terms = useMemo(() => [...builtinTerms, ...customTerms], [customTerms]);
  const termMap = useMemo(() => new Map(terms.map((term) => [term.id, term])), [terms]);
  const plan = useMemo(
    () =>
      planToday({
        terms,
        progress,
        enabled: (categoryId) => isCategoryEnabled(settings.enabled, categoryId),
        now: new Date(),
      }),
    [terms, progress, settings],
  );

  const putCard = useCallback(async (card: StoredCard) => {
    setProgress((current) => {
      const next = new Map(current);
      next.set(card.termId, card);
      return next;
    });
    await writeProgress(card);
  }, []);

  const setCategoryEnabled = useCallback(async (categoryId: string, enabled: boolean) => {
    const next = { enabled: { ...settings.enabled, [categoryId]: enabled } };
    setSettings(next);
    await writeSettings(next);
  }, [settings.enabled]);

  const beginSession = useCallback(async () => {
    const now = new Date();
    const today = dateKey(now);
    const current = planToday({
      terms,
      progress,
      enabled: (categoryId) => isCategoryEnabled(settings.enabled, categoryId),
      now,
    });
    for (const term of current.fresh) {
      const existing = progress.get(term.id);
      if (existing?.introducedOn === today) continue;
      const card = existing
        ? { ...existing, introducedOn: today }
        : { ...fromCard(term.id, emptyCard(now)), introducedOn: today };
      await putCard(card);
    }
    return [...current.review, ...current.fresh].map((term) => term.id);
  }, [terms, progress, settings.enabled, putCard]);

  const rate = useCallback(
    async (termId: string, answer: Answer) => {
      const now = new Date();
      const existing = progress.get(termId);
      const card = existing ? toCard(existing) : emptyCard(now);
      const next = reviewCard(card, answer, now);
      await putCard(fromCard(termId, next, existing?.introducedOn ?? dateKey(now)));
    },
    [progress, putCard],
  );

  const importDrafts = useCallback(
    async (drafts: ImportedDraft[]) => {
      let added = 0;
      let updated = 0;
      const next = customTerms.slice();
      for (const draft of drafts) {
        const term: Term = {
          id: termIdForDraft(draft),
          word: draft.word,
          gloss: draft.gloss,
          explanation: draft.explanation,
          example: draft.example,
          categoryId: draft.categoryId,
          categoryName: draft.categoryName,
          source: "import",
        };
        const index = next.findIndex((item) => item.id === term.id);
        if (index >= 0) {
          next[index] = term;
          updated += 1;
        } else {
          next.push(term);
          added += 1;
        }
        await writeTerm(term);
      }
      setCustomTerms(next);
      return { added, updated };
    },
    [customTerms],
  );

  const exportBackup = useCallback(async () => {
    const text = serializeBackup({
      settings,
      customTerms,
      progress: [...progress.values()],
    });
    const blob = new Blob([text], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cian-backup-${dateKey(new Date())}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }, [settings, customTerms, progress]);

  const restoreBackup = useCallback(async (text: string) => {
    const backup = parseBackup(text);
    await replaceAll({
      settings: backup.settings,
      customTerms: backup.customTerms,
      progress: backup.progress,
    });
    setSettings(backup.settings);
    setCustomTerms(backup.customTerms);
    setProgress(new Map(backup.progress.map((card) => [card.termId, card])));
  }, []);

  const value: CianContextValue = {
    ready,
    error,
    terms,
    progress,
    settings,
    plan,
    setCategoryEnabled,
    beginSession,
    rate,
    importDrafts,
    exportBackup,
    restoreBackup,
    termById: (id) => termMap.get(id),
  };

  return <CianContext.Provider value={value}>{children}</CianContext.Provider>;
}

export function useCian(): CianContextValue {
  const value = useContext(CianContext);
  if (!value) throw new Error("useCian must be used inside CianProvider");
  return value;
}
