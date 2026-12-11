import { describe, expect, it } from "vitest";

import { dropMissingMaxRes, youtubeThumbnailUrl } from "./youtube-thumbnail";

const maxRes = "https://i.ytimg.com/vi/abc/maxresdefault.jpg";
const hq = "https://i.ytimg.com/vi/abc/hqdefault.jpg";

function image(currentSrc: string, naturalWidth: number, complete = true) {
  return { complete, currentSrc, naturalWidth, src: currentSrc };
}

describe("youtubeThumbnailUrl", () => {
  it("points at the max-res thumbnail", () => {
    expect(youtubeThumbnailUrl("abc")).toBe(maxRes);
  });
});

describe("dropMissingMaxRes", () => {
  it("falls back to the hq thumbnail when YouTube serves the placeholder", () => {
    const img = image(maxRes, 120);
    dropMissingMaxRes(img);
    expect(img.src).toBe(hq);
  });

  it("falls back to the hq thumbnail when the max-res one fails to load", () => {
    const img = image(maxRes, 0);
    dropMissingMaxRes(img);
    expect(img.src).toBe(hq);
  });

  it("keeps a loaded max-res thumbnail", () => {
    const img = image(maxRes, 1280);
    dropMissingMaxRes(img);
    expect(img.src).toBe(maxRes);
  });

  it("waits while the image is still loading", () => {
    const img = image(maxRes, 0, false);
    dropMissingMaxRes(img);
    expect(img.src).toBe(maxRes);
  });

  it("leaves the hq fallback alone even when it is missing too", () => {
    const img = image(hq, 120);
    dropMissingMaxRes(img);
    expect(img.src).toBe(hq);
  });
});
