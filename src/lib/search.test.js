import { describe, expect, it } from "vitest";
import { groupByMonth, searchEntries } from "./search";

const entries = [
  { id: "1", type: "task", text: "Call the dentist", dueDate: "2026-10-02", createdAt: 0 },
  { id: "2", type: "shopping", text: "Groceries", store: "Costco", dueDate: "2026-11-02", subtasks: [{ id: "s", text: "Oat milk", done: false }], createdAt: 0 },
  { id: "3", type: "event", text: "Café meetup", eventDate: "2026-11-10", eventLocation: "Deep Ellum", createdAt: 0, done: true },
  { id: "4", type: "note", text: "Dentist said floss", createdAt: new Date("2026-11-20T12:00").getTime() },
];

describe("searchEntries", () => {
  it("matches text case-insensitively, open first then newest", () => {
    expect(searchEntries(entries, "DENTIST").map((e) => e.id)).toEqual(["4", "1"]);
  });
  it("matches sub-tasks, store and location", () => {
    expect(searchEntries(entries, "oat").map((e) => e.id)).toEqual(["2"]);
    expect(searchEntries(entries, "costco")).toHaveLength(1);
    expect(searchEntries(entries, "ellum")).toHaveLength(1);
  });
  it("ignores accents and needs every word", () => {
    expect(searchEntries(entries, "cafe")).toHaveLength(1);
    expect(searchEntries(entries, "dentist floss").map((e) => e.id)).toEqual(["4"]);
  });
  it("returns nothing for a blank query", () => {
    expect(searchEntries(entries, "  ")).toEqual([]);
  });
});

describe("groupByMonth", () => {
  it("bundles by month in order", () => {
    const g = groupByMonth(searchEntries(entries, "e"));
    expect(g[0].key).toBe("2026-11");
  });
});
