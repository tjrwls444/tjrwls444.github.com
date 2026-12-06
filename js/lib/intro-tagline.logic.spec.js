import { describe, expect, it } from "vitest";
import {
  normalizeIntroTaglineAria,
  resolveIntroTaglineSvgSrc,
  extractIntroTaglineSvgMarkup,
  canMountIntroTaglineSvg,
} from "./intro-tagline.logic.js";

describe("resolveIntroTaglineSvgSrc", () => {
  it("설정에 있는 SVG 경로를 그대로 반환한다", () => {
    expect(
      resolveIntroTaglineSvgSrc({
        introTaglineSvg: "/images/intro-tagline.svg",
      })
    ).toBe("/images/intro-tagline.svg");
  });

  it("경로가 없으면 빈 문자열을 반환한다", () => {
    expect(resolveIntroTaglineSvgSrc({})).toBe("");
    expect(resolveIntroTaglineSvgSrc(null)).toBe("");
  });
});

describe("normalizeIntroTaglineAria", () => {
  it("줄바꿈을 공백으로 바꿔 스크린리더용 문구를 만든다", () => {
    expect(
      normalizeIntroTaglineAria("서로의 가장 좋은 친구로,\n평생을 함께하려 합니다.")
    ).toBe("서로의 가장 좋은 친구로, 평생을 함께하려 합니다.");
  });

  it("빈 값은 빈 문자열로 정규화한다", () => {
    expect(normalizeIntroTaglineAria("")).toBe("");
    expect(normalizeIntroTaglineAria(null)).toBe("");
  });
});

describe("extractIntroTaglineSvgMarkup", () => {
  it("SVG 루트만 추출한다", () => {
    const raw = `<?xml version="1.0"?>\n<svg xmlns="http://www.w3.org/2000/svg" data-intro-tagline="true"><path d="M1 1"/></svg>`;
    const markup = extractIntroTaglineSvgMarkup(raw);
    expect(markup.ok).toBe(true);
    if (!markup.ok) return;
    expect(markup.value.startsWith("<svg")).toBe(true);
    expect(markup.value).toContain('data-intro-tagline="true"');
    expect(markup.value).not.toContain("<?xml");
  });

  it("SVG가 아니면 실패 Result를 반환한다", () => {
    const markup = extractIntroTaglineSvgMarkup("<div>nope</div>");
    expect(markup.ok).toBe(false);
  });
});

describe("canMountIntroTaglineSvg", () => {
  it("경로와 마운트 노드가 있을 때만 true다", () => {
    expect(
      canMountIntroTaglineSvg({
        src: "/images/intro-tagline.svg",
        hasMount: true,
      })
    ).toBe(true);
    expect(
      canMountIntroTaglineSvg({
        src: "",
        hasMount: true,
      })
    ).toBe(false);
    expect(
      canMountIntroTaglineSvg({
        src: "/images/intro-tagline.svg",
        hasMount: false,
      })
    ).toBe(false);
  });
});
