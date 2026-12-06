/**
 * 박자형 인트로:
 * 빈 화면(문만) → 이름 페이드 → 한 박자 쉼 → tagline 손글씨 → 1초 → 문 열림
 *
 * @type {{
 *   emptyHoldMs: number,
 *   beforeNamesMs: number,
 *   namesFadeMs: number,
 *   afterNamesGapMs: number,
 *   afterTaglineDoorMs: number,
 *   fallbackHoldMs: number,
 * }}
 */
export const DEFAULT_INTRO_SEQUENCE = {
  /** 준비 직후 아무것도 없는 빈 박자 */
  emptyHoldMs: 1100,
  /** 마크 표시 후 이름 페이드 시작 전(페인트용) */
  beforeNamesMs: 80,
  namesFadeMs: 900,
  /** 이름 끝난 뒤 tagline 전 쉼 */
  afterNamesGapMs: 650,
  afterTaglineDoorMs: 1000,
  fallbackHoldMs: 1600,
};

/**
 * @param {{ reducedMotion: boolean, hasTaglinePaths: boolean }} input
 * @returns {{
 *   emptyHoldMs: number,
 *   beforeNamesMs: number,
 *   namesFadeMs: number,
 *   afterNamesGapMs: number,
 *   afterTaglineDoorMs: number,
 *   skipHandwriteHold: boolean,
 * }}
 */
export const resolveIntroSequenceWaits = ({
  reducedMotion,
  hasTaglinePaths,
}) => {
  if (reducedMotion) {
    return {
      emptyHoldMs: 0,
      beforeNamesMs: 0,
      namesFadeMs: 0,
      afterNamesGapMs: 0,
      afterTaglineDoorMs: 0,
      skipHandwriteHold: true,
    };
  }

  return {
    emptyHoldMs: DEFAULT_INTRO_SEQUENCE.emptyHoldMs,
    beforeNamesMs: DEFAULT_INTRO_SEQUENCE.beforeNamesMs,
    namesFadeMs: DEFAULT_INTRO_SEQUENCE.namesFadeMs,
    afterNamesGapMs: DEFAULT_INTRO_SEQUENCE.afterNamesGapMs,
    afterTaglineDoorMs: hasTaglinePaths
      ? DEFAULT_INTRO_SEQUENCE.afterTaglineDoorMs
      : DEFAULT_INTRO_SEQUENCE.fallbackHoldMs,
    skipHandwriteHold: true,
  };
};
