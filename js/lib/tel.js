/**
 * @param {string} phone
 * @returns {{ ok: true, href: string } | { ok: false, error: string }}
 */
export const toTelHref = (phone) => {
  const digits = String(phone ?? "").replace(/\D/g, "");
  if (digits.length < 8) {
    return { ok: false, error: "INVALID_PHONE" };
  }
  return { ok: true, href: `tel:${digits}` };
};
