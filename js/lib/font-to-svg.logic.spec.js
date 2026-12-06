import { describe, expect, it } from "vitest";
import {
  isValidPathData,
  splitSvgTextLines,
  buildSvgDocument,
} from "./font-to-svg.logic.js";

describe("splitSvgTextLines", () => {
  it("줄바꿈으로 라인을 나눈다", () => {
    expect(
      splitSvgTextLines("서로의 가장 좋은 친구로,\n평생을 함께하려 합니다.")
    ).toEqual([
      "서로의 가장 좋은 친구로,",
      "평생을 함께하려 합니다.",
    ]);
  });

  it("빈 값은 빈 한 줄로 취급한다", () => {
    expect(splitSvgTextLines("")).toEqual([""]);
  });
});

describe("isValidPathData", () => {
  it("정상 path만 통과시킨다", () => {
    expect(isValidPathData("M10 20 L30 40")).toBe(true);
    expect(isValidPathData("M10 20 QNaN 1 2 3")).toBe(false);
    expect(isValidPathData("")).toBe(false);
  });
});

describe("buildSvgDocument", () => {
  it("path 목록으로 SVG 문서를 만든다", () => {
    const svg = buildSvgDocument({
      width: 400,
      height: 120,
      paths: ["M10 20 L30 40", "M50 60 L70 80"],
    });
    expect(svg).toContain('viewBox="0 0 400 120"');
    expect(svg).toContain('<path d="M10 20 L30 40"/>');
    expect(svg).toContain('<path d="M50 60 L70 80"/>');
  });
});
