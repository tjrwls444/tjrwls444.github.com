import { describe, expect, it } from "vitest";
import { shouldShowScrollTop } from "./scroll-top.js";

describe("shouldShowScrollTop", () => {
  it("임계값 이상이면 버튼을 보인다", () => {
    expect(shouldShowScrollTop(320, 280)).toBe(true);
  });

  it("임계값 미만이면 버튼을 숨긴다", () => {
    expect(shouldShowScrollTop(100, 280)).toBe(false);
  });

  it("임계값과 같으면 보인다", () => {
    expect(shouldShowScrollTop(280, 280)).toBe(true);
  });
});
