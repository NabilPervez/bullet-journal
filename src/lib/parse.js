import { addDays } from "./inbox";

// Offline quick-capture parsing: "dentist fri 3pm #health !" →
// { text: "dentist", date: Friday, time: "15:00", list: "health", priority }.
// Anything it can't read stays in the text.
const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const DAY_RE = /^(sun|mon|tue|tues|wed|thu|thur|thurs|fri|sat)(day|nesday|rsday|urday|sday)?$/i;
const TIME_RE = /^(\d{1,2})(?::(\d{2}))?(am|pm|a|p)?$/i;

function weekday(todayISO, idx) {
  const d = new Date(`${todayISO}T12:00`).getDay();
  return addDays(todayISO, (idx - d + 7) % 7);
}

function parseTime(tok, hadAt) {
  const m = tok.match(TIME_RE);
  if (!m) return null;
  let h = Number(m[1]);
  const min = m[2] ? Number(m[2]) : 0;
  const mer = m[3]?.toLowerCase();
  // A bare number is only a time after "at" ("at 9"), or with minutes ("15:00").
  if (!mer && !m[2] && !hadAt) return null;
  if (min > 59 || h > 23 || (mer && (h < 1 || h > 12))) return null;
  if (mer?.startsWith("p") && h < 12) h += 12;
  if (mer?.startsWith("a") && h === 12) h = 0;
  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

export function parseCapture(input, todayISO) {
  const out = { text: "", date: null, time: null, timeOfDay: null, list: null, priority: false };
  const words = String(input).trim().split(/\s+/).filter(Boolean);
  const keep = [];

  for (let i = 0; i < words.length; i += 1) {
    const raw = words[i];
    const w = raw.toLowerCase().replace(/[.,]$/, "");
    const next = words[i + 1]?.toLowerCase();

    if (raw.startsWith("#") && raw.length > 1) { out.list = raw.slice(1).replace(/[-_]/g, " "); continue; }
    if (raw === "!" || raw === "!!") { out.priority = true; continue; }
    if (!out.date && w === "today") { out.date = todayISO; continue; }
    if (!out.date && w === "tonight") { out.date = todayISO; out.timeOfDay = "evening"; continue; }
    if (!out.date && (w === "tomorrow" || w === "tmr" || w === "tmrw")) { out.date = addDays(todayISO, 1); continue; }
    if (!out.date && w === "next" && next === "week") {
      const d = new Date(`${todayISO}T12:00`).getDay();
      out.date = addDays(todayISO, ((8 - d) % 7) || 7);
      i += 1;
      continue;
    }
    if (!out.date && w === "in" && /^\d+$/.test(next ?? "") && /^days?$/.test(words[i + 2]?.toLowerCase() ?? "")) {
      out.date = addDays(todayISO, Number(next));
      i += 2;
      continue;
    }
    if (!out.date && DAY_RE.test(w)) {
      const idx = DAYS.indexOf(w.slice(0, 3));
      if (idx >= 0) { out.date = weekday(todayISO, idx); continue; }
    }
    if (!out.timeOfDay && !out.time && ["morning", "afternoon", "evening"].includes(w)) { out.timeOfDay = w; continue; }
    if (!out.time) {
      const hadAt = w === "at";
      const cand = hadAt ? next : w;
      const t = cand ? parseTime(cand, hadAt) : null;
      if (t) { out.time = t; if (hadAt) i += 1; continue; }
    }
    keep.push(raw);
  }

  out.text = keep.join(" ");
  // A time with no day means today.
  if (out.time && !out.date) out.date = todayISO;
  return out;
}
