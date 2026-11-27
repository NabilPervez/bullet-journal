import { useMemo, useState } from "react";
import { ENTRY_TYPES } from "../lib/model";
import { formatDateShort } from "../lib/dates";
import { migratePatch, overdueOpen } from "../lib/migration";

// The ritual a paper journal forces and an app lets slide: everything still
// open from an earlier day gets a decision. Folded by default so it never
// buries today.
export function MigrationReview({ entries, today, updateEntry, dropEntry }) {
  const overdue = useMemo(() => overdueOpen(entries, today), [entries, today]);
  const [open, setOpen] = useState(false);
  const [picking, setPicking] = useState(null);

  if (!overdue.length) return null;

  return (
    <section className="migrate panel stack gap-3" aria-label="Open from earlier days">
      <button
        type="button"
        className="migrate-head"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="migrate-count" aria-hidden="true">{overdue.length}</span>
        <span className="grow stack" style={{ textAlign: "left" }}>
          <strong>From earlier</strong>
          <span className="meta">
            {overdue.length === 1 ? "1 open item is" : `${overdue.length} open items are`} past due. Carry, reschedule or drop.
          </span>
        </span>
        <span className="migrate-chevron" aria-hidden="true">{open ? "▴" : "▾"}</span>
      </button>

      {open && (
        <>
          <ul className="stack gap-2" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {overdue.map((entry) => (
              <li key={entry.id} className="migrate-row" data-type={entry.type}>
                <div className="row gap-2" style={{ alignItems: "baseline" }}>
                  <span className="migrate-glyph" aria-hidden="true">{ENTRY_TYPES[entry.type]?.glyph}</span>
                  <span className="grow migrate-text">{entry.text}</span>
                </div>
                <p className="meta">
                  Due {formatDateShort(entry.dueDate)}
                  {entry.migrations ? ` · moved ${entry.migrations}×` : ""}
                </p>
                {picking === entry.id ? (
                  <div className="row gap-2">
                    <input
                      type="date"
                      className="input grow"
                      min={today}
                      aria-label={`New date for "${entry.text}"`}
                      autoFocus
                      onChange={(e) => {
                        if (!e.target.value) return;
                        updateEntry(entry, migratePatch(entry, e.target.value));
                        setPicking(null);
                      }}
                    />
                    <button type="button" className="btn btn-ghost" onClick={() => setPicking(null)}>Cancel</button>
                  </div>
                ) : (
                  <div className="migrate-actions">
                    <button type="button" className="btn btn-primary" onClick={() => updateEntry(entry, migratePatch(entry, today))}
                      aria-label={`Move "${entry.text}" to today`}>
                      › Today
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={() => setPicking(entry.id)}
                      aria-label={`Pick a new date for "${entry.text}"`}>
                      ‹ Date
                    </button>
                    <button type="button" className="btn btn-ghost" onClick={() => dropEntry(entry)}
                      aria-label={`Drop "${entry.text}"`}>
                      Drop
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
          {overdue.length > 1 && (
            <button type="button" className="btn btn-ghost btn-block"
              onClick={() => overdue.forEach((entry) => updateEntry(entry, migratePatch(entry, today)))}>
              Move all {overdue.length} to today
            </button>
          )}
        </>
      )}
    </section>
  );
}
