/**
 * @param {string} clientId
 * @returns {{ ok: true, url: string } | { ok: false, error: string }}
 */
export const buildNaverMapsScriptUrl = (clientId) => {
  const id = String(clientId ?? "").trim();
  if (!id) return { ok: false, error: "MISSING_CLIENT_ID" };

  return {
    ok: true,
    url: `https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${encodeURIComponent(id)}`,
  };
};

/**
 * @param {string} clientId
 * @returns {Promise<{ ok: true } | { ok: false, error: string }>}
 */
export const loadNaverMapsScript = (clientId) => {
  const built = buildNaverMapsScriptUrl(clientId);
  if (!built.ok) return Promise.resolve(built);

  const maps = /** @type {any} */ (globalThis).naver?.maps;
  if (maps) return Promise.resolve({ ok: true });

  const existing = document.querySelector("script[data-naver-maps]");
  if (existing) {
    return new Promise((resolve) => {
      existing.addEventListener("load", () => resolve({ ok: true }), { once: true });
      existing.addEventListener(
        "error",
        () => resolve({ ok: false, error: "SCRIPT_LOAD_FAILED" }),
        { once: true }
      );
    });
  }

  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = built.url;
    script.async = true;
    script.dataset.naverMaps = "true";
    script.onload = () => resolve({ ok: true });
    script.onerror = () => resolve({ ok: false, error: "SCRIPT_LOAD_FAILED" });
    document.head.appendChild(script);
  });
};

/**
 * @param {HTMLElement} container
 * @param {{ lat: number, lng: number, name: string }} venue
 * @returns {{ ok: true } | { ok: false, error: string }}
 */
export const createNaverWeddingMap = (container, venue) => {
  const naver = /** @type {any} */ (globalThis).naver;
  if (!naver?.maps) return { ok: false, error: "MAPS_NOT_READY" };
  if (![venue.lat, venue.lng].every((n) => typeof n === "number" && Number.isFinite(n))) {
    return { ok: false, error: "INVALID_COORDS" };
  }

  const position = new naver.maps.LatLng(venue.lat, venue.lng);
  const map = new naver.maps.Map(container, {
    center: position,
    zoom: 16,
    scaleControl: false,
    logoControl: true,
    mapDataControl: false,
  });

  const marker = new naver.maps.Marker({
    position,
    map,
  });

  const info = new naver.maps.InfoWindow({
    content: `<div class="naver-map-info">${venue.name}</div>`,
    borderWidth: 0,
    backgroundColor: "transparent",
    disableAnchor: false,
  });
  info.open(map, marker);

  return { ok: true };
};
