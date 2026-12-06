import { describe, expect, it } from "vitest";
import { buildOsmEmbedUrl, buildStaticMapUrl } from "./map-embed.js";

describe("buildStaticMapUrl", () => {
  it("위경도로 정적 지도 이미지 URL을 만든다", () => {
    const result = buildStaticMapUrl(37.48192, 126.79847, 16);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.url).toContain("staticmap.openstreetmap.de");
    expect(result.url).toContain("center=37.48192,126.79847");
    expect(result.url).toContain("markers=37.48192,126.79847");
  });

  it("잘못된 좌표면 INVALID_COORDS를 반환한다", () => {
    expect(buildStaticMapUrl(NaN, 126)).toEqual({
      ok: false,
      error: "INVALID_COORDS",
    });
  });
});

describe("buildOsmEmbedUrl", () => {
  it("위경도로 OSM embed URL을 만든다", () => {
    const result = buildOsmEmbedUrl(37.48192, 126.79847, 0.01);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.url).toContain("openstreetmap.org/export/embed.html");
    expect(result.url).toContain("marker=37.48192%2C126.79847");
  });
});
