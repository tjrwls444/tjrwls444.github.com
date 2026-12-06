import { describe, expect, it } from "vitest";
import {
  buildHandwritePlan,
  buildPathStrokePrepare,
  buildPathDrawnFill,
  resolveHandwriteHoldMs,
  DEFAULT_HANDWRITE,
} from "./intro-handwrite.logic.js";

describe("buildHandwritePlan", () => {
  it("path 길이 비율로 duration을 두고 순차 delay를 만든다", () => {
    const plan = buildHandwritePlan([100, 200, 50], {
      staggerMs: 100,
      minDurationMs: 100,
      maxDurationMs: 300,
      fillMs: 200,
    });

    expect(plan.steps).toHaveLength(3);
    expect(plan.steps[0]).toMatchObject({
      delayMs: 0,
      durationMs: 200,
      fillDelayMs: 200,
    });
    expect(plan.steps[1]).toMatchObject({
      delayMs: 100,
      durationMs: 300,
    });
    expect(plan.steps[2].delayMs).toBe(200);
    expect(plan.totalMs).toBeGreaterThan(0);
    expect(plan.totalMs).toBe(
      Math.max(
        ...plan.steps.map((step) => step.fillDelayMs + step.fillMs)
      )
    );
  });

  it("빈 목록이면 totalMs 0이다", () => {
    expect(buildHandwritePlan([]).totalMs).toBe(0);
    expect(buildHandwritePlan([]).steps).toEqual([]);
  });
});

describe("buildPathStrokePrepare", () => {
  it("획을 숨긴 stroke 준비 스타일을 만든다", () => {
    expect(buildPathStrokePrepare(123.4, 1.35)).toEqual({
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.35",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      strokeDasharray: "123.4",
      strokeDashoffset: "123.4",
      opacity: "1",
    });
  });
});

describe("buildPathDrawnFill", () => {
  it("획이 끝난 뒤 fill 상태 스타일을 만든다", () => {
    expect(buildPathDrawnFill()).toEqual({
      fill: "currentColor",
      stroke: "none",
      strokeDasharray: "none",
      strokeDashoffset: "0",
    });
  });
});

describe("resolveHandwriteHoldMs", () => {
  it("reduced motion이면 0을 반환한다", () => {
    expect(
      resolveHandwriteHoldMs({
        totalMs: 2400,
        reducedMotion: true,
        tailMs: 400,
      })
    ).toBe(0);
  });

  it("애니메이션 총 시간 + 여유 시간을 반환한다", () => {
    expect(
      resolveHandwriteHoldMs({
        totalMs: 2400,
        reducedMotion: false,
        tailMs: 400,
      })
    ).toBe(2800);
  });

  it("플랜이 없으면 기본 인트로 홀드 시간을 쓴다", () => {
    expect(
      resolveHandwriteHoldMs({
        totalMs: 0,
        reducedMotion: false,
        tailMs: 400,
        fallbackMs: 1600,
      })
    ).toBe(1600);
  });
});

describe("DEFAULT_HANDWRITE", () => {
  it("살롱 톤에 맞는 기본 타이밍을 가진다", () => {
    expect(DEFAULT_HANDWRITE.staggerMs).toBeGreaterThan(0);
    expect(DEFAULT_HANDWRITE.minDurationMs).toBeLessThan(
      DEFAULT_HANDWRITE.maxDurationMs
    );
  });
});
