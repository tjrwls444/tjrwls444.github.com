/**
 * @param {number} completed
 * @param {number} total
 * @returns {number} 0~100
 */
export const calcLoadProgress = (completed, total) => {
  if (Number(total) <= 0) return 100;
  const ratio = Number(completed) / Number(total);
  return Math.min(100, Math.max(0, Math.round(ratio * 100)));
};
