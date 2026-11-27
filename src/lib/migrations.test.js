import { describe, it, expect } from "vitest";
import { migrate, SCHEMA_VERSION } from "./migrations";
import { entryRelevantDate } from "./model";

describe("v0 → v1", () => {
  it("backfills createdAt from the date the entry is filed under", () => {
    const { entries } = migrate({ entries: [{ id: "a", text: "Renew passport", type: "task", dueDate: "2026-10-02" }], blocks: [] }, 0);
    expect(entries[0].createdAt).toBeGreaterThan(0);
    // Noon local, so the fallback date cannot slide a day either way.
    expect(entryRelevantDate({ ...entries[0], dueDate: null })).toBe("2026-10-02");
  });

  it("gives an entry with nothing to go on the current time", () => {
    const before = Date.now();
    const { entries } = migrate({ entries: [{ id: "a", text: "A thought", type: "note" }], blocks: [] }, 0);
    expect(entries[0].createdAt).toBeGreaterThanOrEqual(before);
  });

  it("fills in every field so consumers can read them unconditionally", () => {
    const { entries } = migrate({ entries: [{ id: "a", text: "x", type: "task", createdAt: 5 }], blocks: [] }, 0);
    expect(entries[0]).toMatchObject({
      done: false, signifier: null, dueDate: null, eventDate: null, eventTime: null, eventLocation: null,
    });
  });

  it("falls back to note for an unknown type", () => {
    const { entries } = migrate({ entries: [{ id: "a", text: "x", type: "sketch", createdAt: 5 }], blocks: [] }, 0);
    expect(entries[0].type).toBe("note");
  });

  it("drops blocks whose entry is gone", () => {
    const { blocks } = migrate({
      entries: [{ id: "a", text: "x", type: "task", createdAt: 5 }],
      blocks: [
        { id: "b1", entryId: "a", date: "2026-09-20", startMinute: 0, durationMinutes: 30 },
        { id: "b2", entryId: "deleted", date: "2026-09-20", startMinute: 60, durationMinutes: 30 },
      ],
    }, 0);
    expect(blocks.map((b) => b.id)).toEqual(["b1"]);
  });

  it("keeps one block per entry", () => {
    const { blocks, entries } = migrate({
      entries: [{ id: "a", text: "x", type: "task", createdAt: 5, scheduledBlockId: "b2" }],
      blocks: [
        { id: "b1", entryId: "a", date: "2026-09-20", startMinute: 0, durationMinutes: 30 },
        { id: "b2", entryId: "a", date: "2026-09-21", startMinute: 60, durationMinutes: 30 },
      ],
    }, 0);
    expect(blocks).toHaveLength(1);
    expect(entries[0].scheduledBlockId).toBe(blocks[0].id);
  });

  it("clears a pointer to a block that does not exist", () => {
    const { entries } = migrate({
      entries: [{ id: "a", text: "x", type: "task", createdAt: 5, scheduledBlockId: "ghost" }],
      blocks: [],
    }, 0);
    expect(entries[0].scheduledBlockId).toBeNull();
  });

  it("drops duplicate ids rather than rendering two rows for one entry", () => {
    const { entries } = migrate({
      entries: [
        { id: "a", text: "first", type: "task", createdAt: 5 },
        { id: "a", text: "second", type: "task", createdAt: 6 },
      ],
      blocks: [],
    }, 0);
    expect(entries).toHaveLength(1);
    expect(entries[0].text).toBe("first");
  });

  it("stamps the schema version", () => {
    expect(migrate({ entries: [], blocks: [] }, 0).version).toBe(SCHEMA_VERSION);
  });

  it("does nothing to data already at the current version", () => {
    const state = { entries: [{ id: "a", text: "x", type: "task", createdAt: 5 }], blocks: [] };
    const result = migrate(state, SCHEMA_VERSION);
    expect(result.applied).toEqual([]);
    expect(result.entries).toBe(state.entries);
  });
});

describe("v1 → v2", () => {
  it("gives every entry an explicit repeat rule and spawn pointer", () => {
    const { entries, version } = migrate({ entries: [{ id: "a", text: "x", type: "task", createdAt: 5 }], blocks: [] }, 1);
    expect(version).toBe(SCHEMA_VERSION);
    expect(entries[0]).toMatchObject({ repeat: null, spawnedId: null });
  });

  it("keeps a valid rule and drops a malformed one", () => {
    const { entries } = migrate({
      entries: [
        { id: "a", text: "Oil change", type: "task", createdAt: 5, repeat: { every: 6, unit: "month" } },
        { id: "b", text: "Broken", type: "task", createdAt: 5, repeat: { every: -1, unit: "eon" } },
      ],
      blocks: [],
    }, 1);
    expect(entries[0].repeat).toEqual({ every: 6, unit: "month" });
    expect(entries[1].repeat).toBeNull();
  });
});

describe("v2 → v3", () => {
  it("gives every entry an empty checklist and no store", () => {
    const { entries, version } = migrate({ entries: [{ id: "a", text: "x", type: "task", createdAt: 5 }], blocks: [] }, 2);
    expect(version).toBe(5);
    expect(entries[0]).toMatchObject({ subtasks: [], store: null });
  });

  it("keeps a well-formed shopping list and drops broken items", () => {
    const raw = {
      id: "s", text: "Weekly shop", type: "shopping", createdAt: 5, store: " Costco ",
      subtasks: [{ id: "1", text: "Milk", done: false }, { id: "2", text: "" }],
    };
    const { entries } = migrate({ entries: [raw], blocks: [] }, 2);
    expect(entries[0].store).toBe("Costco");
    expect(entries[0].subtasks).toEqual([{ id: "1", text: "Milk", done: false }]);
  });

  it("keeps a shopping entry's type instead of turning it into a note", () => {
    const { entries } = migrate({ entries: [{ id: "s", text: "x", type: "shopping", createdAt: 5 }], blocks: [] }, 0);
    expect(entries[0].type).toBe("shopping");
  });
});

describe("v4: habits", () => {
  it("gives every entry a check-in list and keeps habits", () => {
    const raw = [
      { id: "h", text: "Read", type: "habit", createdAt: 1, checkins: ["2026-11-02", "2026-11-01", "2026-11-01", "bad", 5] },
      { id: "c", text: "Books", type: "collection", createdAt: 1 },
      { id: "t", text: "x", type: "task", createdAt: 1 },
    ];
    const { entries, version } = migrate({ entries: raw, blocks: [] }, 3);
    expect(version).toBe(5);
    expect(entries[0]).toMatchObject({ type: "habit", checkins: ["2026-11-01", "2026-11-02"] });
    expect(entries[1].type).toBe("collection");
    expect(entries[2].checkins).toEqual([]);
  });
});

describe("v5 inbox fields", () => {
  it("adds null listId, timeOfDay and sortedAt, keeping valid ones", () => {
    const { entries, version } = migrate({ entries: [
      { id: "a", text: "x", type: "task", createdAt: 1 },
      { id: "b", text: "y", type: "task", createdAt: 1, listId: "L", timeOfDay: "evening", sortedAt: 5 },
      { id: "c", text: "z", type: "task", createdAt: 1, timeOfDay: "noonish" },
    ], blocks: [] }, 4);
    expect(version).toBe(5);
    expect(entries[0]).toMatchObject({ listId: null, timeOfDay: null, sortedAt: null });
    expect(entries[1]).toMatchObject({ listId: "L", timeOfDay: "evening", sortedAt: 5 });
    expect(entries[2].timeOfDay).toBeNull();
  });
});
