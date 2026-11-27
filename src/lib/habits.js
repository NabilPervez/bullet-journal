// Habit check-ins: a sorted list of ISO dates on the habit entry.
import { toISODate } from "./dates";

function shift(iso, days) {
  const d = new Date(`${iso}T12:00`);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function toggleCheckin(checkins, iso) {
  const set = new Set(checkins ?? []);
  if (set.has(iso)) set.delete(iso);
  else set.add(iso);
  return [...set].sort();
}

// Oldest first, ending today.
export function lastDays(todayISO, n) {
  return Array.from({ length: n }, (_, i) => shift(todayISO, i - (n - 1)));
}

// Consecutive days kept, counting back from today — or from yesterday if
// today isn't ticked yet, so a streak doesn't read 0 every morning.
export function currentStreak(checkins, todayISO) {
  const set = new Set(checkins ?? []);
  let day = set.has(todayISO) ? todayISO : shift(todayISO, -1);
  let n = 0;
  while (set.has(day)) {
    n += 1;
    day = shift(day, -1);
  }
  return n;
}

export function bestStreak(checkins) {
  const days = [...new Set(checkins ?? [])].sort();
  let best = 0;
  let run = 0;
  let prev = null;
  for (const d of days) {
    run = prev && shift(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

// Share of the last `n` days kept, as a whole percentage.
export function rate(checkins, todayISO, n = 30) {
  const set = new Set(checkins ?? []);
  const kept = lastDays(todayISO, n).filter((d) => set.has(d)).length;
  return Math.round((kept / n) * 100);
}
