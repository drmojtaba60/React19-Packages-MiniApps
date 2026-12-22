import { describe, expect, it } from "vitest";
import {
  dateLabel,
  fromKey,
  jalali,
  jalaaliMonthLength,
  shiftDay,
  toKey,
} from "./index";

describe("Jalali civil dates", () => {
  it("round trips Nowruz and recognizes leap Esfand", () => {
    expect(toKey(1405, 1, 1)).toBe("2026-03-21");
    expect(jalali("2026-03-21")).toEqual({ jy: 1405, jm: 1, jd: 1 });
    expect(jalaaliMonthLength(1399, 12)).toBe(30);
    expect(jalaaliMonthLength(1400, 12)).toBe(29);
    expect(shiftDay(toKey(1399, 12, 30), 1)).toBe(toKey(1400, 1, 1));
  });
  it("labels Saturday-start Persian dates independently of the browser language", () => {
    expect(fromKey("2026-03-21").getDay()).toBe(6);
    expect(dateLabel("2026-03-21", true)).toBe("شنبه، ۱ فروردین ۱۴۰۵");
  });
});
