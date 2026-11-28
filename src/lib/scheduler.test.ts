import { describe, expect, it } from "vitest";
import { State } from "ts-fsrs";
import { emptyCard, reviewCard } from "./scheduler.ts";

describe("FSRS ratings", () => {
  const now = new Date("2026-11-28T10:14:00Z");

  it("schedules Again sooner than Good on a new card", () => {
    const card = emptyCard(now);
    const again = reviewCard(card, "again", now);
    const good = reviewCard(card, "good", now);
    expect(again.state).not.toBe(State.New);
    expect(good.state).not.toBe(State.New);
    expect(again.due.getTime()).toBeLessThan(good.due.getTime());
  });

  it("gives a remembered review card a longer gap than a hesitant one", () => {
    let card = emptyCard(now);
    card = reviewCard(card, "good", now);
    card = reviewCard(card, "good", card.due);
    expect(card.state).toBe(State.Review);
    const due = card.due;
    const hard = reviewCard(card, "hard", due);
    const good = reviewCard(card, "good", due);
    const again = reviewCard(card, "again", due);
    expect(again.due.getTime()).toBeLessThan(hard.due.getTime());
    expect(hard.due.getTime()).toBeLessThan(good.due.getTime());
    expect(good.scheduled_days).toBeGreaterThan(hard.scheduled_days);
  });
});
