import { describe, expect, it } from "vitest";
import { parseBackup, serializeBackup } from "./backup.ts";
import { parseCsv } from "./csv.ts";
import { splitMeaning } from "./meaning.ts";

describe("csv import", () => {
  it("splits a gloss from the longer explanation", () => {
    expect(splitMeaning("延迟。从发出请求到收到响应所花的时间。")).toEqual({
      gloss: "延迟",
      explanation: "从发出请求到收到响应所花的时间。",
    });
  });

  it("reads the four columns, skips empty rows, and maps known categories", () => {
    const text = [
      "单词,释义,例句,分类",
      "Latency,延迟。从发出请求到收到响应所花的时间。,\"这个接口在高峰时段延迟很高，页面一直在转圈。\",工程",
      ",,,,",
      "Retry,重试。失败后再做一次。,网络抖了一下可以重试。,编程基础",
    ].join("\n");
    const { drafts, skipped } = parseCsv(text);
    expect(skipped).toBe(0);
    expect(drafts).toHaveLength(2);
    expect(drafts[0]).toMatchObject({
      word: "Latency",
      gloss: "延迟",
      categoryId: "engineering",
      categoryName: "工程与工作用语",
    });
    expect(drafts[1]?.categoryId).toBe("programming");
  });

  it("round-trips a local backup", () => {
    const raw = serializeBackup({
      settings: { enabled: { ai: false } },
      customTerms: [],
      progress: [],
      now: new Date("2026-11-28T00:00:00Z"),
    });
    expect(parseBackup(raw).settings.enabled.ai).toBe(false);
    expect(() => parseBackup('{"app":"other"}')).toThrow(/备份/);
  });
});
