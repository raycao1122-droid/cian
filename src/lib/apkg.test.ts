import { zipSync } from "fflate";
import initSqlJs from "sql.js";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { parseApkgWithSql } from "./apkg.ts";

const require = createRequire(import.meta.url);

describe("apkg import", () => {
  it("reads a word, gloss, and example out of a simple deck", async () => {
    const wasmPath = require.resolve("sql.js/dist/sql-wasm.wasm");
    const wasmBinary = readFileSync(wasmPath).buffer as ArrayBuffer;
    const SQL = await initSqlJs({ wasmBinary });
    const db = new SQL.Database();
    db.run("CREATE TABLE col (id integer primary key, decks text)");
    db.run("CREATE TABLE notes (id integer primary key, flds text)");
    db.run("CREATE TABLE cards (id integer primary key, nid integer, did integer)");
    db.run("INSERT INTO col (id, decks) VALUES (1, ?)", [
      JSON.stringify({ "1": { name: "工程与工作用语" } }),
    ]);
    db.run("INSERT INTO notes (id, flds) VALUES (1, ?)", [
      "Latency\u001f延迟。从发出请求到收到响应所花的时间。\u001f这个接口在高峰时段延迟很高。",
    ]);
    db.run("INSERT INTO cards (id, nid, did) VALUES (1, 1, 1)");
    const zipped = zipSync({ "collection.anki2": db.export() });
    const drafts = parseApkgWithSql(SQL, zipped.buffer.slice(zipped.byteOffset, zipped.byteOffset + zipped.byteLength));
    expect(drafts[0]).toMatchObject({
      word: "Latency",
      gloss: "延迟",
      categoryId: "engineering",
    });
    db.close();
  });
});
