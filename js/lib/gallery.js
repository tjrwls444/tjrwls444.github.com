/**
 * @typedef {{ thumb: string, src: string }} GalleryItem
 * @typedef {string | { thumb?: string, src?: string }} GalleryInput
 */

/**
 * @param {GalleryInput} item
 * @returns {GalleryItem | null}
 */
export const normalizeGalleryItem = (item) => {
  if (typeof item === "string") {
    const path = item.trim();
    if (!path) return null;
    return { thumb: path, src: path };
  }

  if (!item || typeof item !== "object") return null;
  const thumb = String(item.thumb ?? item.src ?? "").trim();
  const src = String(item.src ?? item.thumb ?? "").trim();
  if (!thumb && !src) return null;
  return { thumb: thumb || src, src: src || thumb };
};

/**
 * @param {GalleryInput[]} items
 * @returns {GalleryItem[]}
 */
export const normalizeGallery = (items) =>
  (Array.isArray(items) ? items : [])
    .map(normalizeGalleryItem)
    .filter((item) => item !== null);

/**
 * @param {number} index
 * @param {number} length
 * @param {1 | -1} delta
 * @returns {number}
 */
export const shiftGalleryIndex = (index, length, delta) => {
  if (length <= 0) return 0;
  return (Number(index) + Number(delta) + length) % length;
};

/**
 * 미리보기 구간만 즉시 로드, 더보기 후에 나머지 thumb 로드
 * @param {number} index
 * @param {number} previewCount
 * @param {boolean} expanded
 * @returns {boolean}
 */
export const shouldLoadGalleryThumb = (index, previewCount, expanded) =>
  Boolean(expanded) || Number(index) < Number(previewCount);
