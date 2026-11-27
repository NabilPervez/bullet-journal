// Four destinations: today's page, the Inbox of unsorted dumps, the planning
// views (day, week, month, future) and Lists.
export const PLAN_VIEWS = ["planday", "weekly", "monthly", "index"];

const NAV_ITEMS = [
  { id: "daily", label: "Today", glyph: "•" },
  { id: "inbox", label: "Inbox", glyph: "↓" },
  { id: "planday", label: "Plan", glyph: "▤", match: PLAN_VIEWS },
  { id: "lists", label: "Lists", glyph: "≡" },
];

export function Nav({ view, onChangeView, inboxCount = 0 }) {
  return (
    <nav aria-label="Main" className="nav">
      <div className="nav-brand">Bullet Journal</div>
      {NAV_ITEMS.map(({ id, label, glyph, match }) => {
        const current = match ? match.includes(view) : view === id;
        const badge = id === "inbox" && inboxCount > 0 ? inboxCount : null;
        return (
          <button
            key={id}
            onClick={() => onChangeView(id)}
            aria-current={current ? "page" : undefined}
            aria-label={badge ? `${label}, ${badge} to sort` : undefined}
            className="nav-item"
          >
            <span className="nav-glyph" aria-hidden="true">{badge ?? glyph}</span>
            <span className="nav-label">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function PlanTabs({ view, onChangeView }) {
  return (
    <div className="seg" role="tablist" aria-label="Plan" style={{ marginBottom: "var(--s4)" }}>
      {[["planday", "Day"], ["weekly", "Week"], ["monthly", "Month"], ["index", "Future"]].map(([id, label]) => (
        <button key={id} role="tab" className="seg-item" aria-selected={view === id} onClick={() => onChangeView(id)}>
          {label}
        </button>
      ))}
    </div>
  );
}
