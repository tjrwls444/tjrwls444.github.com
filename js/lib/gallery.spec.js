import { describe, expect, it } from "vitest";
import {
  normalizeGallery,
  normalizeGalleryItem,
  shiftGalleryIndex,
  shouldLoadGalleryThumb,
} from "./gallery.js";

describe("normalizeGalleryItem", () => {
  it("문자열이면 thumb와 src를 동일 경로로 둔다", () => {
    expect(normalizeGalleryItem("/images/gallery/01.jpg")).toEqual({
      thumb: "/images/gallery/01.jpg",
      src: "/images/gallery/01.jpg",
    });
  });

  it("객체면 thumb/src를 분리한다", () => {
    expect(
      normalizeGalleryItem({
        thumb: "/images/gallery/thumbs/01.jpg",
        src: "/images/gallery/01.jpg",
      })
    ).toEqual({
      thumb: "/images/gallery/thumbs/01.jpg",
      src: "/images/gallery/01.jpg",
    });
  });

  it("thumb만 있으면 src도 thumb로 채운다", () => {
    expect(
      normalizeGalleryItem({ thumb: "/images/gallery/thumbs/01.jpg" })
    ).toEqual({
      thumb: "/images/gallery/thumbs/01.jpg",
      src: "/images/gallery/thumbs/01.jpg",
    });
  });
});

describe("normalizeGallery", () => {
  it("목록을 정규화된 항목 배열로 변환한다", () => {
    expect(
      normalizeGallery([
        "/images/gallery/01.jpg",
        { thumb: "/t/2.jpg", src: "/f/2.jpg" },
      ])
    ).toEqual([
      { thumb: "/images/gallery/01.jpg", src: "/images/gallery/01.jpg" },
      { thumb: "/t/2.jpg", src: "/f/2.jpg" },
    ]);
  });
});

describe("shiftGalleryIndex", () => {
  it("다음 인덱스로 이동한다", () => {
    expect(shiftGalleryIndex(0, 3, 1)).toBe(1);
  });

  it("마지막에서 다음이면 처음으로 순환한다", () => {
    expect(shiftGalleryIndex(2, 3, 1)).toBe(0);
  });

  it("처음에서 이전이면 마지막으로 순환한다", () => {
    expect(shiftGalleryIndex(0, 3, -1)).toBe(2);
  });

  it("길이가 0이면 0을 반환한다", () => {
    expect(shiftGalleryIndex(0, 0, 1)).toBe(0);
  });
});

describe("shouldLoadGalleryThumb", () => {
  it("미리보기 개수 미만만 즉시 로드한다", () => {
    expect(shouldLoadGalleryThumb(0, 6, false)).toBe(true);
    expect(shouldLoadGalleryThumb(5, 6, false)).toBe(true);
    expect(shouldLoadGalleryThumb(6, 6, false)).toBe(false);
  });

  it("더보기 후에는 모두 로드한다", () => {
    expect(shouldLoadGalleryThumb(23, 6, true)).toBe(true);
  });
});
