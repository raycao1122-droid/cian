import { describe, expect, it } from "vitest";
import { aiTerms, builtinTerms, engineeringTerms, programmingTerms } from "./terms.ts";

describe("starter lexicon", () => {
  it("has a few hundred terms across the three categories", () => {
    expect(programmingTerms.length).toBeGreaterThanOrEqual(120);
    expect(engineeringTerms.length).toBeGreaterThanOrEqual(100);
    expect(aiTerms.length).toBeGreaterThanOrEqual(100);
    expect(builtinTerms.length).toBeGreaterThanOrEqual(300);
  });

  it("keeps the latency card in the wording from the design", () => {
    const latency = engineeringTerms.find((term) => term.word === "Latency");
    expect(latency?.gloss).toBe("延迟");
    expect(latency?.explanation).toBe("从发出请求到收到响应所花的时间。");
    expect(latency?.example).toBe("这个接口在高峰时段延迟很高，页面一直在转圈。");
    expect(latency?.categoryName).toBe("工程与工作用语");
  });

  it("does not use the awkward measure word called out in the design", () => {
    for (const term of builtinTerms) {
      const text = `${term.gloss}${term.explanation}${term.example}`;
      expect(text, term.word).not.toContain("这支接口");
      expect(text, term.word).not.toContain("这支");
    }
  });
});
