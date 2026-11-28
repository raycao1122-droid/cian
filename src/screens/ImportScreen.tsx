import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import { useNavigate } from "react-router";
import { parseCsv } from "../lib/csv.ts";
import { useCian } from "../state/store.tsx";

export function ImportScreen() {
  const navigate = useNavigate();
  const { importDrafts, exportBackup, restoreBackup } = useCian();
  const csvRef = useRef<HTMLInputElement>(null);
  const apkgRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [bad, setBad] = useState(false);
  const [busy, setBusy] = useState(false);

  function report(text: string, failed = false) {
    setMessage(text);
    setBad(failed);
  }

  async function onCsv(file: File) {
    setBusy(true);
    try {
      const text = await file.text();
      const trimmed = text.trim();
      if (file.name.toLowerCase().endsWith(".json") || trimmed.startsWith("{")) {
        await restoreBackup(text);
        report("已从备份恢复。");
        return;
      }
      const { drafts, skipped } = parseCsv(text);
      if (drafts.length === 0) {
        report("没有读出词条。请确认四列是：单词、释义、例句、分类。", true);
        return;
      }
      const { added, updated } = await importDrafts(drafts);
      const skipNote = skipped > 0 ? `，跳过 ${skipped} 行` : "";
      report(`导入了 ${added} 条${updated > 0 ? `，更新 ${updated} 条` : ""}${skipNote}。`);
    } catch (error) {
      report(error instanceof Error ? error.message : "导入没有完成。", true);
    } finally {
      setBusy(false);
    }
  }

  async function onApkg(file: File) {
    setBusy(true);
    try {
      const { parseApkg } = await import("../lib/apkg.ts");
      const drafts = await parseApkg(await file.arrayBuffer());
      const { added, updated } = await importDrafts(drafts);
      report(`从 Anki 导入了 ${added} 条${updated > 0 ? `，更新 ${updated} 条` : ""}。`);
    } catch (error) {
      report(error instanceof Error ? error.message : "这个 .apkg 没有导入成功。", true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page">
      <div className="page-scroll">
        <button type="button" className="icon-button back" onClick={() => navigate("/library")} aria-label="返回">
          <ChevronLeft strokeWidth={1.75} />
        </button>
        <h1>导入</h1>
        <p className="lede">
          表格四列：单词、释义、例句、分类。选好文件就会开始导入，没有多步向导。
        </p>
        <button
          type="button"
          className="primary import-button"
          disabled={busy}
          onClick={() => csvRef.current?.click()}
        >
          从 CSV 导入
        </button>
        <input
          ref={csvRef}
          className="file"
          type="file"
          accept=".csv,text/csv,.json,application/json"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void onCsv(file);
          }}
        />
        {message ? <p className={bad ? "status bad" : "status"}>{message}</p> : null}
        <button
          type="button"
          className="group link-row action"
          disabled={busy}
          onClick={() => apkgRef.current?.click()}
        >
          <span>也可以试试 Anki 的 .apkg 文件</span>
          <ChevronRight strokeWidth={1.75} />
        </button>
        <input
          ref={apkgRef}
          className="file"
          type="file"
          accept=".apkg,application/octet-stream"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void onApkg(file);
          }}
        />
        <button
          type="button"
          className="group link-row action"
          disabled={busy}
          onClick={() => {
            void exportBackup()
              .then(() => report("已导出备份。进度在这个文件里，换设备时再用上面的按钮选回来。"))
              .catch(() => report("导出没有完成。", true));
          }}
        >
          <span>导出进度备份，本地文件，不用账号</span>
          <ChevronRight strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}
