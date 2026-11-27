import { isPageType } from "./model";
import { toISODate } from "./dates";

export function addDays(iso, n) {
  const [y, m, d] = iso.split("-").map(Number);
  return toISODate(new Date(y, m - 1, d + n));
}

// The Inbox is derived, never stored: an open task, goal or shopping list with
// no date and no list that hasn't been sorted yet. Notes are records and
// events always have a date, so neither lands here.
const INBOX_TYPES = new Set(["task", "goal", "shopping"]);

export function isInbox(entry) {
  return (
    Boolean(entry) &&
    !entry.done &&
    !isPageType(entry.type) &&
    INBOX_TYPES.has(entry.type) &&
    !entry.dueDate &&
    !entry.eventDate &&
    !entry.listId &&
    !entry.sortedAt
  );
}

export function inboxEntries(entries) {
  return entries.filter(isInbox).sort((a, b) => a.createdAt - b.createdAt);
}

export const WHEN_OPTIONS = [
  { id: "today", label: "Today" },
  { id: "tomorrow", label: "Tomorrow" },
  { id: "week", label: "This week" },
  { id: "someday", label: "Someday" },
];

export const TIME_OPTIONS = [
  { id: null, label: "Anytime" },
  { id: "morning", label: "Morning" },
  { id: "afternoon", label: "Afternoon" },
  { id: "evening", label: "Evening" },
];

// Friday of this week (or today if it's already the weekend).
function endOfWeek(todayISO) {
  const d = new Date(`${todayISO}T12:00`);
  const day = d.getDay();
  const toFri = day >= 1 && day <= 5 ? 5 - day : 0;
  return toISODate(new Date(d.getFullYear(), d.getMonth(), d.getDate() + toFri));
}

export function dateForWhen(when, todayISO) {
  if (when === "today") return todayISO;
  if (when === "tomorrow") return addDays(todayISO, 1);
  if (when === "week") return endOfWeek(todayISO);
  return null; // someday / unknown
}

// The patch that files an entry out of the Inbox. `pickedDate` (ISO) wins
// over `when`. Someday keeps it undated but marks it sorted.
export function sortPatch({ when, pickedDate, timeOfDay = null, listId = null, now, todayISO }) {
  const dueDate = pickedDate || dateForWhen(when, todayISO);
  return { dueDate, timeOfDay: dueDate ? timeOfDay : null, listId: listId || null, sortedAt: now };
}

// A starting suggestion so a right guess is one tap.
export function suggestWhen(entry) {
  if (entry.type === "shopping") return "week";
  return "today";
}
