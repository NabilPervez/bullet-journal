import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { ALL_TYPES, entryRelevantDate, isPageType } from "../lib/model";
import { formatDateShort, monthLabelFromKey } from "../lib/dates";
import { groupByMonth, searchEntries } from "../lib/search";

// Full height on a phone so the keyboard never covers the results; the input
// sits at the top, under the thumb's reach only while typing.
export function SearchSheet({ entries, onClose, onJumpToMonth, onOpenLists }) {
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);
  const inputRef = useRef(null);
  const results = useMemo(() => searchEntries(entries, deferred), [entries, deferred]);
  const groups = useMemo(() => groupByMonth(results), [results]);

  useEffect(() => {
    inputRef.current?.focus();
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="scrim" role="dialog" aria-modal="true" aria-label="Search the journal"
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet search-sheet">
        <div className="row gap-2">
          <label htmlFor="journal-search" className="sr-only">Search</label>
          <input
            ref={inputRef}
            id="journal-search"
            className="input input-lg grow"
            type="search"
            enterKeyHint="search"
            placeholder="Search every entry…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
          />
          <button className="btn btn-ghost" onClick={onClose}>Close</button>
        </div>

        <div className="search-results" aria-live="polite">
          {!query.trim() ? (
            <p className="meta search-hint">Words in an entry, a sub-task, a store or a place.</p>
          ) : results.length === 0 ? (
            <p className="meta search-hint">Nothing matches “{query.trim()}”.</p>
          ) : (
            <>
              <p className="meta">{results.length === 100 ? "First 100 matches" : `${results.length} match${results.length === 1 ? "" : "es"}`}</p>
              {groups.map((group) => (
                <section key={group.key} className="stack gap-2">
                  <h3 className="eyebrow">{monthLabelFromKey(group.key)}</h3>
                  <ul className="stack gap-2" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                    {group.items.map((entry) => (
                      <li key={entry.id}>
                        <button className="search-hit" data-type={entry.type}
                          onClick={() => { if (entry.type === "reflection") onJumpToMonth(entry.month); else if (isPageType(entry.type)) onOpenLists(); else onJumpToMonth(group.key); onClose(); }}>
                          <span className="sticker sticker-sm sticker-static" data-type={entry.type} aria-hidden="true">
                            {ALL_TYPES[entry.type]?.glyph}
                          </span>
                          <span className="grow stack" style={{ minWidth: 0, textAlign: "left" }}>
                            <span className="entry-text" data-done={entry.done ? "true" : "false"}>{entry.text}</span>
                            <span className="meta">
                              {isPageType(entry.type) ? ALL_TYPES[entry.type].label : formatDateShort(entryRelevantDate(entry))}
                              {entry.done ? (entry.dropped ? " · Dropped" : " · Done") : ""}
                            </span>
                          </span>
                          <span aria-hidden="true" className="meta">›</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
