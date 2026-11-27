import { useCallback, useEffect, useRef, useState } from "react";
import { notificationText, sortReminders, SNOOZE_MINUTES } from "../lib/reminders";
import { addSnooze, clearSnooze, markFired, readFired, readPrefs, readSnoozes, writePrefs } from "../lib/reminderStore";
import { startAlarm, stopAlarm, unlockAudio } from "../lib/alarmSound";

// Background timers get throttled, so on top of the exact timeout we re-check
// on a slow tick and whenever the app comes back to the foreground.
const TICK_MS = 30 * 1000;
const MAX_TIMEOUT_MS = 60 * 60 * 1000;

export function permissionState() {
  if (typeof Notification === "undefined") return "unsupported";
  return Notification.permission; // "default" | "granted" | "denied"
}

async function notify(entry, at, missed) {
  if (permissionState() !== "granted") return;
  const { title, body, tag } = notificationText(entry, at);
  const options = {
    body: missed ? `Missed · ${body}` : body,
    tag,
    icon: "/icon-192.png",
    badge: "/icon-192.png",
    requireInteraction: !missed,
    vibrate: [300, 150, 300],
    data: { url: "/?view=daily" },
  };
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) return reg.showNotification(title, options);
    new Notification(title, options);
  } catch {
    // A notification failing must never take the app down.
  }
}

export function useReminders(entries) {
  const [prefs, setPrefsState] = useState(readPrefs);
  const [alarms, setAlarms] = useState([]); // { key, entryId, at, missed }
  const [permission, setPermission] = useState(permissionState);
  const entriesRef = useRef(entries);
  const prefsRef = useRef(prefs);
  useEffect(() => {
    entriesRef.current = entries;
    prefsRef.current = prefs;
  }, [entries, prefs]);

  const check = useCallback(() => {
    const p = prefsRef.current;
    if (!p.enabled) return null;
    const list = entriesRef.current;
    const { ring, missed, next } = sortReminders(list, {
      now: Date.now(),
      fired: readFired(),
      defaultHour: p.defaultHour,
      snoozes: readSnoozes(),
    });
    const fresh = [...ring.map((r) => ({ ...r, missed: false })), ...missed.map((r) => ({ ...r, missed: true }))];
    if (fresh.length) {
      markFired(fresh.map((r) => r.key));
      for (const r of fresh) {
        if (r.snoozed) clearSnooze(r.entryId);
        const entry = list.find((e) => e.id === r.entryId);
        if (entry) notify(entry, r.at, r.missed);
      }
      setAlarms((current) => {
        const known = new Set(current.map((a) => a.key));
        return [...current, ...fresh.filter((r) => !known.has(r.key))];
      });
      if (ring.length && p.sound) startAlarm();
    }
    return next;
  }, []);

  useEffect(() => {
    if (!prefs.enabled) return undefined;
    let timer;
    function arm() {
      clearTimeout(timer);
      const next = check();
      if (next != null) timer = setTimeout(arm, Math.min(Math.max(next - Date.now(), 0) + 250, MAX_TIMEOUT_MS));
    }
    arm();
    const tick = setInterval(arm, TICK_MS);
    const onVisible = () => document.visibilityState === "visible" && arm();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(timer);
      clearInterval(tick);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [entries, prefs, check]);

  // Audio can only start after a tap; grab the first one.
  useEffect(() => {
    const once = () => unlockAudio();
    window.addEventListener("pointerdown", once, { once: true });
    return () => window.removeEventListener("pointerdown", once);
  }, []);

  const setPrefs = useCallback((patch) => {
    setPrefsState((current) => {
      const next = { ...current, ...patch };
      writePrefs(next);
      return next;
    });
  }, []);

  // Must run from a tap: Android and the TWA only show the prompt then.
  const enable = useCallback(async () => {
    unlockAudio();
    let result = permissionState();
    if (result === "default") {
      try {
        result = await Notification.requestPermission();
      } catch {
        result = permissionState();
      }
    }
    setPermission(result);
    setPrefs({ enabled: true });
    return result;
  }, [setPrefs]);

  const dismiss = useCallback((key) => {
    setAlarms((current) => {
      const rest = current.filter((a) => a.key !== key);
      if (!rest.some((a) => !a.missed)) stopAlarm();
      return rest;
    });
  }, []);

  const dismissAll = useCallback(() => {
    stopAlarm();
    setAlarms([]);
  }, []);

  const snooze = useCallback((alarm) => {
    addSnooze(alarm.entryId, Date.now() + SNOOZE_MINUTES * 60 * 1000);
    dismiss(alarm.key);
  }, [dismiss]);

  const test = useCallback(async () => {
    unlockAudio();
    const fake = { id: "test", type: "event", text: "Test reminder", eventDate: null, eventTime: null };
    const at = Date.now();
    if (permissionState() === "granted") {
      const reg = await navigator.serviceWorker?.getRegistration().catch(() => null);
      const opts = { body: "Reminders are working.", tag: `test@${at}`, icon: "/icon-192.png" };
      try {
        if (reg) await reg.showNotification(fake.text, opts);
        else new Notification(fake.text, opts);
      } catch { /* shown in-app below either way */ }
    }
    setAlarms((current) => [...current, { key: `test@${at}`, entryId: null, at, missed: false, test: true }]);
    if (prefsRef.current.sound) startAlarm();
  }, []);

  return { prefs, setPrefs, permission, enable, alarms, dismiss, dismissAll, snooze, test };
}
