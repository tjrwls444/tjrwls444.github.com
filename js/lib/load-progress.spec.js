import { describe, expect, it } from "vitest";
import { calcLoadProgress } from "./load-progress.js";

describe("calcLoadProgress", () => {
  it("완료 비율을 0~100 퍼센트로 만든다", () => {
    expect(calcLoadProgress(1, 2)).toBe(50);
    expect(calcLoadProgress(2, 2)).toBe(100);
  });

  it("전체가 0이면 100으로 본다", () => {
    expect(calcLoadProgress(0, 0)).toBe(100);
  });

  it("범위를 넘지 않는다", () => {
    expect(calcLoadProgress(5, 2)).toBe(100);
    expect(calcLoadProgress(-1, 2)).toBe(0);
  });
});
