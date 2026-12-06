import { describe, expect, it, vi, beforeEach } from "vitest";
import { copyText } from "./clipboard.js";

describe("copyText", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("클립보드 API 성공 시 ok true를 반환한다", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const result = await copyText("123-45-6789", {
      clipboard: { writeText },
    });

    expect(writeText).toHaveBeenCalledWith("123-45-6789");
    expect(result).toEqual({ ok: true, value: "123-45-6789" });
  });

  it("빈 문자열이면 INVALID_TEXT를 반환한다", async () => {
    const result = await copyText("  ", {
      clipboard: { writeText: vi.fn() },
    });

    expect(result).toEqual({ ok: false, error: "INVALID_TEXT" });
  });

  it("클립보드 API 실패 시 COPY_FAILED를 반환한다", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("denied"));
    const result = await copyText("hello", {
      clipboard: { writeText },
    });

    expect(result).toEqual({ ok: false, error: "COPY_FAILED" });
  });
});
