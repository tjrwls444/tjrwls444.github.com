/**
 * @typedef {{ ok: true, days: number, hours: number, minutes: number, seconds: number, isPast: boolean }} CountdownOk
 * @typedef {{ ok: false, error: string }} CountdownErr
 * @typedef {CountdownOk | CountdownErr} CountdownResult
 */

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = 60 * MS_PER_SECOND;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;

/**
 * @param {string} targetIso
 * @param {Date} [now]
 * @returns {CountdownResult}
 */
export const calcCountdown = (targetIso, now = new Date()) => {
  const targetMs = Date.parse(targetIso);
  if (Number.isNaN(targetMs)) {
    return { ok: false, error: "INVALID_DATE" };
  }

  const diff = targetMs - now.getTime();
  if (diff <= 0) {
    return { ok: true, days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }

  return {
    ok: true,
    days: Math.floor(diff / MS_PER_DAY),
    hours: Math.floor((diff % MS_PER_DAY) / MS_PER_HOUR),
    minutes: Math.floor((diff % MS_PER_HOUR) / MS_PER_MINUTE),
    seconds: Math.floor((diff % MS_PER_MINUTE) / MS_PER_SECOND),
    isPast: false,
  };
};
