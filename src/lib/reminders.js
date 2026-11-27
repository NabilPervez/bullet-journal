// When a journal entry should call for attention. Pure: every function takes
// `now` and settings as arguments, so it can be tested without a clock.

export const LEAD_OPTIONS = [
  { value: 0, label: "At the time" },
  { value: 5, label: "5 min before" },
  { value: 10, label: "10 min before" },
  { value: 15, label: "15 min before" },
  { value: 30, label: "30 min before" },
  { value: 60, label: "1 hour before" },
  { value: 1440, label: "1 day before" },
];

export const DEFAULT_PREFS = { enabled: false, sound: true, defaultHour: 9, defaultLead: 15 };
export const SNOOZE_MINUTES = 10;
// A reminder this late counts as missed rather than ringing an alarm.
export const MISSED_AFTER_MS = 10 * 60 * 1000;
// Missed reminders older than this are not worth surfacing.
export const MISSED_WINDOW_MS = 3 * 24 * 60 * 60 * 1000;

export function describeLead(lead) {
  return LEAD_OPTIONS.find((o) => o.value === lead)?.label ?? `${lead} min before`;
}

function entryDate(entry) {
  return entry.type === "event" ? entry.eventDate : entry.dueDate;
}

// The moment the reminder for this entry goes off, or null if it has none.
// An entry with a date but no time is reminded at the default hour.
export function fireTime(entry, { defaultHour = DEFAULT_PREFS.defaultHour } = {}) {
  if (!entry || entry.done || entry.dropped || !entry.remind) return null;
  const date = entryDate(entry);
  if (!date) return null;
  const timed = entry.type === "event" && entry.eventTime;
  const hh = String(defaultHour).padStart(2, "0");
  const at = new Date(`${date}T${timed ? entry.eventTime : `${hh}:00`}`).getTime();
  if (!Number.isFinite(at)) return null;
  // Untimed entries only honour "1 day before"; minutes before 9am is noise.
  const lead = timed || entry.remind.lead === 1440 ? entry.remind.lead || 0 : 0;
  return at - lead * 60 * 1000;
}

export function reminderKey(entryId, at) {
  return `${entryId}@${at}`;
}

// Every pending reminder, including snoozed ones, sorted by when they ring.
export function pendingReminders(entries, { defaultHour, snoozes = [] } = {}) {
  const byId = new Map(entries.map((e) => [e.id, e]));
  const list = [];
  for (const entry of entries) {
    const at = fireTime(entry, { defaultHour });
    if (at != null) list.push({ key: reminderKey(entry.id, at), entryId: entry.id, at, snoozed: false });
  }
  for (const s of snoozes) {
    const entry = byId.get(s.entryId);
    if (entry && !entry.done) list.push({ key: `snooze:${s.entryId}@${s.at}`, entryId: s.entryId, at: s.at, snoozed: true });
  }
  return list.sort((a, b) => a.at - b.at);
}

// Split pending reminders into what rings now, what was missed while the app
// was closed, and when the next one is due.
export function sortReminders(entries, { now, fired = new Set(), defaultHour, snoozes } = {}) {
  const ring = [];
  const missed = [];
  let next = null;
  for (const r of pendingReminders(entries, { defaultHour, snoozes })) {
    if (fired.has(r.key)) continue;
    const late = now - r.at;
    if (late < 0) {
      if (next == null) next = r.at;
    } else if (late <= MISSED_AFTER_MS) {
      ring.push(r);
    } else if (late <= MISSED_WINDOW_MS) {
      missed.push(r);
    }
  }
  return { ring, missed, next };
}

// The reminder a new entry starts with.
export function defaultRemind(prefs, type) {
  if (!prefs?.enabled || type === "note") return null;
  return { lead: prefs.defaultLead ?? DEFAULT_PREFS.defaultLead };
}

export function notificationText(entry, at) {
  const when = entry.type === "event" && entry.eventTime
    ? new Date(`${entry.eventDate}T${entry.eventTime}`).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : "today";
  const kind = entry.type === "event" ? "Event" : entry.type === "goal" ? "Goal" : "Due";
  const body = [`${kind} · ${when}`, entry.eventLocation].filter(Boolean).join(" · ");
  return { title: entry.text, body, tag: reminderKey(entry.id, at) };
}
