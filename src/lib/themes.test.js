import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { barColor, contrast, resolveTheme, THEME_LIST } from "./themes";

const css = readFileSync(resolve(process.cwd(), "src/index.css"), "utf8");

// Night is :root; every other theme overrides on top of it.
function block(selector) {
  const i = css.indexOf(selector);
  const body = css.slice(css.indexOf("{", i) + 1, css.indexOf("}", i));
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1], m[2]]));
}
const root = block(":root");
const tokens = (id) => (id === "night" ? root : { ...root, ...block(`[data-theme="${id}"]`) });
const accent = (t) => (t.accent?.startsWith("#") ? t.accent : t.volt);

describe("themes", () => {
  for (const { id } of THEME_LIST.filter((t) => t.id !== "auto")) {
    const t = tokens(id);
    it(`${id}: text passes AA`, () => {
      expect(contrast(t.text, t.bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(t.text, t.surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(t["text-muted"], t.surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(t["accent-ink"] ?? accent(t), t.surface)).toBeGreaterThanOrEqual(4.5);
    });
    it(`${id}: accent fill carries its text`, () => {
      expect(contrast(t["on-accent"], accent(t))).toBeGreaterThanOrEqual(4.5);
    });
    it(`${id}: type colours carry dark glyphs`, () => {
      for (const k of ["volt", "blaze", "cobalt", "amber", "grape"]) expect(contrast(t[k], "#0B0B0F")).toBeGreaterThanOrEqual(4.5);
    });
  }

  it("resolves auto from the OS", () => {
    expect(resolveTheme("auto", true)).toBe("night");
    expect(resolveTheme("auto", false)).toBe("day");
    expect(resolveTheme("nope", false)).toBe("night");
    expect(barColor("tide")).toBe("#0A1424");
  });
});
