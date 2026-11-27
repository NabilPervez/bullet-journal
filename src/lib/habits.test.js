import { describe, expect, it } from "vitest";
import { bestStreak, currentStreak, lastDays, rate, toggleCheckin } from "./habits";

describe("habits", () => {
  it("toggles a day on and off, keeping the list sorted", () => {
    const a = toggleCheckin(["2026-11-03"], "2026-11-01");
    expect(a).toEqual(["2026-11-01", "2026-11-03"]);
    expect(toggleCheckin(a, "2026-11-01")).toEqual(["2026-11-03"]);
  });
  it("lists the last n days ending today, across a month edge", () => {
    expect(lastDays("2026-12-02", 3)).toEqual(["2026-11-30", "2026-12-01", "2026-12-02"]);
  });
  it("counts the current streak from today or yesterday", () => {
    const c = ["2026-11-23", "2026-11-24", "2026-11-25"];
    expect(currentStreak(c, "2026-11-26")).toBe(3);
    expect(currentStreak([...c, "2026-11-26"], "2026-11-26")).toBe(4);
    expect(currentStreak(c, "2026-11-28")).toBe(0);
  });
  it("finds the best streak", () => {
    expect(bestStreak(["2026-11-01", "2026-11-02", "2026-11-05", "2026-11-06", "2026-11-07"])).toBe(3);
    expect(bestStreak([])).toBe(0);
  });
  it("computes a rate over the window", () => {
    expect(rate(["2026-11-25", "2026-11-26"], "2026-11-26", 4)).toBe(50);
  });
});
