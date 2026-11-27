import { describe, expect, it } from "vitest";
import { migratePatch, overdueOpen } from "./migration";

const e = (over) => ({ id: Math.random().toString(36), type: "task", done: false, dueDate: "2026-11-20", ...over });

describe("overdueOpen", () => {
  it("lists open tasks, goals and lists due before today, oldest first", () => {
    const list = [
      e({ id: "b", dueDate: "2026-11-25" }),
      e({ id: "a", dueDate: "2026-11-01", type: "goal" }),
      e({ id: "today", dueDate: "2026-11-26" }),
      e({ id: "done", done: true }),
      e({ id: "dropped", dropped: true }),
      e({ id: "event", type: "event", eventDate: "2026-11-01", dueDate: null }),
      e({ id: "undated", dueDate: null }),
    ];
    expect(overdueOpen(list, "2026-11-26").map((x) => x.id)).toEqual(["a", "b"]);
  });
});

describe("migratePatch", () => {
  it("moves the date and counts the move", () => {
    expect(migratePatch(e({}), "2026-11-26")).toEqual({ dueDate: "2026-11-26", migrations: 1 });
    expect(migratePatch(e({ migrations: 2 }), "2026-12-01").migrations).toBe(3);
  });
});
