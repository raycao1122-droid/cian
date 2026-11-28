import { describe, expect, it } from "vitest";
import { builtinTerms } from "../data/terms.ts";
import { State } from "./scheduler.ts";
import { planToday } from "./queue.ts";
import type { StoredCard } from "../types.ts";

const now = new Date("2026-11-28T10:14:00");

function card(partial: Partial<StoredCard> & Pick<StoredCard, "termId">): StoredCard {
  return {
    due: now.toISOString(),
    stability: 1,
    difficulty: 5,
    elapsed_days: 0,
    scheduled_days: 0,
    learning_steps: 0,
    reps: 0,
    lapses: 0,
    state: State.New,
    ...partial,
  };
}

describe("planToday", () => {
  it("drips at most 10 new cards and stays stable within a day", () => {
    const enabled = () => true;
    const first = planToday({ terms: builtinTerms, progress: new Map(), enabled, now });
    const second = planToday({ terms: builtinTerms, progress: new Map(), enabled, now });
    expect(first.review).toHaveLength(0);
    expect(first.fresh).toHaveLength(10);
    expect(first.fresh.map((term) => term.id)).toEqual(second.fresh.map((term) => term.id));
  });

  it("keeps disabled categories out of the new-card drip", () => {
    const fresh = planToday({
      terms: builtinTerms,
      progress: new Map(),
      enabled: (categoryId) => categoryId !== "ai",
      now,
    }).fresh;
    expect(fresh).toHaveLength(10);
    expect(fresh.every((term) => term.categoryId !== "ai")).toBe(true);
  });

  it("counts cards already introduced today against the cap", () => {
    const introduced = builtinTerms.slice(0, 10).map((term) =>
      card({ termId: term.id, introducedOn: "2026-11-28", state: State.New }),
    );
    const progress = new Map(introduced.map((item) => [item.termId, item]));
    const plan = planToday({
      terms: builtinTerms,
      progress,
      enabled: () => true,
      now,
    });
    expect(plan.fresh.map((term) => term.id).sort()).toEqual(introduced.map((item) => item.termId).sort());
  });

  it("still reviews due cards from a category that is now off", () => {
    const term = builtinTerms.find((item) => item.categoryId === "ai");
    expect(term).toBeTruthy();
    const progress = new Map([
      [
        term!.id,
        card({
          termId: term!.id,
          state: State.Review,
          due: new Date("2026-11-28T09:00:00").toISOString(),
          reps: 3,
          introducedOn: "2026-11-20",
        }),
      ],
    ]);
    const plan = planToday({
      terms: builtinTerms,
      progress,
      enabled: (categoryId) => categoryId !== "ai",
      now,
    });
    expect(plan.review.map((item) => item.id)).toContain(term!.id);
    expect(plan.fresh.every((item) => item.categoryId !== "ai")).toBe(true);
  });
});
