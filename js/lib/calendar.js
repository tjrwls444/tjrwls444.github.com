/**
 * @typedef {{ ok: true, year: number, month: number, day: number }} YmdOk
 * @typedef {{ ok: false, error: string }} YmdErr
 * @typedef {YmdOk | YmdErr} YmdResult
 * @typedef {{ day: number, inMonth: boolean, isCeremony: boolean }} CalendarCell
 * @typedef {{ ok: true, year: number, month: number, cells: CalendarCell[] }} GridOk
 * @typedef {{ ok: false, error: string }} GridErr
 * @typedef {GridOk | GridErr} GridResult
 */

/**
 * @param {string} iso
 * @returns {YmdResult}
 */
export const getSeoulYmd = (iso) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return { ok: false, error: "INVALID_DATE" };
  }

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = Number(parts.find((p) => p.type === "year")?.value);
  const month = Number(parts.find((p) => p.type === "month")?.value);
  const day = Number(parts.find((p) => p.type === "day")?.value);

  if (![year, month, day].every(Number.isFinite)) {
    return { ok: false, error: "INVALID_DATE" };
  }

  return { ok: true, year, month, day };
};

/**
 * @param {number} year
 * @param {number} month
 * @returns {number}
 */
const daysInMonth = (year, month) => new Date(year, month, 0).getDate();

/**
 * @param {number} year
 * @param {number} month
 * @returns {number} 0=Sun … 6=Sat
 */
const startWeekday = (year, month) => new Date(year, month - 1, 1).getDay();

/**
 * @param {string} ceremonyIso
 * @returns {GridResult}
 */
export const buildMonthGrid = (ceremonyIso) => {
  const ymd = getSeoulYmd(ceremonyIso);
  if (!ymd.ok) return ymd;

  const { year, month, day } = ymd;
  const total = daysInMonth(year, month);
  const offset = startWeekday(year, month);
  const prevTotal = daysInMonth(year, month === 1 ? 12 : month - 1);

  /** @type {CalendarCell[]} */
  const cells = Array.from({ length: 42 }, (_, index) => {
    if (index < offset) {
      return {
        day: prevTotal - offset + index + 1,
        inMonth: false,
        isCeremony: false,
      };
    }

    const current = index - offset + 1;
    if (current <= total) {
      return {
        day: current,
        inMonth: true,
        isCeremony: current === day,
      };
    }

    return {
      day: current - total,
      inMonth: false,
      isCeremony: false,
    };
  });

  return { ok: true, year, month, cells };
};
