import { useState } from "react";
import { useNavigate } from "react-router";
import { formatChineseDate } from "../lib/dates.ts";
import { NEW_PER_DAY } from "../lib/queue.ts";
import { useCian } from "../state/store.tsx";

export function TodayScreen() {
  const navigate = useNavigate();
  const { ready, error, plan } = useCian();
  const [starting, setStarting] = useState(false);
  const reviewCount = ready ? plan.review.length : 0;
  const newCount = ready ? plan.fresh.length : 0;
  const total = reviewCount + newCount;
  const canStart = ready && total > 0 && !starting;

  return (
    <div className="page">
      <div className="page-scroll">
        <p className="brand">词岸</p>
        <p className="date">{formatChineseDate(new Date())}</p>
        <h1>今日复习</h1>
        <p className="stats">
          <span className="dim">待复习 </span>
          <span className="accent">{reviewCount}</span>
          <span className="dim"> · 新词 </span>
          <span>{newCount}</span>
        </p>
        <p className="hint">新词每天先只进 {NEW_PER_DAY} 个。</p>
        {error ? <p className="status bad">{error}</p> : null}
      </div>
      <div className="page-action">
        <button
          type="button"
          className={total === 0 && ready ? "primary quiet" : "primary"}
          disabled={!canStart}
          onClick={() => {
            setStarting(true);
            navigate("/review");
          }}
        >
          {total === 0 && ready ? "今天先到这里" : "开始复习"}
        </button>
      </div>
    </div>
  );
}
