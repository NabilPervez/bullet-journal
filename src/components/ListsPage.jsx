import { useMemo, useState } from "react";
import { Checklist } from "./Checklist";
import { formatDateShort, toISODate } from "../lib/dates";
import { bestStreak, currentStreak, lastDays, rate, toggleCheckin } from "../lib/habits";

// Collections and habits: the pages of a paper journal that aren't tied to a
// day. Phones see one segment at a time; wide screens see both side by side.
export function ListsPage({ entries, addEntry, updateEntry, deleteEntry, initialTab = "collections" }) {
  const [tab, setTab] = useState(initialTab);
  const collections = useMemo(() => entries.filter((e) => e.type === "collection").sort((a, b) => b.createdAt - a.createdAt), [entries]);
  const habits = useMemo(() => entries.filter((e) => e.type === "habit").sort((a, b) => a.createdAt - b.createdAt), [entries]);

  return (
    <section aria-label="Lists" className="stack gap-4 lists-page">
      <div className="seg" role="tablist" aria-label="Lists">
        {[["collections", `Collections${collections.length ? ` · ${collections.length}` : ""}`], ["habits", `Habits${habits.length ? ` · ${habits.length}` : ""}`]].map(([id, label]) => (
          <button key={id} role="tab" className="seg-item" aria-selected={tab === id} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      <div className="lists-columns">
        <div className="stack gap-3" data-active={tab === "collections" || undefined}>
          <Collections items={collections} entries={entries} addEntry={addEntry} updateEntry={updateEntry} deleteEntry={deleteEntry} />
        </div>
        <div className="stack gap-3" data-active={tab === "habits" || undefined}>
          <Habits items={habits} addEntry={addEntry} updateEntry={updateEntry} deleteEntry={deleteEntry} />
        </div>
      </div>
    </section>
  );
}

function NewItem({ label, placeholder, onAdd, idPrefix }) {
  const [text, setText] = useState("");
  function submit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    onAdd(text.trim());
    setText("");
  }
  return (
    <form className="row gap-2" onSubmit={submit}>
      <label className="sr-only" htmlFor={idPrefix}>{label}</label>
      <input id={idPrefix} className="input grow" value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} autoComplete="off" />
      <button type="submit" className="btn btn-primary" disabled={!text.trim()}>Add</button>
    </form>
  );
}

function Collections({ items, entries, addEntry, updateEntry, deleteEntry }) {
  const [openId, setOpenId] = useState(null);
  return (
    <>
      <NewItem label="New collection" placeholder="New collection — Books to read" idPrefix="new-collection"
        onAdd={(text) => { const e = addEntry(text, "collection"); setOpenId(e.id); }} />
      {items.length === 0 && (
        <div className="empty">
          <p style={{ margin: 0, fontWeight: 600 }}>No collections yet</p>
          <p className="meta" style={{ marginTop: "var(--s2)" }}>A list that isn't tied to a day: books, gift ideas, packing, places to eat.</p>
        </div>
      )}
      {items.map((c) => {
        const done = c.subtasks.filter((s) => s.done).length;
        const filed = entries.filter((e) => e.listId === c.id && !e.done);
        const open = openId === c.id;
        return (
          <article key={c.id} className="panel list-card">
            <button type="button" className="list-head" aria-expanded={open} onClick={() => setOpenId(open ? null : c.id)}>
              <span className="sticker sticker-sm sticker-static" data-type="collection" aria-hidden="true">≡</span>
              <span className="grow list-title">{c.text}</span>
              <span className="meta">{c.subtasks.length ? `${done}/${c.subtasks.length}` : filed.length ? "" : "Empty"}{filed.length ? ` · ${filed.length} filed` : ""}</span>
              <span aria-hidden="true" className="meta">{open ? "▴" : "▾"}</span>
            </button>
            {open && (
              <div className="stack gap-3" style={{ marginTop: "var(--s3)" }}>
                <Checklist items={c.subtasks} onChange={(list) => updateEntry(c, { subtasks: list })}
                  label="Items" addLabel="Add an item" placeholder="Add an item, press Enter" idPrefix={`col-${c.id}`} />
                {filed.length > 0 && (
                  <div className="stack gap-2">
                    <p className="eyebrow">Filed here</p>
                    <ul className="stack gap-1" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                      {filed.map((e) => (
                        <li key={e.id} className="row gap-2">
                          <span className="sticker sticker-sm sticker-static" data-type={e.type} aria-hidden="true">•</span>
                          <span className="grow">{e.text}</span>
                          <span className="meta">{e.dueDate || e.eventDate ? formatDateShort(e.dueDate || e.eventDate) : "Someday"}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="row gap-2">
                  <button type="button" className="btn btn-ghost grow" onClick={() => setOpenId(`rename:${c.id}`)}>Rename</button>
                  <button type="button" className="btn btn-ghost grow" onClick={() => deleteEntry(c)}>Delete</button>
                </div>
              </div>
            )}
            {openId === `rename:${c.id}` && (
              <div style={{ marginTop: "var(--s3)" }}>
                <NewItem label="Rename collection" placeholder={c.text} idPrefix={`rename-${c.id}`}
                  onAdd={(text) => { updateEntry(c, { text }); setOpenId(c.id); }} />
              </div>
            )}
          </article>
        );
      })}
    </>
  );
}

function Habits({ items, addEntry, updateEntry, deleteEntry }) {
  const today = toISODate(new Date());
  const week = lastDays(today, 7);
  const [detailId, setDetailId] = useState(null);
  return (
    <>
      <NewItem label="New habit" placeholder="New habit — Read 20 pages" idPrefix="new-habit" onAdd={(text) => addEntry(text, "habit")} />
      {items.length === 0 && (
        <div className="empty">
          <p style={{ margin: 0, fontWeight: 600 }}>No habits yet</p>
          <p className="meta" style={{ marginTop: "var(--s2)" }}>Something you want to do most days. Tick each day you do it.</p>
        </div>
      )}
      {items.map((h) => {
        const set = new Set(h.checkins);
        const streak = currentStreak(h.checkins, today);
        const open = detailId === h.id;
        return (
          <article key={h.id} className="panel habit-card">
            <div className="row gap-2" style={{ alignItems: "baseline" }}>
              <span className="grow list-title">{h.text}</span>
              <span className="habit-streak" aria-label={`${streak} day streak`}>{streak > 0 ? `🔥 ${streak}` : "—"}</span>
            </div>
            <ol className="habit-week" aria-label={`Last 7 days of ${h.text}`}>
              {week.map((d) => {
                const kept = set.has(d);
                const isToday = d === today;
                const dow = new Date(`${d}T12:00`).toLocaleDateString([], { weekday: "narrow" });
                return (
                  <li key={d}>
                    <button type="button" className="habit-day" aria-pressed={kept} data-today={isToday || undefined}
                      aria-label={`${isToday ? "Today" : formatDateShort(d)}: ${kept ? "kept" : "not kept"}`}
                      onClick={() => updateEntry(h, { checkins: toggleCheckin(h.checkins, d) })}>
                      <span className="habit-dow" aria-hidden="true">{dow}</span>
                      <span className="habit-dot" aria-hidden="true">{kept ? "✓" : ""}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <button type="button" className="link-btn habit-more" aria-expanded={open} onClick={() => setDetailId(open ? null : h.id)}>
              {open ? "Less" : "Stats and month"}
            </button>
            {open && <HabitDetail habit={h} today={today} onDelete={() => deleteEntry(h)} onToggle={(d) => updateEntry(h, { checkins: toggleCheckin(h.checkins, d) })} />}
          </article>
        );
      })}
    </>
  );
}

function HabitDetail({ habit, today, onToggle, onDelete }) {
  const days = lastDays(today, 35);
  const set = new Set(habit.checkins);
  // Pad the front so columns line up with weekdays.
  const pad = new Date(`${days[0]}T12:00`).getDay();
  return (
    <div className="stack gap-3" style={{ marginTop: "var(--s3)" }}>
      <div className="habit-stats">
        <div><strong>{rate(habit.checkins, today, 30)}%</strong><span className="meta">last 30 days</span></div>
        <div><strong>{bestStreak(habit.checkins)}</strong><span className="meta">best streak</span></div>
        <div><strong>{habit.checkins.length}</strong><span className="meta">days kept</span></div>
      </div>
      <div className="habit-grid" role="group" aria-label="Last five weeks">
        {Array.from({ length: pad }, (_, i) => <span key={`p${i}`} />)}
        {days.map((d) => (
          <button key={d} type="button" className="habit-cell" aria-pressed={set.has(d)} data-today={d === today || undefined}
            aria-label={`${formatDateShort(d)}: ${set.has(d) ? "kept" : "not kept"}`} onClick={() => onToggle(d)}>
            {Number(d.slice(8))}
          </button>
        ))}
      </div>
      <button type="button" className="btn btn-ghost btn-block" onClick={onDelete}>Delete habit</button>
    </div>
  );
}
