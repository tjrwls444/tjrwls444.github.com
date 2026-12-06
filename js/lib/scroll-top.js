/**
 * @param {number} scrollY
 * @param {number} [threshold=280]
 * @returns {boolean}
 */
export const shouldShowScrollTop = (scrollY, threshold = 280) =>
  Number(scrollY) >= Number(threshold);
