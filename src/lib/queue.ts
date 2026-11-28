import { dateKey } from "./dates.ts";
import { hashString, seededShuffle } from "./ids.ts";
import { isNewState } from "./scheduler.ts";
import type { StoredCard, Term } from "../types.ts";

export const NEW_PER_DAY = 10;

export type TodayPlan = {
  review: Term[];
  fresh: Term[];
};

function isDueReview(card: StoredCard | undefined, now: Date): boolean {
  if (!card || isNewState(card.state)) return false;
  return new Date(card.due).getTime() <= now.getTime();
}

/**
 * Due reviews first, then today's new cards.
 * Disabled categories stay out of the new-card drip. Cards already introduced,
 * and reviews already scheduled, still show up.
 */
export function planToday(input: {
  terms: readonly Term[];
  progress: ReadonlyMap<string, StoredCard>;
  enabled: (categoryId: string) => boolean;
  now: Date;
  limit?: number;
}): TodayPlan {
  const limit = input.limit ?? NEW_PER_DAY;
  const today = dateKey(input.now);

  const review = input.terms
    .filter((term) => isDueReview(input.progress.get(term.id), input.now))
    .slice()
    .sort((a, b) => {
      const aDue = new Date(input.progress.get(a.id)?.due ?? 0).getTime();
      const bDue = new Date(input.progress.get(b.id)?.due ?? 0).getTime();
      return aDue - bDue;
    });

  const introducedToday = input.terms.filter(
    (term) => input.progress.get(term.id)?.introducedOn === today,
  );
  const pool = input.terms.filter((term) => {
    const card = input.progress.get(term.id);
    if (!isNewState(card?.state)) return false;
    if (card?.introducedOn === today) return true;
    return input.enabled(term.categoryId);
  });
  const shuffled = seededShuffle(pool, hashString(today));
  const already = shuffled.filter((term) => input.progress.get(term.id)?.introducedOn === today);
  const waiting = shuffled.filter((term) => input.progress.get(term.id)?.introducedOn !== today);
  const slots = Math.max(0, limit - introducedToday.length);
  return {
    review,
    fresh: [...already, ...waiting.slice(0, slots)],
  };
}
