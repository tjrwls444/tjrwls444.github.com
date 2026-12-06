/**
 * @param {number} lat
 * @param {number} lng
 * @returns {boolean}
 */
const isValidCoords = (lat, lng) =>
  [lat, lng].every((n) => typeof n === "number" && Number.isFinite(n));

/**
 * OSM 정적 지도 이미지 URL (iframe 하단 문구 없음)
 * @param {number} lat
 * @param {number} lng
 * @param {number} [zoom]
 * @returns {{ ok: true, url: string } | { ok: false, error: string }}
 */
export const buildStaticMapUrl = (lat, lng, zoom = 16) => {
  if (!isValidCoords(lat, lng)) {
    return { ok: false, error: "INVALID_COORDS" };
  }

  const url =
    "https://staticmap.openstreetmap.de/staticmap.php" +
    `?center=${lat},${lng}` +
    `&zoom=${zoom}` +
    "&size=640x480" +
    "&maptype=mapnik" +
    `&markers=${lat},${lng},lightblue1`;

  return { ok: true, url };
};

/**
 * @deprecated iframe용 — 호환용으로 유지
 * @param {number} lat
 * @param {number} lng
 * @param {number} [delta]
 */
export const buildOsmEmbedUrl = (lat, lng, delta = 0.01) => {
  if (!isValidCoords(lat, lng)) {
    return { ok: false, error: "INVALID_COORDS" };
  }

  const left = lng - delta;
  const right = lng + delta;
  const top = lat + delta;
  const bottom = lat - delta;
  const bbox = [left, bottom, right, top].join("%2C");
  const url =
    `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}` +
    `&layer=mapnik&marker=${lat}%2C${lng}`;

  return { ok: true, url };
};
