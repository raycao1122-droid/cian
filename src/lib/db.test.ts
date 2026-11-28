import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { readSettings, replaceAll, resetDatabaseForTests, writeSettings } from "./db.ts";

describe("local database", () => {
  beforeEach(async () => {
    await resetDatabaseForTests();
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.deleteDatabase("cian");
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
      request.onblocked = () => resolve();
    });
  });

  it("keeps category toggles after a fresh read", async () => {
    await writeSettings({ enabled: { programming: false } });
    await resetDatabaseForTests();
    const settings = await readSettings();
    expect(settings.enabled.programming).toBe(false);
  });

  it("replaces progress and custom terms together", async () => {
    await replaceAll({
      settings: { enabled: { ai: false } },
      customTerms: [
        {
          id: "user:custom:demo:retry",
          word: "Retry",
          gloss: "重试",
          explanation: "失败后再做一次。",
          example: "网络抖了一下可以重试。",
          categoryId: "custom:demo",
          categoryName: "演示",
          source: "import",
        },
      ],
      progress: [],
    });
    await resetDatabaseForTests();
    expect((await readSettings()).enabled.ai).toBe(false);
  });
});
