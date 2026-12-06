import { describe, expect, it } from "vitest";
import {
  collectGalleryUrls,
  uniqueUrls,
} from "./gallery-prefetch.js";

describe("collectGalleryUrls", () => {
  it("thumb와 src URL 목록을 순서대로 모은다", () => {
    expect(
      collectGalleryUrls([
        { thumb: "/t/1.jpg", src: "/f/1.jpg" },
        { thumb: "/t/2.jpg", src: "/f/2.jpg" },
      ])
    ).toEqual({
      thumbs: ["/t/1.jpg", "/t/2.jpg"],
      originals: ["/f/1.jpg", "/f/2.jpg"],
    });
  });
});

describe("uniqueUrls", () => {
  it("빈 값과 중복을 제거한다", () => {
    expect(uniqueUrls(["/a.jpg", "", "/a.jpg", "/b.jpg"])).toEqual([
      "/a.jpg",
      "/b.jpg",
    ]);
  });
});
