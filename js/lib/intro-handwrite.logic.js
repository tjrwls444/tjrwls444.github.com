/**
 * @typedef {{
 *   index: number,
 *   length: number,
 *   delayMs: number,
 *   durationMs: number,
 *   fillDelayMs: number,
 *   fillMs: number,
 * }} HandwriteStep
 *
 * @typedef {{ steps: HandwriteStep[], totalMs: number }} HandwritePlan
 */

/** @type {{ staggerMs: number, minDurationMs: number, maxDurationMs: number, fillMs: number, strokeWidth: number, tailMs: number }} */
export const DEFAULT_HANDWRITE = {
  staggerMs: 88,
  minDurationMs: 160,
  maxDurationMs: 340,
  fillMs: 220,
  /** CSS vector-effect:non-scaling-stroke 기준 px에 가깝게 */
  strokeWidth: 1.35,
  tailMs: 380,
};

/**
 * @param {number} length
 * @param {number} maxLength
 * @param {{ minDurationMs: number, maxDurationMs: number }} opts
 * @returns {number}
 */
export const resolveStrokeDurationMs = (length, maxLength, opts) => {
  const safeMax = Math.max(maxLength, 1);
  const ratio = Math.min(1, Math.max(0, length / safeMax));
  const span = opts.maxDurationMs - opts.minDurationMs;
  return Math.round(opts.minDurationMs + ratio * span);
};

/**
 * @param {number[]} lengths
 * @param {Partial<typeof DEFAULT_HANDWRITE>} [options]
 * @returns {HandwritePlan}
 */
export const buildHandwritePlan = (lengths, options = {}) => {
  const staggerMs = options.staggerMs ?? DEFAULT_HANDWRITE.staggerMs;
  const minDurationMs =
    options.minDurationMs ?? DEFAULT_HANDWRITE.minDurationMs;
  const maxDurationMs =
    options.maxDurationMs ?? DEFAULT_HANDWRITE.maxDurationMs;
  const fillMs = options.fillMs ?? DEFAULT_HANDWRITE.fillMs;
  const list = Array.isArray(lengths) ? lengths : [];
  if (list.length === 0) return { steps: [], totalMs: 0 };

  const maxLength = Math.max(...list.map((value) => Number(value) || 0), 1);
  const steps = list.map((rawLength, index) => {
    const length = Math.max(0, Number(rawLength) || 0);
    const delayMs = index * staggerMs;
    const durationMs = resolveStrokeDurationMs(length, maxLength, {
      minDurationMs,
      maxDurationMs,
    });
    return {
      index,
      length,
      delayMs,
      durationMs,
      fillDelayMs: delayMs + durationMs,
      fillMs,
    };
  });

  const totalMs = steps.reduce(
    (max, step) => Math.max(max, step.fillDelayMs + step.fillMs),
    0
  );
  return { steps, totalMs };
};

/**
 * @param {number} length
 * @param {number} strokeWidth
 * @returns {Record<string, string>}
 */
export const buildPathStrokePrepare = (length, strokeWidth) => {
  const dash = String(length);
  return {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: String(strokeWidth),
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeDasharray: dash,
    strokeDashoffset: dash,
    opacity: "1",
  };
};

/**
 * @returns {Record<string, string>}
 */
export const buildPathDrawnFill = () => ({
  fill: "currentColor",
  stroke: "none",
  strokeDasharray: "none",
  strokeDashoffset: "0",
});

/**
 * @param {{
 *   totalMs: number,
 *   reducedMotion: boolean,
 *   tailMs?: number,
 *   fallbackMs?: number,
 * }} input
 * @returns {number}
 */
export const resolveHandwriteHoldMs = ({
  totalMs,
  reducedMotion,
  tailMs = DEFAULT_HANDWRITE.tailMs,
  fallbackMs = 1600,
}) => {
  if (reducedMotion) return 0;
  if (!(totalMs > 0)) return fallbackMs;
  return totalMs + tailMs;
};
