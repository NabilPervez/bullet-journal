// Find entries by any word in them: the line itself, its sub-tasks or items,
// the store, the place. Every word typed must match somewhere.
import { entryRelevantDate } from "./model";

export function normalize(s) {
  return String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function haystack(entry) {
  return normalize([
    entry.text,
    entry.store,
    entry.eventLocation,
    ...(entry.subtasks ?? []).map((s) => s.text),
    ...Object.values(entry.answers ?? {}),
  ].filter(Boolean).join(" "));
}

export function searchEntries(entries, query, { limit = 100 } = {}) {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return entries
    .filter((e) => {
      const hay = haystack(e);
      return terms.every((t) => hay.includes(t));
    })
    // Open before done, then newest date first.
    .sort((a, b) => Number(Boolean(a.done)) - Number(Boolean(b.done)) || (entryRelevantDate(a) < entryRelevantDate(b) ? 1 : -1))
    .slice(0, limit);
}

// Results bundled under their month, in result order.
export function groupByMonth(results) {
  const groups = new Map();
  for (const entry of results) {
    const key = entryRelevantDate(entry).slice(0, 7);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(entry);
  }
  return [...groups].map(([key, items]) => ({ key, items }));
}
