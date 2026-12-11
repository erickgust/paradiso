import { describe, expect, it } from "vitest";
import { tmdbImageUrl, tmdbPosterSrcSet } from "./tmdb-image";

describe("tmdbImageUrl", () => {
  it("builds the url of an image at a tmdb size", () => {
    expect(tmdbImageUrl("w185", "/abc.jpg")).toBe("https://image.tmdb.org/t/p/w185/abc.jpg");
  });
});

describe("tmdbPosterSrcSet", () => {
  it("offers the poster widths a card can use", () => {
    expect(tmdbPosterSrcSet("/abc.jpg")).toBe(
      "https://image.tmdb.org/t/p/w220_and_h330_bestv2/abc.jpg 220w, https://image.tmdb.org/t/p/w440_and_h660_bestv2/abc.jpg 440w, https://image.tmdb.org/t/p/w600_and_h900_bestv2/abc.jpg 600w",
    );
  });
});
