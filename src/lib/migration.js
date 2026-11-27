// The bullet-journal review: open work whose day has passed gets a decision —
// carry it forward (>), schedule it out (<), or let it go (struck through).

const MIGRATABLE = new Set(["task", "goal", "shopping"]);

export function overdueOpen(entries, todayISO) {
  return entries
    .filter((e) => MIGRATABLE.has(e.type) && !e.done && !e.dropped && e.dueDate && e.dueDate < todayISO)
    .sort((a, b) => (a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : 0));
}

// The patch that moves an entry to a new day, counting how often it has been
// carried. A task moved five times is telling you something.
export function migratePatch(entry, dateISO) {
  return { dueDate: dateISO, migrations: (entry.migrations ?? 0) + 1 };
}
