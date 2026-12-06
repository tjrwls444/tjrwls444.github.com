import { describe, expect, it } from "vitest";
import { buildNaverMapsScriptUrl } from "./naver-map.js";

describe("buildNaverMapsScriptUrl", () => {
  it("Client ID로 ncpKeyId 스크립트 URL을 만든다", () => {
    const result = buildNaverMapsScriptUrl("test-client-id");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.url).toContain("oapi.map.naver.com/openapi/v3/maps.js");
    expect(result.url).toContain("ncpKeyId=test-client-id");
  });

  it("Client ID가 비어 있으면 MISSING_CLIENT_ID를 반환한다", () => {
    expect(buildNaverMapsScriptUrl("  ")).toEqual({
      ok: false,
      error: "MISSING_CLIENT_ID",
    });
  });
});
