import { useEffect, useMemo, useRef, useState } from "react";
import { EntryComposer } from "./EntryComposer";
import { parseCapture } from "../lib/parse";
import { hhmmToStartMinute, minutesToLabel, toISODate } from "../lib/dates";

// Capture, within reach. The inline composer lives at the top of a scrolling
// page — the hardest part of the screen to reach one-handed, and further away
// with every entry logged.
export function CaptureButton({ onOpen }) {
  return (
    <button className="fab" onClick={onOpen} aria-label="Log an entry">+</button>
  );
}

function dayLabel(iso, today) {
  if (iso === today) return "Today";
  const d = new Date(`${iso}T12:00`);
  return d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
}

// One field. Type it the way you'd say it — "dentist fri 3pm #health" — and
// the day, time and list are picked out as chips you can tap away. With
// nothing to pick out it goes to the Inbox to sort later.
function QuickCapture({ entries, addEntry, onClose, onMore }) {
  const [text, setText] = useState("");
  const [ignored, setIgnored] = useState({});
  const inputRef = useRef(null);
  const today = toISODate(new Date());
  const parsed = useMemo(() => parseCapture(text, today), [text, today]);
  useEffect(() => inputRef.current?.focus(), []);

  const p = {
    date: ignored.date ? null : parsed.date,
    time: ignored.date || ignored.time ? null : parsed.time,
    timeOfDay: ignored.timeOfDay ? null : parsed.timeOfDay,
    list: ignored.list ? null : parsed.list,
    priority: ignored.priority ? false : parsed.priority,
  };
  // Dropping a chip puts its words back into the title.
  const title = Object.values(ignored).some(Boolean) ? text.trim() : parsed.text || text.trim();

  const chips = [
    p.date && { key: "date", label: dayLabel(p.date, today) },
    p.time && { key: "time", label: minutesToLabel(hhmmToStartMinute(p.time)) },
    p.timeOfDay && { key: "timeOfDay", label: p.timeOfDay },
    p.list && { key: "list", label: `#${p.list}` },
    p.priority && { key: "priority", label: "★ Priority" },
  ].filter(Boolean);

  function save(event, keepOpen) {
    event?.preventDefault();
    if (!title) return;
    let listId = null;
    if (p.list) {
      const found = entries.find((e) => e.type === "collection" && e.text.toLowerCase() === p.list.toLowerCase());
      listId = found ? found.id : addEntry(p.list.replace(/^\w/, (c) => c.toUpperCase()), "collection").id;
    }
    const signifier = p.priority ? "priority" : null;
    if (p.time) addEntry(title, "event", { eventDate: p.date, eventTime: p.time, listId, signifier });
    else addEntry(title, "task", { dueDate: p.date, timeOfDay: p.date ? p.timeOfDay : null, listId, signifier });
    setText("");
    setIgnored({});
    if (keepOpen) inputRef.current?.focus();
    else onClose();
  }

  const where = p.time ? "Schedule" : p.date ? dayLabel(p.date, today) : p.list ? `#${p.list}` : "Inbox";

  return (
    <form className="stack gap-3" onSubmit={(e) => save(e, true)}>
      <label className="sr-only" htmlFor="quick-capture">What's on your mind?</label>
      <input
        id="quick-capture"
        ref={inputRef}
        className="input"
        style={{ fontSize: 18, minHeight: 52 }}
        placeholder="dentist fri 3pm #health"
        value={text}
        onChange={(e) => { setText(e.target.value); setIgnored({}); }}
        enterKeyHint="send"
        autoComplete="off"
      />
      {chips.length > 0 && (
        <div className="parse-chips" aria-label="Picked out">
          {chips.map((c) => (
            <button key={c.key} type="button" className="parse-chip" onClick={() => setIgnored((s) => ({ ...s, [c.key]: true }))} aria-label={`Remove ${c.label}`}>
              {c.label} <span aria-hidden="true">✕</span>
            </button>
          ))}
        </div>
      )}
      <p className="meta">Enter adds and keeps typing. Goes to: <strong>{where}</strong></p>
      <div className="row gap-2">
        <button type="button" className="btn btn-ghost" onClick={() => onMore()}>More options</button>
        <span className="grow" />
        <button type="button" className="btn btn-primary" disabled={!title} onClick={(e) => save(e, false)}>Add</button>
      </div>
    </form>
  );
}

export function CaptureSheet({ entries = [], addEntry, onClose }) {
  const [full, setFull] = useState(false);
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="scrim"
      role="dialog"
      aria-modal="true"
      aria-label="Log an entry"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet">
        <div className="sheet-grip" aria-hidden="true" />
        <div className="row spread gap-2" style={{ marginBottom: "var(--s3)" }}>
          <p className="eyebrow">{full ? "Rapid log" : "Brain dump"}</p>
          <button className="icon-btn icon-btn-sm" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {full ? (
          <EntryComposer addEntry={addEntry} onDone={onClose} autoFocus idPrefix="capture-entry" compact />
        ) : (
          <QuickCapture entries={entries} addEntry={addEntry} onClose={onClose} onMore={() => setFull(true)} />
        )}
      </div>
    </div>
  );
}
