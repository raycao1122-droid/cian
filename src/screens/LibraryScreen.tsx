import { ChevronRight } from "lucide-react";
import { Link } from "react-router";
import { BUILTIN_CATEGORIES, isCategoryEnabled } from "../lib/categories.ts";
import { Toggle } from "../components/Toggle.tsx";
import { useCian } from "../state/store.tsx";

export function LibraryScreen() {
  const { terms, settings, setCategoryEnabled } = useCian();
  const custom = new Map<string, string>();
  for (const term of terms) {
    if (term.categoryId.startsWith("custom:") && !custom.has(term.categoryId)) {
      custom.set(term.categoryId, term.categoryName);
    }
  }
  const rows = [
    ...BUILTIN_CATEGORIES.map((category) => ({ id: category.id, name: category.name })),
    ...[...custom.entries()]
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name, "zh")),
  ];

  return (
    <div className="page">
      <div className="page-scroll">
        <p className="brand">词岸</p>
        <h1>词库</h1>
        <p className="lede">
          打开的分类会进入每天的新词。
          <br />
          未打开的先不出现。
        </p>
        <div className="group">
          {rows.map((row, index) => {
            const on = isCategoryEnabled(settings.enabled, row.id);
            return (
              <div className={index === 0 ? "row" : "row divided"} key={row.id}>
                <span>{row.name}</span>
                <Toggle
                  checked={on}
                  label={`${row.name}，${on ? "已打开" : "已关闭"}`}
                  onChange={(checked) => void setCategoryEnabled(row.id, checked)}
                />
              </div>
            );
          })}
        </div>
        <Link className="group link-row" to="/library/import">
          <span>导入词库</span>
          <ChevronRight strokeWidth={1.75} />
        </Link>
      </div>
    </div>
  );
}
