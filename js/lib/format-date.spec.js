import { describe, expect, it } from "vitest";
import { formatEnglishDate, formatKoreanDateTime } from "./format-date.js";

describe("formatKoreanDateTime", () => {
  it("ISO 일시를 한국어 날짜·요일·시간 문자열로 포맷한다", () => {
    const result = formatKoreanDateTime("2026-10-05T14:00:00+09:00");

    expect(result.ok).toBe(true);
    expect(result.dateLine).toMatch(/2026년\s*10월\s*5일/);
    expect(result.weekday).toBe("월요일");
    expect(result.timeLine).toMatch(/오후\s*2:00|14:00/);
  });

  it("잘못된 날짜면 ok false를 반환한다", () => {
    const result = formatKoreanDateTime("invalid");

    expect(result).toEqual({ ok: false, error: "INVALID_DATE" });
  });
});

describe("formatEnglishDate", () => {
  it("커버용 영문 날짜 문자열을 반환한다", () => {
    const result = formatEnglishDate("2026-12-05T14:00:00+09:00");

    expect(result).toEqual({ ok: true, value: "December 5, 2026" });
  });

  it("잘못된 날짜면 ok false를 반환한다", () => {
    expect(formatEnglishDate("bad")).toEqual({ ok: false, error: "INVALID_DATE" });
  });
});
