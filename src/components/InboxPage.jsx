import { useMemo, useState } from "react";
import { inboxEntries, sortPatch, suggestWhen, TIME_OPTIONS, WHEN_OPTIONS } from "../lib/inbox";
import { ENTRY_TYPES } from "../lib/model";
import { toISODate } from "../lib/dates";

// Brain dumps land here. Sort them one card at a time (When → Time → List →
// File it), or select several and file them in one go.
export function InboxPage({ entries, updateEntry, addEntry, deleteEntry, onFinished }) {
  const items = useMemo(() => inboxEntries(entries), [entries]);
  const lists = useMemo(() => entries.filter((e) => e.type === "collection").sort((a, b) => a.text.localeCompare(b.text)), [entries]);
  const [mode, setMode] = useState("sort");

  return (
    <section aria-label="Inbox" className="stack gap-4" style={{ maxWidth: 640 }}>
      <div className="seg" role="tablist" aria-label="Inbox view">
        {[["sort", "Sort one by one"], ["all", `All · ${items.length}`]].map(([id, label]) => (
          <button key={id} role="tab" className="seg-item" aria-selected={mode === id} onClick={() => setMode(id)}>{label}</button>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="panel stack gap-2" style={{ textAlign: "center", padding: "var(--s6) var(--s4)" }}>
          <p className="title" style={{ fontFamily: "var(--font-display)" }}>Inbox zero.</p>
          <p className="meta">Everything has a day or a home. New brain dumps land here.</p>
          {onFinished && <button className="btn btn-secondary" style={{ alignSelf: "center" }} onClick={onFinished}>Back to Today</button>}
        </div>
      ) : mode === "sort" ? (
        <SortDeck key={items[0].id} entry={items[0]} remaining={items.length} lists={lists} updateEntry={updateEntry} addEntry={addEntry} deleteEntry={deleteEntry} />
      ) : (
        <BulkList items={items} lists={lists} updateEntry={updateEntry} />
      )}
    </section>
  );
}

function useListPicker(addEntry) {
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState("");
  function create(onCreated) {
    const text = name.trim();
    if (!text) return;
    const list = addEntry(text, "collection");
    onCreated(list.id);
    setName("");
    setNaming(false);
  }
  return { naming, setNaming, name, setName, create };
}

function Choices({ label, options, value, onPick }) {
  return (
    <div className="stack gap-2">
      <p className="eyebrow">{label}</p>
      <div className="pill-row">
        {options.map((o) => (
          <button key={String(o.id)} className="pill" aria-pressed={value === o.id} onClick={() => onPick(o.id)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function SortDeck({ entry, remaining, lists, updateEntry, addEntry, deleteEntry }) {
  const [when, setWhen] = useState(() => suggestWhen(entry));
  const [pickedDate, setPickedDate] = useState("");
  const [timeOfDay, setTimeOfDay] = useState(null);
  const [listId, setListId] = useState(null);
  const picker = useListPicker(addEntry);
  const meta = ENTRY_TYPES[entry.type];
  const created = new Date(entry.createdAt).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });

  const whenOptions = [...WHEN_OPTIONS, { id: "pick", label: pickedDate ? pickedDate : "Pick date" }];
  const listOptions = [{ id: null, label: "None" }, ...lists.map((l) => ({ id: l.id, label: l.text }))];
  const dated = when !== "someday";
  const listName = lists.find((l) => l.id === listId)?.text;
  const summary = [
    when === "pick" ? pickedDate || "Pick a date" : WHEN_OPTIONS.find((w) => w.id === when)?.label,
    dated && timeOfDay ? TIME_OPTIONS.find((t) => t.id === timeOfDay)?.label : null,
    listName,
  ].filter(Boolean).join(" · ");
  const canFile = when !== "pick" || Boolean(pickedDate);

  function file() {
    if (!canFile) return;
    updateEntry(entry, sortPatch({
      when,
      pickedDate: when === "pick" ? pickedDate : null,
      timeOfDay,
      listId,
      now: Date.now(),
      todayISO: toISODate(new Date()),
    }));
  }

  return (
    <div className="stack gap-4">
      <p className="meta" aria-live="polite">{remaining} left to sort</p>
      <div className="sort-card">
        <p className="eyebrow">{meta?.label ?? "Entry"} · logged {created}</p>
        <p className="sort-text">{entry.text}</p>
      </div>

      <Choices label="When" options={whenOptions} value={when} onPick={setWhen} />
      {when === "pick" && (
        <label className="stack gap-1">
          <span className="meta">Date</span>
          <input className="input" type="date" value={pickedDate} min={toISODate(new Date())} onChange={(e) => setPickedDate(e.target.value)} />
        </label>
      )}
      {dated && <Choices label="Time" options={TIME_OPTIONS} value={timeOfDay} onPick={setTimeOfDay} />}

      <div className="stack gap-2">
        <Choices label="List" options={[...listOptions, { id: "__new", label: "+ New list" }]} value={picker.naming ? "__new" : listId}
          onPick={(id) => (id === "__new" ? picker.setNaming(true) : (picker.setNaming(false), setListId(id)))} />
        {picker.naming && (
          <form className="row gap-2" onSubmit={(e) => { e.preventDefault(); picker.create(setListId); }}>
            <label className="sr-only" htmlFor="new-list-name">New list name</label>
            <input id="new-list-name" className="input grow" autoFocus placeholder="Home, Work, Health…" value={picker.name} onChange={(e) => picker.setName(e.target.value)} />
            <button className="btn btn-secondary" type="submit">Add</button>
          </form>
        )}
      </div>

      <button className="btn btn-primary" style={{ minHeight: 54, fontSize: 16 }} onClick={file} disabled={!canFile}>
        File it · {summary}
      </button>
      <div className="row gap-2" style={{ justifyContent: "center" }}>
        <button className="btn btn-ghost" onClick={() => updateEntry(entry, { createdAt: Date.now() })}>Skip for now</button>
        <button className="btn btn-ghost" onClick={() => deleteEntry(entry)}>Delete</button>
      </div>
    </div>
  );
}

function BulkList({ items, lists, updateEntry }) {
  const [selected, setSelected] = useState(() => new Set());
  const [listId, setListId] = useState(null);
  const toggle = (id) => setSelected((s) => {
    const next = new Set(s);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const allOn = selected.size === items.length;

  function apply(when) {
    const now = Date.now();
    const todayISO = toISODate(new Date());
    for (const e of items) if (selected.has(e.id)) updateEntry(e, sortPatch({ when, listId, now, todayISO }));
    setSelected(new Set());
  }

  return (
    <div className="stack gap-3">
      <button className="btn btn-ghost" style={{ alignSelf: "flex-start" }} onClick={() => setSelected(allOn ? new Set() : new Set(items.map((e) => e.id)))}>
        {allOn ? "Clear selection" : "Select all"}
      </button>
      <ul className="stack gap-2" style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {items.map((e) => (
          <li key={e.id} className="panel row gap-3" style={{ padding: "var(--s2) var(--s3)" }}>
            <button className="select-box" role="checkbox" aria-checked={selected.has(e.id)} aria-label={`Select “${e.text}”`} onClick={() => toggle(e.id)} />
            <span className="grow" style={{ fontWeight: 500, overflowWrap: "anywhere" }}>{e.text}</span>
          </li>
        ))}
      </ul>
      {selected.size > 0 && (
        <div className="bulk-bar" role="region" aria-label="File selected">
          <p className="meta">{selected.size} selected{listId ? ` → ${lists.find((l) => l.id === listId)?.text}` : ""}</p>
          {lists.length > 0 && (
            <div className="pill-row">
              {[{ id: null, text: "No list" }, ...lists].map((l) => (
                <button key={String(l.id)} className="pill" aria-pressed={listId === l.id} onClick={() => setListId(l.id)}>{l.text}</button>
              ))}
            </div>
          )}
          <div className="pill-row">
            {WHEN_OPTIONS.map((w) => (
              <button key={w.id} className="pill" onClick={() => apply(w.id)}>{w.label}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
