import { describe, expect, it } from "vitest";
import { buildMonthGrid, getSeoulYmd } from "./calendar.js";

describe("getSeoulYmd", () => {
  it("ISO 일시를 Asia/Seoul 기준 연·월·일로 반환한다", () => {
    expect(getSeoulYmd("2026-12-05T14:00:00+09:00")).toEqual({
      ok: true,
      year: 2026,
      month: 12,
      day: 5,
    });
  });

  it("잘못된 날짜면 ok false를 반환한다", () => {
    expect(getSeoulYmd("bad")).toEqual({ ok: false, error: "INVALID_DATE" });
  });
});

describe("buildMonthGrid", () => {
  it("해당 월의 날짜 셀과 예식일 하이라이트를 만든다", () => {
    const result = buildMonthGrid("2026-12-05T14:00:00+09:00");

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.year).toBe(2026);
    expect(result.month).toBe(12);
    expect(result.cells).toHaveLength(42);

    const ceremony = result.cells.find((cell) => cell.isCeremony);
    expect(ceremony).toMatchObject({ day: 5, inMonth: true, isCeremony: true });

    const blanks = result.cells.filter((cell) => !cell.inMonth);
    expect(blanks.length).toBeGreaterThan(0);
  });

  it("잘못된 날짜면 ok false를 반환한다", () => {
    expect(buildMonthGrid("nope")).toEqual({ ok: false, error: "INVALID_DATE" });
  });
});
