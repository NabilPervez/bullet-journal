import { describe, expect, it } from "vitest";
import { parseCapture } from "./parse";

const T = "2026-11-27"; // a Friday

describe("parseCapture", () => {
  it("reads day, time, list and priority", () => {
    expect(parseCapture("dentist fri 3pm #health !", T)).toEqual({
      text: "dentist", date: "2026-11-27", time: "15:00", timeOfDay: null, list: "health", priority: true,
    });
  });
  it("finds the next weekday", () => {
    expect(parseCapture("call mon", T).date).toBe("2026-11-30");
    expect(parseCapture("call thursday", T).date).toBe("2026-12-03");
  });
  it("handles relative days", () => {
    expect(parseCapture("gym tomorrow 6am", T)).toMatchObject({ text: "gym", date: "2026-11-28", time: "06:00" });
    expect(parseCapture("plan next week", T).date).toBe("2026-11-30");
    expect(parseCapture("renew in 3 days", T)).toMatchObject({ text: "renew", date: "2026-11-30" });
    expect(parseCapture("movie tonight", T)).toMatchObject({ date: T, timeOfDay: "evening" });
  });
  it("only treats bare numbers as times after 'at'", () => {
    expect(parseCapture("buy 3 apples", T)).toMatchObject({ text: "buy 3 apples", time: null, date: null });
    expect(parseCapture("standup at 9", T)).toMatchObject({ text: "standup", time: "09:00", date: T });
    expect(parseCapture("sync 15:30", T).time).toBe("15:30");
    expect(parseCapture("lunch 12pm", T).time).toBe("12:00");
    expect(parseCapture("x 12am", T).time).toBe("00:00");
  });
  it("leaves plain text alone", () => {
    expect(parseCapture("gift ideas for Hina", T)).toMatchObject({ text: "gift ideas for Hina", date: null, list: null });
    expect(parseCapture("#work-stuff", T).list).toBe("work stuff");
  });
});
