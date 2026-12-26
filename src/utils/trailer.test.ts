import { describe, expect, it } from "vitest";
import type { Video } from "./trailer";
import { selectTrailer, selectVideos } from "./trailer";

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

describe("selectVideos", () => {
  it("keeps the best video of each type, trailer first", () => {
    const videos = [
      video({ key: "clip", type: "Clip", name: "Cena do bar" }),
      video({ key: "teaser", type: "Teaser", name: "Teaser" }),
      video({ key: "trailer-en", type: "Trailer", iso_639_1: "en", name: "Official trailer" }),
      video({ key: "trailer-pt", type: "Trailer", name: "Trailer oficial" }),
    ];

    expect(selectVideos(videos)).toEqual([
      { key: "trailer-pt", name: "Trailer oficial", label: "Trailer", lang: "pt-BR" },
      { key: "teaser", name: "Teaser", label: "Teaser", lang: "pt-BR" },
      { key: "clip", name: "Cena do bar", label: "Cena", lang: "pt-BR" },
    ]);
  });

  it("shows at most three videos", () => {
    const videos = ["Trailer", "Teaser", "Featurette", "Behind the Scenes", "Clip"].map((type) =>
      video({ key: type, type }),
    );

    expect(selectVideos(videos).map((tile) => tile.label)).toEqual([
      "Trailer",
      "Teaser",
      "Especial",
    ]);
  });

  it("labels behind-the-scenes videos", () => {
    expect(selectVideos([video({ type: "Behind the Scenes" })])).toEqual([
      { key: "k", name: "Trailer oficial", label: "Bastidores", lang: "pt-BR" },
    ]);
  });

  it("marks the language of an English video", () => {
    expect(selectVideos([video({ iso_639_1: "en", name: "Official trailer" })])).toEqual([
      { key: "k", name: "Official trailer", label: "Trailer", lang: "en" },
    ]);
  });

  it("skips types that are not shown, other sites and other languages", () => {
    const videos = [
      video({ type: "Bloopers" }),
      video({ site: "Vimeo" }),
      video({ iso_639_1: "fr" }),
    ];

    expect(selectVideos(videos)).toEqual([]);
  });

  it("returns no videos for an empty list", () => {
    expect(selectVideos([])).toEqual([]);
  });
});
