import { describe, expect, it } from "vitest";
import {
  formatAccountDetail,
  formatAccountTitle,
  resolveKakaoPayUrl,
} from "./account.js";

describe("formatAccountTitle", () => {
  it("관계와 예금주를 공백으로 이어 표시한다", () => {
    expect(
      formatAccountTitle({
        relation: "신랑",
        holder: "김석진",
        bank: "○○은행",
        number: "000",
      })
    ).toBe("신랑 김석진");
  });

  it("관계가 없으면 예금주만 반환한다", () => {
    expect(
      formatAccountTitle({ holder: "김석진", bank: "○○은행", number: "000" })
    ).toBe("김석진");
  });
});

describe("formatAccountDetail", () => {
  it("은행명과 계좌번호를 한 줄로 만든다", () => {
    expect(
      formatAccountDetail({
        holder: "김석진",
        bank: "기업은행",
        number: "34324234",
      })
    ).toBe("기업은행 34324234");
  });
});

describe("resolveKakaoPayUrl", () => {
  it("유효한 https 송금 링크를 통과시킨다", () => {
    expect(
      resolveKakaoPayUrl({
        holder: "김석진",
        bank: "○○은행",
        number: "000",
        kakaoPayUrl: "https://qr.kakaopay.com/example",
      })
    ).toEqual({ ok: true, url: "https://qr.kakaopay.com/example" });
  });

  it("비어 있거나 공백만 있으면 missing을 반환한다", () => {
    expect(
      resolveKakaoPayUrl({
        holder: "김석진",
        bank: "○○은행",
        number: "000",
        kakaoPayUrl: "  ",
      })
    ).toEqual({ ok: false, error: "MISSING_KAKAOPAY_URL" });
  });

  it("http(s)가 아니면 invalid을 반환한다", () => {
    expect(
      resolveKakaoPayUrl({
        holder: "김석진",
        bank: "○○은행",
        number: "000",
        kakaoPayUrl: "javascript:alert(1)",
      })
    ).toEqual({ ok: false, error: "INVALID_KAKAOPAY_URL" });
  });
});
