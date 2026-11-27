// Reminder settings and bookkeeping, kept apart from the journal so a bad
// write here can never touch an entry.
import { DEFAULT_PREFS } from "./reminders";

const PREFS_KEY = "marginalia:reminders";
const FIRED_KEY = "marginalia:reminders:fired";
const SNOOZE_KEY = "marginalia:reminders:snoozes";
const MAX_FIRED = 300;

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked: worst case a reminder rings twice.
  }
}

export const readPrefs = () => ({ ...DEFAULT_PREFS, ...read(PREFS_KEY, {}) });
export const writePrefs = (prefs) => write(PREFS_KEY, prefs);

export const readFired = () => new Set(read(FIRED_KEY, []));
export function markFired(keys) {
  const list = [...readFired(), ...keys];
  write(FIRED_KEY, list.slice(-MAX_FIRED));
}

export const readSnoozes = () => read(SNOOZE_KEY, []);
export function addSnooze(entryId, at) {
  write(SNOOZE_KEY, [...readSnoozes().filter((s) => s.entryId !== entryId), { entryId, at }]);
}
export function clearSnooze(entryId) {
  write(SNOOZE_KEY, readSnoozes().filter((s) => s.entryId !== entryId));
}
