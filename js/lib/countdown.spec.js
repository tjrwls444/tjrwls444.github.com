import { describe, expect, it } from "vitest";
import { calcCountdown } from "./countdown.js";

describe("calcCountdown", () => {
  it("예식일이 미래이면 남은 일·시·분·초를 반환한다", () => {
    const now = new Date("2026-10-01T12:00:00+09:00");
    const target = "2026-10-05T14:00:00+09:00";
    const result = calcCountdown(target, now);

    expect(result).toEqual({
      ok: true,
      days: 4,
      hours: 2,
      minutes: 0,
      seconds: 0,
      isPast: false,
    });
  });

  it("예식일이 지나면 isPast가 true이고 값은 0이다", () => {
    const now = new Date("2026-10-06T00:00:00+09:00");
    const target = "2026-10-05T14:00:00+09:00";
    const result = calcCountdown(target, now);

    expect(result).toEqual({
      ok: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isPast: true,
    });
  });

  it("잘못된 날짜면 ok false를 반환한다", () => {
    const result = calcCountdown("not-a-date", new Date());

    expect(result.ok).toBe(false);
    expect(result.error).toBe("INVALID_DATE");
  });
});
