import { describe, expect, it } from "vitest";
import {
  DEFAULT_INTRO_SEQUENCE,
  resolveIntroSequenceWaits,
} from "./intro-sequence.logic.js";

describe("resolveIntroSequenceWaits", () => {
  it("빈 화면 → 이름 → 쉼 → 태그라인 → 문 열림 대기를 계산한다", () => {
    expect(
      resolveIntroSequenceWaits({
        reducedMotion: false,
        hasTaglinePaths: true,
      })
    ).toEqual({
      emptyHoldMs: DEFAULT_INTRO_SEQUENCE.emptyHoldMs,
      beforeNamesMs: DEFAULT_INTRO_SEQUENCE.beforeNamesMs,
      namesFadeMs: DEFAULT_INTRO_SEQUENCE.namesFadeMs,
      afterNamesGapMs: DEFAULT_INTRO_SEQUENCE.afterNamesGapMs,
      afterTaglineDoorMs: DEFAULT_INTRO_SEQUENCE.afterTaglineDoorMs,
      skipHandwriteHold: true,
    });
  });

  it("빈 화면과 이름 사이·이름과 태그라인 사이에 명확한 쉼이 있다", () => {
    const waits = resolveIntroSequenceWaits({
      reducedMotion: false,
      hasTaglinePaths: true,
    });
    expect(waits.emptyHoldMs).toBeGreaterThanOrEqual(800);
    expect(waits.afterNamesGapMs).toBeGreaterThanOrEqual(500);
  });

  it("reduced motion이면 모든 대기를 0으로 둔다", () => {
    expect(
      resolveIntroSequenceWaits({
        reducedMotion: true,
        hasTaglinePaths: true,
      })
    ).toEqual({
      emptyHoldMs: 0,
      beforeNamesMs: 0,
      namesFadeMs: 0,
      afterNamesGapMs: 0,
      afterTaglineDoorMs: 0,
      skipHandwriteHold: true,
    });
  });

  it("태그라인 SVG가 없으면 폴백 홀드를 쓴다", () => {
    const waits = resolveIntroSequenceWaits({
      reducedMotion: false,
      hasTaglinePaths: false,
    });
    expect(waits.afterTaglineDoorMs).toBe(
      DEFAULT_INTRO_SEQUENCE.fallbackHoldMs
    );
  });
});
