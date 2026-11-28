import { ChevronLeft, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { categoryShort } from "../lib/categories.ts";
import { withPeriod } from "../lib/meaning.ts";
import { speakWord, stopSpeaking } from "../lib/speech.ts";
import { useCian } from "../state/store.tsx";
import type { Answer } from "../types.ts";

export function ReviewScreen() {
  const navigate = useNavigate();
  const { ready, beginSession, rate, termById } = useCian();
  const [queue, setQueue] = useState<string[] | null>(null);
  const [cursor, setCursor] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [againCounts, setAgainCounts] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (!ready || started.current) return;
    started.current = true;
    void beginSession().then((ids) => {
      if (ids.length === 0) navigate("/", { replace: true });
      else setQueue(ids);
    });
  }, [ready, beginSession, navigate]);

  useEffect(() => () => stopSpeaking(), []);

  const termId = queue?.[cursor];
  const term = termId ? termById(termId) : undefined;

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (!term || saving) return;
      if (!flipped && (event.key === " " || event.key === "Enter")) {
        event.preventDefault();
        setFlipped(true);
      } else if (flipped && event.key === "1") void answer("again");
      else if (flipped && event.key === "2") void answer("hard");
      else if (flipped && event.key === "3") void answer("good");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  async function answer(choice: Answer) {
    if (!queue || !termId || saving) return;
    setSaving(true);
    stopSpeaking();
    try {
      await rate(termId, choice);
      const nextQueue = queue.slice();
      if (choice === "again") {
        const seen = againCounts[termId] ?? 0;
        const upcoming = nextQueue.slice(cursor + 1);
        if (seen < 2 && !upcoming.includes(termId)) {
          const at = Math.min(nextQueue.length, cursor + 3);
          nextQueue.splice(at, 0, termId);
          setAgainCounts({ ...againCounts, [termId]: seen + 1 });
        }
      }
      const nextCursor = cursor + 1;
      if (nextCursor >= nextQueue.length) {
        navigate("/", { replace: true });
        return;
      }
      setQueue(nextQueue);
      setCursor(nextCursor);
      setFlipped(false);
    } finally {
      setSaving(false);
    }
  }

  if (!term || !queue) {
    return <div className="page review" />;
  }

  const index = cursor + 1;
  const total = queue.length;
  const short = categoryShort(term.categoryId, term.categoryName);
  const wordSize = term.word.length > 22 ? "long" : term.word.length > 14 ? "medium" : "short";

  return (
    <div className={flipped ? "page review back" : "page review"}>
      {flipped ? (
        <header className="back-head">
          <p className="brand">词岸</p>
          <p className="counter">
            <span className="accent">{index}</span>
            <span> / {total}</span>
          </p>
        </header>
      ) : (
        <header className="front-head">
          <button type="button" className="icon-button" onClick={() => navigate("/")} aria-label="返回">
            <ChevronLeft strokeWidth={1.75} />
          </button>
          <div className="front-center">
            <p className="counter">
              <span className="accent">{index}</span>
              <span> / {total}</span>
            </p>
            <p className="category">{short}</p>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="朗读"
            onClick={(event) => {
              event.stopPropagation();
              speakWord(term.word);
            }}
          >
            <Volume2 strokeWidth={1.75} />
          </button>
        </header>
      )}

      {flipped ? (
        <div className="review-scroll">
          <h1 className={`word back-word ${wordSize}`}>{term.word}</h1>
          <p className="label">释义</p>
          {term.gloss ? <p className="gloss">{withPeriod(term.gloss)}</p> : null}
          {term.explanation ? <p className="explain">{term.explanation}</p> : null}
          {term.example ? (
            <div className="example">
              <p className="label">例句</p>
              <p className="example-text">{term.example}</p>
            </div>
          ) : null}
        </div>
      ) : (
        <button type="button" className="face" onClick={() => setFlipped(true)}>
          <h1 className={`word ${wordSize}`}>{term.word}</h1>
          <span className="reveal">点按查看释义</span>
        </button>
      )}

      {flipped ? (
        <div className="ratings">
          <button type="button" className="rate" disabled={saving} onClick={() => void answer("again")}>
            不记得
          </button>
          <button type="button" className="rate" disabled={saving} onClick={() => void answer("hard")}>
            有点熟
          </button>
          <button type="button" className="rate good" disabled={saving} onClick={() => void answer("good")}>
            记住了
          </button>
        </div>
      ) : null}
    </div>
  );
}
