import { describe, expect, it } from "vitest";
import type { MovieReq } from "./release-info";
import { getReleaseInfo } from "./release-info";

function movieReq(overrides: Partial<MovieReq> = {}): MovieReq {
  return {
    id: 1,
    runtime: 120,
    genres: [],
    title: "Filme",
    overview: "",
    poster_path: "/poster.jpg",
    vote_average: 7,
    vote_count: 1000,
    recommendations: { results: [] },
    release_dates: { results: [] },
    release_date: "1999-10-15",
    original_language: "en",
    origin_country: ["US"],
    production_countries: [{ iso_3166_1: "US" }],
    credits: { cast: [], crew: [] },
    videos: { results: [] },
    ...overrides,
  };
}

const brRelease = {
  iso_3166_1: "BR",
  release_dates: [{ certification: "16", release_date: "1999-10-29T00:00:00.000Z", type: 3 }],
};

const usRelease = {
  iso_3166_1: "US",
  release_dates: [{ certification: "R", release_date: "1999-10-15T00:00:00.000Z", type: 3 }],
};

function br(releases: Array<{ certification: string; release_date: string; type: number }>) {
  return { release_dates: { results: [{ iso_3166_1: "BR", release_dates: releases }] } };
}

describe("getReleaseInfo", () => {
  it("prefers the BR release when present", () => {
    const movie = movieReq({ release_dates: { results: [brRelease, usRelease] } });

    expect(getReleaseInfo(movie)).toEqual({
      certification: "16",
      release_date: "1999-10-29T00:00:00.000Z",
      country: "BR",
    });
  });

  it("falls back to the origin country release when there is no BR release", () => {
    const movie = movieReq({ release_dates: { results: [usRelease] } });

    expect(getReleaseInfo(movie)).toEqual({
      certification: "R",
      release_date: "1999-10-15T00:00:00.000Z",
      country: "US",
    });
  });

  it("has no certification when no release matches", () => {
    expect(getReleaseInfo(movieReq())).toEqual({
      certification: "",
      release_date: "1999-10-15",
      country: "US",
    });
  });

  it("does not throw when the movie has no production countries", () => {
    const movie = movieReq({ production_countries: [] });

    expect(getReleaseInfo(movie)).toEqual({
      certification: "",
      release_date: "1999-10-15",
      country: "",
    });
  });

  it("still returns the BR release when the movie has no production countries", () => {
    const movie = movieReq({
      production_countries: [],
      release_dates: { results: [brRelease, usRelease] },
    });

    expect(getReleaseInfo(movie).country).toBe("BR");
  });

  it("prefers the theatrical release over the premiere", () => {
    const movie = movieReq(
      br([
        { certification: "", release_date: "1999-09-10T00:00:00.000Z", type: 1 },
        { certification: "18", release_date: "1999-10-29T00:00:00.000Z", type: 3 },
      ]),
    );

    expect(getReleaseInfo(movie)).toEqual({
      certification: "18",
      release_date: "1999-10-29T00:00:00.000Z",
      country: "BR",
    });
  });

  it("takes the rating from another release when the theatrical one has none", () => {
    const movie = movieReq(
      br([
        { certification: "16", release_date: "2000-03-01T00:00:00.000Z", type: 4 },
        { certification: "", release_date: "1999-10-29T00:00:00.000Z", type: 3 },
      ]),
    );

    expect(getReleaseInfo(movie)).toEqual({
      certification: "16",
      release_date: "1999-10-29T00:00:00.000Z",
      country: "BR",
    });
  });

  it("uses the earliest date among releases of the same type", () => {
    const movie = movieReq(
      br([
        { certification: "16", release_date: "1999-11-05T00:00:00.000Z", type: 3 },
        { certification: "16", release_date: "1999-10-29T00:00:00.000Z", type: 3 },
      ]),
    );

    expect(getReleaseInfo(movie)).toEqual({
      certification: "16",
      release_date: "1999-10-29T00:00:00.000Z",
      country: "BR",
    });
  });

  it("ranks an unknown release type last", () => {
    const movie = movieReq(
      br([
        { certification: "14", release_date: "1999-01-01T00:00:00.000Z", type: 9 },
        { certification: "", release_date: "1999-09-10T00:00:00.000Z", type: 1 },
      ]),
    );

    expect(getReleaseInfo(movie)).toEqual({
      certification: "14",
      release_date: "1999-09-10T00:00:00.000Z",
      country: "BR",
    });
  });

  it("has no certification when no release has one", () => {
    const movie = movieReq(
      br([{ certification: "", release_date: "1999-09-10T00:00:00.000Z", type: 1 }]),
    );

    expect(getReleaseInfo(movie)).toEqual({
      certification: "",
      release_date: "1999-09-10T00:00:00.000Z",
      country: "BR",
    });
  });

  it("skips a country with no release entries", () => {
    const movie = movieReq({
      release_dates: { results: [{ iso_3166_1: "BR", release_dates: [] }, usRelease] },
    });

    expect(getReleaseInfo(movie)).toEqual({
      certification: "R",
      release_date: "1999-10-15T00:00:00.000Z",
      country: "US",
    });
  });
});
