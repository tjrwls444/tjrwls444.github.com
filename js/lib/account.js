/**
 * @typedef {{
 *   bank: string,
 *   holder: string,
 *   number: string,
 *   relation?: string,
 *   kakaoPayUrl?: string
 * }} Account
 */

/**
 * @param {Account} account
 * @returns {string}
 */
export const formatAccountTitle = (account) =>
  [account.relation, account.holder]
    .map((part) => String(part ?? "").trim())
    .filter(Boolean)
    .join(" ");

/**
 * @param {Account} account
 * @returns {string}
 */
export const formatAccountDetail = (account) =>
  `${String(account.bank ?? "").trim()} ${String(account.number ?? "").trim()}`.trim();

/**
 * @param {Account} account
 * @returns {{ ok: true, url: string } | { ok: false, error: string }}
 */
export const resolveKakaoPayUrl = (account) => {
  const url = String(account.kakaoPayUrl ?? "").trim();
  if (!url) return { ok: false, error: "MISSING_KAKAOPAY_URL" };
  if (!/^https?:\/\//i.test(url)) {
    return { ok: false, error: "INVALID_KAKAOPAY_URL" };
  }
  return { ok: true, url };
};
