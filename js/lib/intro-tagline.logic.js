/**
 * @typedef {{ ok: true, value: string } | { ok: false, error: string }} SvgMarkupResult
 */

/**
 * @param {unknown} config
 * @returns {string}
 */
export const resolveIntroTaglineSvgSrc = (config) => {
  if (!config || typeof config !== "object") return "";
  const src = /** @type {{ introTaglineSvg?: unknown }} */ (config)
    .introTaglineSvg;
  return typeof src === "string" ? src.trim() : "";
};

/**
 * @param {unknown} text
 * @returns {string}
 */
export const normalizeIntroTaglineAria = (text) => {
  const value = String(text ?? "");
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join(" ");
};

/**
 * @param {unknown} raw
 * @returns {SvgMarkupResult}
 */
export const extractIntroTaglineSvgMarkup = (raw) => {
  const text = String(raw ?? "").trim();
  const match = text.match(/<svg\b[\s\S]*<\/svg>/i);
  if (!match) return { ok: false, error: "svg-not-found" };
  return { ok: true, value: match[0] };
};

/**
 * @param {{ src: string, hasMount: boolean }} input
 * @returns {boolean}
 */
export const canMountIntroTaglineSvg = ({ src, hasMount }) =>
  Boolean(src) && Boolean(hasMount);
