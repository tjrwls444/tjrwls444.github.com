/**
 * @typedef {{ thumb: string, src: string }} GalleryItem
 */

/**
 * @param {GalleryItem[]} items
 * @returns {{ thumbs: string[], originals: string[] }}
 */
export const collectGalleryUrls = (items) => ({
  thumbs: (Array.isArray(items) ? items : []).map((item) => item.thumb),
  originals: (Array.isArray(items) ? items : []).map((item) => item.src),
});

/**
 * @param {string[]} urls
 * @returns {string[]}
 */
export const uniqueUrls = (urls) =>
  [...new Set((Array.isArray(urls) ? urls : []).map((url) => String(url ?? "").trim()).filter(Boolean))];

/**
 * @param {string} url
 * @returns {Promise<{ ok: boolean, url: string }>}
 */
export const prefetchImage = (url) =>
  new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve({ ok: true, url });
    img.onerror = () => resolve({ ok: false, url });
    img.src = url;
  });

/**
 * 동시성 제한으로 이미지를 백그라운드 프리페치한다.
 * @param {string[]} urls
 * @param {number} [concurrency=3]
 * @returns {Promise<void>}
 */
export const prefetchImages = async (urls, concurrency = 3) => {
  const list = uniqueUrls(urls);
  const limit = Math.max(1, Number(concurrency) || 1);
  let cursor = 0;

  const worker = async () => {
    while (cursor < list.length) {
      const index = cursor;
      cursor += 1;
      await prefetchImage(list[index]);
    }
  };

  await Promise.all(
    Array.from({ length: Math.min(limit, list.length) }, () => worker())
  );
};
