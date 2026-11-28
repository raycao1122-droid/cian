import {
  Rating,
  State,
  createEmptyCard,
  fsrs,
  type Card,
  type Grade,
} from "ts-fsrs";
import type { Answer, StoredCard } from "../types.ts";

const scheduler = fsrs();

export function emptyCard(now: Date): Card {
  return createEmptyCard(now);
}

export function toGrade(answer: Answer): Grade {
  if (answer === "again") return Rating.Again;
  if (answer === "hard") return Rating.Hard;
  return Rating.Good;
}

export function toCard(stored: StoredCard): Card {
  return {
    due: new Date(stored.due),
    stability: stored.stability,
    difficulty: stored.difficulty,
    elapsed_days: stored.elapsed_days,
    scheduled_days: stored.scheduled_days,
    learning_steps: stored.learning_steps,
    reps: stored.reps,
    lapses: stored.lapses,
    state: stored.state as State,
    last_review: stored.last_review ? new Date(stored.last_review) : undefined,
  };
}

export function fromCard(termId: string, card: Card, introducedOn?: string): StoredCard {
  return {
    termId,
    due: new Date(card.due).toISOString(),
    stability: card.stability,
    difficulty: card.difficulty,
    elapsed_days: card.elapsed_days,
    scheduled_days: card.scheduled_days,
    learning_steps: card.learning_steps,
    reps: card.reps,
    lapses: card.lapses,
    state: card.state,
    last_review: card.last_review ? new Date(card.last_review).toISOString() : undefined,
    introducedOn,
  };
}

export function reviewCard(card: Card, answer: Answer, now: Date): Card {
  return scheduler.next(card, now, toGrade(answer)).card;
}

export function isNewState(state: number | undefined): boolean {
  return state === undefined || state === State.New;
}

export { State };
