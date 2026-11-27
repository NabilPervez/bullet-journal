import { describe, expect, it } from "vitest";
import { daysElapsed, findReflection, monthSummary, previousMonthKey } from "./reflection";

const at = (iso) => new Date(`${iso}T12:00`).getTime();

describe("reflection", () => {
  it("steps back a month across a year", () => {
    expect(previousMonthKey("2026-01")).toBe("2025-12");
  });
  it("counts elapsed days for past, current and future months", () => {
    expect(daysElapsed("2026-10", "2026-11-26")).toBe(31);
    expect(daysElapsed("2026-11", "2026-11-26")).toBe(26);
    expect(daysElapsed("2026-12", "2026-11-26")).toBe(0);
  });
  it("summarises the month", () => {
    const entries = [
      { type: "task", done: true, completedAt: at("2026-11-03"), dueDate: "2026-11-03", createdAt: 0 },
      { type: "task", done: true, dropped: true, completedAt: at("2026-11-04"), dueDate: "2026-11-01", migrations: 2, createdAt: 0 },
      { type: "goal", done: false, dueDate: "2026-11-20", createdAt: 0 },
      { type: "task", done: true, completedAt: at("2026-10-30"), dueDate: "2026-10-30", createdAt: 0 },
      { type: "event", eventDate: "2026-11-10", createdAt: 0 },
      { id: "h", type: "habit", text: "Read", checkins: ["2026-11-01", "2026-11-02", "2026-10-31"], createdAt: 0 },
    ];
    const s = monthSummary(entries, "2026-11", "2026-11-10");
    expect(s).toMatchObject({ completed: 1, dropped: 1, open: 1, moved: 2, events: 1 });
    expect(s.habits[0]).toMatchObject({ kept: 2, days: 10, pct: 20 });
  });
  it("finds the reflection for a month", () => {
    const r = { type: "reflection", month: "2026-11" };
    expect(findReflection([r], "2026-11")).toBe(r);
    expect(findReflection([r], "2026-10")).toBeNull();
  });
});
