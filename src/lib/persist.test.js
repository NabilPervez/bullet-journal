import { describe, expect, it } from "vitest";
import { formatBytes, requestPersist, storageStatus } from "./persist";

const fakeNav = (persisted, granted = true) => ({
  storage: {
    persisted: async () => persisted,
    persist: async () => granted,
    estimate: async () => ({ usage: 2048, quota: 1024 * 1024 }),
  },
});

describe("persist", () => {
  it("formats bytes", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(2048)).toBe("2.0 KB");
    expect(formatBytes(3 * 1024 * 1024)).toBe("3.0 MB");
    expect(formatBytes(NaN)).toBe("—");
  });
  it("reports unsupported browsers", async () => {
    expect((await storageStatus({})).supported).toBe(false);
    expect(await requestPersist({})).toBe(false);
  });
  it("reads status and usage", async () => {
    const s = await storageStatus(fakeNav(true));
    expect(s).toMatchObject({ supported: true, persisted: true, usage: 2048 });
  });
  it("skips the request when already persisted, otherwise asks", async () => {
    expect(await requestPersist(fakeNav(true, false))).toBe(true);
    expect(await requestPersist(fakeNav(false, true))).toBe(true);
    expect(await requestPersist(fakeNav(false, false))).toBe(false);
  });
});
