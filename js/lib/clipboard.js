/**
 * @typedef {{ ok: true, value: string }} CopyOk
 * @typedef {{ ok: false, error: string }} CopyErr
 * @typedef {CopyOk | CopyErr} CopyResult
 * @typedef {{ clipboard?: { writeText: (text: string) => Promise<void> } }} CopyDeps
 */

/**
 * @param {string} text
 * @param {CopyDeps} [deps]
 * @returns {Promise<CopyResult>}
 */
export const copyText = async (text, deps = {}) => {
  const value = String(text ?? "").trim();
  if (!value) {
    return { ok: false, error: "INVALID_TEXT" };
  }

  const clipboard = deps.clipboard ?? globalThis.navigator?.clipboard;
  if (!clipboard?.writeText) {
    return { ok: false, error: "COPY_FAILED" };
  }

  try {
    await clipboard.writeText(value);
    return { ok: true, value };
  } catch {
    return { ok: false, error: "COPY_FAILED" };
  }
};
