import { describe, expect, it } from "vitest";
import { posterImage, tmdbImageUrl } from "./tmdb-image";

describe("tmdbImageUrl", () => {
  it("builds the url of an image at a tmdb size", () => {
    expect(tmdbImageUrl("w185", "/abc.jpg")).toBe("https://image.tmdb.org/t/p/w185/abc.jpg");
  });
});

const ladder =
  "https://image.tmdb.org/t/p/w220_and_h330_bestv2/abc.jpg 220w, https://image.tmdb.org/t/p/w440_and_h660_bestv2/abc.jpg 440w, https://image.tmdb.org/t/p/w600_and_h900_bestv2/abc.jpg 600w";

describe("posterImage", () => {
  it("sizes a card poster to the grid's columns", () => {
    expect(posterImage("/abc.jpg", "card")).toEqual({
      src: "https://image.tmdb.org/t/p/w440_and_h660_bestv2/abc.jpg",
      srcSet: ladder,
      sizes: "(min-width: 1024px) 316px, (min-width: 768px) 33vw, 50vw",
    });
  });

  it("offers the hero poster up to 880px wide for full-width phones", () => {
    expect(posterImage("/abc.jpg", "hero")).toEqual({
      src: "https://image.tmdb.org/t/p/w600_and_h900_bestv2/abc.jpg",
      srcSet: `${ladder}, https://image.tmdb.org/t/p/w880_and_h1320_bestv2/abc.jpg 880w`,
      sizes: "(min-width: 1024px) 456px, (min-width: 768px) 384px, 100vw",
    });
  });
});
