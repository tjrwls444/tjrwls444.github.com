import { describe, expect, it } from "vitest";
import { toTelHref } from "./tel.js";

describe("toTelHref", () => {
  it("하이픈이 있어도 tel 링크용 숫자만 남긴다", () => {
    expect(toTelHref("010-1234-5678")).toEqual({
      ok: true,
      href: "tel:01012345678",
    });
  });

  it("번호가 너무 짧으면 INVALID_PHONE을 반환한다", () => {
    expect(toTelHref("123")).toEqual({ ok: false, error: "INVALID_PHONE" });
  });
});
