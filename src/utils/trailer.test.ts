import { describe, expect, it } from "vitest";
import type { Video } from "./trailer";
import { selectTrailer } from "./trailer";

function video(overrides: Partial<Video> = {}): Video {
  return {
    key: "k",
    name: "Trailer oficial",
    site: "YouTube",
    type: "Trailer",
    iso_639_1: "pt",
    official: true,
    ...overrides,
  };
}

describe("selectTrailer", () => {
  it("prefers Portuguese over English", () => {
    expect(selectTrailer([video({ key: "en", iso_639_1: "en" }), video({ key: "pt" })])?.key).toBe(
      "pt",
    );
  });

  it("falls back to English", () => {
    expect(selectTrailer([video({ key: "en", iso_639_1: "en" })])?.key).toBe("en");
  });

  it("ranks language above official", () => {
    const videos = [
      video({ key: "en-official", iso_639_1: "en", official: true }),
      video({ key: "pt-unofficial", official: false }),
    ];

    expect(selectTrailer(videos)?.key).toBe("pt-unofficial");
  });

  it("prefers official within a language, treating a missing flag as false", () => {
    expect(
      selectTrailer([video({ key: "fan", official: false }), video({ key: "official" })])?.key,
    ).toBe("official");
    expect(
      selectTrailer([video({ key: "unflagged", official: undefined }), video({ key: "official" })])
        ?.key,
    ).toBe("official");
  });

  it("keeps TMDB order on ties", () => {
    expect(selectTrailer([video({ key: "a" }), video({ key: "b" })])?.key).toBe("a");
  });

  it("ignores videos that are not on YouTube", () => {
    expect(selectTrailer([video({ key: "vimeo", site: "Vimeo" })])).toBeNull();
  });

  it("ignores videos that are not trailers", () => {
    expect(selectTrailer([video({ key: "teaser", type: "Teaser" })])).toBeNull();
  });

  it("ignores other languages", () => {
    expect(selectTrailer([video({ key: "es", iso_639_1: "es" })])).toBeNull();
  });

  it("returns the key and name of the trailer", () => {
    expect(selectTrailer([video()])).toEqual({ key: "k", name: "Trailer oficial" });
  });

  it("returns null for no videos", () => {
    expect(selectTrailer([])).toBeNull();
  });
});
