import { describe, expect, it } from "vitest";
import { defaultRemind, fireTime, MISSED_AFTER_MS, pendingReminders, sortReminders } from "./reminders";

const ev = (over = {}) => ({ id: "e1", type: "event", text: "Dentist", eventDate: "2026-12-01", eventTime: "16:00", done: false, remind: { lead: 15 }, ...over });
const task = (over = {}) => ({ id: "t1", type: "task", text: "Pay rent", dueDate: "2026-12-01", done: false, remind: { lead: 15 }, ...over });
const t = (s) => new Date(s).getTime();

describe("fireTime", () => {
  it("subtracts the lead from a timed event", () => {
    expect(fireTime(ev())).toBe(t("2026-12-01T15:45"));
  });
  it("uses the default hour for untimed entries and ignores minute leads", () => {
    expect(fireTime(task(), { defaultHour: 8 })).toBe(t("2026-12-01T08:00"));
  });
  it("honours a day-before lead on untimed entries", () => {
    expect(fireTime(task({ remind: { lead: 1440 } }), { defaultHour: 9 })).toBe(t("2026-11-30T09:00"));
  });
  it("returns null when done, dropped, undated or without a reminder", () => {
    expect(fireTime(ev({ done: true }))).toBeNull();
    expect(fireTime(task({ dropped: true }))).toBeNull();
    expect(fireTime(task({ dueDate: null }))).toBeNull();
    expect(fireTime(ev({ remind: null }))).toBeNull();
  });
});

describe("sortReminders", () => {
  const at = t("2026-12-01T15:45");
  it("rings a reminder that is due now", () => {
    const r = sortReminders([ev()], { now: at + 1000 });
    expect(r.ring).toHaveLength(1);
    expect(r.missed).toHaveLength(0);
  });
  it("marks a late reminder as missed", () => {
    const r = sortReminders([ev()], { now: at + MISSED_AFTER_MS + 1 });
    expect(r.missed).toHaveLength(1);
  });
  it("skips fired reminders and reports the next one", () => {
    const later = task({ id: "t2", dueDate: "2026-12-02" });
    const fired = new Set([`e1@${at}`]);
    const r = sortReminders([ev(), later], { now: at + 1000, fired, defaultHour: 9 });
    expect(r.ring).toHaveLength(0);
    expect(r.next).toBe(t("2026-12-02T09:00"));
  });
  it("re-arms when the time is edited", () => {
    const fired = new Set([`e1@${at}`]);
    const moved = ev({ eventTime: "16:30" });
    const r = sortReminders([moved], { now: t("2026-12-01T16:15") + 1, fired });
    expect(r.ring).toHaveLength(1);
  });
  it("includes snoozes for open entries only", () => {
    const snoozes = [{ entryId: "e1", at: at + 600000 }];
    expect(pendingReminders([ev()], { snoozes })).toHaveLength(2);
    expect(pendingReminders([ev({ done: true })], { snoozes })).toHaveLength(0);
  });
});

describe("defaultRemind", () => {
  it("is off until reminders are enabled, and never for notes", () => {
    expect(defaultRemind({ enabled: false }, "task")).toBeNull();
    expect(defaultRemind({ enabled: true, defaultLead: 30 }, "task")).toEqual({ lead: 30 });
    expect(defaultRemind({ enabled: true }, "note")).toBeNull();
  });
});
