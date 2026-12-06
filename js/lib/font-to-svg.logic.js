/**
 * @param {unknown} text
 * @returns {string[]}
 */
export const splitSvgTextLines = (text) => {
  const value = String(text ?? "");
  if (!value) return [""];
  return value.split("\n");
};

/**
 * @param {string} pathData
 * @returns {boolean}
 */
export const isValidPathData = (pathData) => {
  const value = String(pathData ?? "").trim();
  if (!value) return false;
  if (/nan/i.test(value)) return false;
  return /[Mm]/.test(value);
};

/**
 * @param {{
 *   width: number,
 *   height: number,
 *   paths: string[],
 * }} input
 * @returns {string}
 */
export const buildSvgDocument = ({ width, height, paths }) => {
  const body = paths.map((d) => `  <path d="${d}"/>`).join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" fill="currentColor" data-intro-tagline="true">
${body}
</svg>`;
};

/**
 * @param {number[]} widths
 * @param {number} paddingX
 * @returns {number}
 */
export const resolveSvgWidth = (widths, paddingX) => {
  const max = Math.max(0, ...widths.map((value) => Number(value) || 0));
  return Math.ceil(max + paddingX);
};
