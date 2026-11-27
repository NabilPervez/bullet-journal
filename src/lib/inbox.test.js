import { describe, expect, it } from "vitest";
import { addDays, dateForWhen, inboxEntries, isInbox, sortPatch } from "./inbox";

const base = { id: "a", text: "x", type: "task", done: false, createdAt: 1, dueDate: null, eventDate: null, listId: null, sortedAt: null };

describe("inbox", () => {
  it("holds undated, unfiled, unsorted open tasks only", () => {
    expect(isInbox(base)).toBe(true);
    expect(isInbox({ ...base, dueDate: "2026-11-27" })).toBe(false);
    expect(isInbox({ ...base, listId: "L" })).toBe(false);
    expect(isInbox({ ...base, sortedAt: 9 })).toBe(false);
    expect(isInbox({ ...base, done: true })).toBe(false);
    expect(isInbox({ ...base, type: "note" })).toBe(false);
    expect(isInbox({ ...base, type: "collection" })).toBe(false);
  });

  it("orders oldest first", () => {
    const list = inboxEntries([{ ...base, id: "n", createdAt: 5 }, { ...base, id: "o", createdAt: 2 }]);
    expect(list.map((e) => e.id)).toEqual(["o", "n"]);
  });

  it("maps when to dates", () => {
    expect(dateForWhen("today", "2026-11-27")).toBe("2026-11-27");
    expect(dateForWhen("tomorrow", "2026-11-30")).toBe("2026-12-01");
    expect(dateForWhen("week", "2026-11-24")).toBe("2026-11-27"); // Tue → Fri
    expect(dateForWhen("week", "2026-11-29")).toBe("2026-11-29"); // Sun stays
    expect(dateForWhen("someday", "2026-11-27")).toBeNull();
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("builds a sort patch", () => {
    expect(sortPatch({ when: "tomorrow", timeOfDay: "evening", listId: "L", now: 7, todayISO: "2026-11-27" }))
      .toEqual({ dueDate: "2026-11-28", timeOfDay: "evening", listId: "L", sortedAt: 7 });
    expect(sortPatch({ when: "someday", timeOfDay: "evening", now: 7, todayISO: "2026-11-27" }))
      .toEqual({ dueDate: null, timeOfDay: null, listId: null, sortedAt: 7 });
    expect(sortPatch({ when: "today", pickedDate: "2027-01-05", now: 1, todayISO: "2026-11-27" }).dueDate).toBe("2027-01-05");
  });
});
