/**
 * @typedef {{ ok: true, dateLine: string, weekday: string, timeLine: string }} FormatOk
 * @typedef {{ ok: false, error: string }} FormatErr
 * @typedef {FormatOk | FormatErr} FormatResult
 * @typedef {{ ok: true, value: string } | { ok: false, error: string }} EnglishDateResult
 */

/**
 * @param {string} iso
 * @returns {Date | null}
 */
const parseDate = (iso) => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
};

/**
 * @param {string} iso
 * @returns {FormatResult}
 */
export const formatKoreanDateTime = (iso) => {
  const date = parseDate(iso);
  if (!date) return { ok: false, error: "INVALID_DATE" };

  const dateLine = new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Seoul",
  }).format(date);

  const weekday = new Intl.DateTimeFormat("ko-KR", {
    weekday: "long",
    timeZone: "Asia/Seoul",
  }).format(date);

  const timeLine = new Intl.DateTimeFormat("ko-KR", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Seoul",
  }).format(date);

  return { ok: true, dateLine, weekday, timeLine };
};

/**
 * 커버용 영문 날짜 (예: October 5, 2026)
 * @param {string} iso
 * @returns {EnglishDateResult}
 */
export const formatEnglishDate = (iso) => {
  const date = parseDate(iso);
  if (!date) return { ok: false, error: "INVALID_DATE" };

  const value = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "Asia/Seoul",
  }).format(date);

  return { ok: true, value };
};
