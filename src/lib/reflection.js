// The end-of-month review: what the month held, and three questions.
import { toISODate } from "./dates";
import { entryRelevantDate } from "./model";

export const PROMPTS = [
  { id: "wins", label: "What went well?", placeholder: "Wins, big or small" },
  { id: "change", label: "What would you change?", placeholder: "What drained you, what to drop" },
  { id: "focus", label: "Focus for next month", placeholder: "One or two things that matter most" },
];

export function findReflection(entries, monthKey) {
  return entries.find((e) => e.type === "reflection" && e.month === monthKey) ?? null;
}

export function previousMonthKey(monthKey) {
  const [y, m] = monthKey.split("-").map(Number);
  const d = new Date(y, m - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function monthOf(ms) {
  return ms ? toISODate(new Date(ms)).slice(0, 7) : null;
}

// How many days of the month count so far: all of a past month, up to today
// in this one, none of a future one.
export function daysElapsed(monthKey, todayISO) {
  const [y, m] = monthKey.split("-").map(Number);
  const total = new Date(y, m, 0).getDate();
  const thisMonth = todayISO.slice(0, 7);
  if (monthKey < thisMonth) return total;
  if (monthKey > thisMonth) return 0;
  return Number(todayISO.slice(8));
}

export function monthSummary(entries, monthKey, todayISO) {
  const LOG = new Set(["task", "goal", "shopping"]);
  let completed = 0, dropped = 0, open = 0, moved = 0, events = 0;
  for (const e of entries) {
    if (e.type === "event" && e.eventDate?.startsWith(monthKey)) events += 1;
    if (!LOG.has(e.type)) continue;
    if (e.done && monthOf(e.completedAt) === monthKey) {
      if (e.dropped) dropped += 1;
      else completed += 1;
    }
    if (!e.done && e.dueDate?.startsWith(monthKey)) open += 1;
    if (entryRelevantDate(e).startsWith(monthKey)) moved += e.migrations ?? 0;
  }
  const elapsed = daysElapsed(monthKey, todayISO);
  const habits = entries
    .filter((e) => e.type === "habit")
    .map((h) => {
      const kept = (h.checkins ?? []).filter((d) => d.startsWith(monthKey)).length;
      return { id: h.id, text: h.text, kept, days: elapsed, pct: elapsed ? Math.round((kept / elapsed) * 100) : 0 };
    });
  return { completed, dropped, open, moved, events, habits };
}
