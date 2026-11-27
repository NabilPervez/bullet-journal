import { describe, expect, it } from "vitest";
import { shouldMirror, shouldRestore } from "./mirror";

describe("mirror rules", () => {
  const some = { entries: [{ id: "a" }], blocks: [] };
  const none = { entries: [], blocks: [] };
  it("restores only an empty working copy from a non-empty mirror", () => {
    expect(shouldRestore(none, some)).toBe(true);
    expect(shouldRestore(some, some)).toBe(false);
    expect(shouldRestore(none, none)).toBe(false);
    expect(shouldRestore(none, null)).toBe(false);
  });
  it("never mirrors an empty or read-only journal", () => {
    expect(shouldMirror([], false)).toBe(false);
    expect(shouldMirror([{}], true)).toBe(false);
    expect(shouldMirror([{}], false)).toBe(true);
  });
});
