import { useEffect, useRef, useState } from "react";
import { toISODate, monthLabelFromKey } from "../lib/dates";
import { findReflection, monthSummary, previousMonthKey, PROMPTS } from "../lib/reflection";

const SAVE_MS = 600;

// The month in numbers, last month's focus, and three questions. Answers
// save as you type; nothing is written until there is something to keep.
export function ReflectionPanel({ entries, monthKey, monthLabel, addEntry, updateEntry }) {
  const today = toISODate(new Date());
  const summary = monthSummary(entries, monthKey, today);
  const existing = findReflection(entries, monthKey);
  const lastFocus = findReflection(entries, previousMonthKey(monthKey))?.answers?.focus?.trim();

  const [draft, setDraft] = useState(() => existing?.answers ?? {});
  const [saved, setSaved] = useState(true);
  const timer = useRef(null);
  // The new reflection is in flight; don't write a second one before it lands.
  const creating = useRef(false);
  const latest = useRef({ existing, draft });
  useEffect(() => {
    latest.current = { existing, draft };
    if (existing) creating.current = false;
  });

  function persist() {
    const { existing: current, draft: answers } = latest.current;
    const hasText = Object.values(answers).some((v) => v?.trim());
    if (current) updateEntry(current, { answers });
    else if (hasText && !creating.current) {
      creating.current = true;
      addEntry(`${monthLabel} reflection`, "reflection", { extra: { month: monthKey, answers } });
    }
    setSaved(true);
  }

  function change(id, value) {
    setDraft((d) => ({ ...d, [id]: value }));
    setSaved(false);
    clearTimeout(timer.current);
    timer.current = setTimeout(persist, SAVE_MS);
  }

  // Leaving the page mid-sentence still keeps it.
  useEffect(() => () => {
    if (timer.current) {
      clearTimeout(timer.current);
      persist();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stats = [
    ["Done", summary.completed],
    ["Dropped", summary.dropped],
    ["Open", summary.open],
    ["Events", summary.events],
  ];

  return (
    <div className="stack gap-4 reflect">
      <div className="reflect-stats" role="list" aria-label={`${monthLabel} in numbers`}>
        {stats.map(([label, n]) => (
          <div key={label} role="listitem" className="reflect-stat">
            <strong>{n}</strong>
            <span className="meta">{label}</span>
          </div>
        ))}
      </div>
      {summary.moved > 0 && (
        <p className="meta">Items were carried forward {summary.moved} time{summary.moved === 1 ? "" : "s"}. Anything moved three times is worth dropping or breaking down.</p>
      )}

      {summary.habits.length > 0 && summary.habits[0].days > 0 && (
        <div className="panel stack gap-2">
          <h3 className="field-label">Habits</h3>
          {summary.habits.map((h) => (
            <div key={h.id} className="stack gap-1">
              <div className="row spread gap-2">
                <span style={{ fontWeight: 600 }}>{h.text}</span>
                <span className="meta">{h.kept}/{h.days} days</span>
              </div>
              <span className="reflect-bar" role="progressbar" aria-label={`${h.text}: ${h.pct}%`}
                aria-valuemin={0} aria-valuemax={100} aria-valuenow={h.pct}>
                <span style={{ transform: `scaleX(${h.pct / 100})` }} />
              </span>
            </div>
          ))}
        </div>
      )}

      {lastFocus && (
        <div className="reflect-focus">
          <p className="eyebrow">You planned to focus on</p>
          <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{lastFocus}</p>
        </div>
      )}

      <div className="panel stack gap-4">
        {PROMPTS.map((p) => (
          <div key={p.id} className="field">
            <label className="field-label" htmlFor={`reflect-${monthKey}-${p.id}`}>
              {p.id === "focus" ? `Focus for ${monthLabelFromKey(nextKey(monthKey))}` : p.label}
            </label>
            <textarea
              id={`reflect-${monthKey}-${p.id}`}
              className="input reflect-input"
              rows={3}
              value={draft[p.id] ?? ""}
              placeholder={p.placeholder}
              onChange={(e) => change(p.id, e.target.value)}
              onBlur={() => { if (!saved) { clearTimeout(timer.current); timer.current = null; persist(); } }}
            />
          </div>
        ))}
        <p className="meta" aria-live="polite">{saved ? (existing ? "Saved" : "Answers save as you type") : "Saving…"}</p>
      </div>
    </div>
  );
}

function nextKey(monthKey) {
  const [y, m] = monthKey.split("-").map(Number);
  const d = new Date(y, m, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
