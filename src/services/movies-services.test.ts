import { describe, expect, it } from "vitest";
import { featuredPolicy, movieReqSchema, searchPolicy, searchSchema } from "./movies-services";

const movie = {
  id: 1,
  runtime: 120,
  genres: [],
  title: "Filme",
  overview: "",
  poster_path: null,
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
};

describe("movieReqSchema", () => {
  it("accepts a movie without a poster", () => {
    expect(movieReqSchema.parse(movie).poster_path).toBeNull();
  });
});

describe("searchSchema", () => {
  it("accepts a result without a poster, a release date or the adult flag", () => {
    const result = {
      id: 1,
      title: "Filme",
      release_date: "",
      poster_path: null,
      genre_ids: [],
      vote_average: 0,
      vote_count: 0,
    };

    expect(searchSchema.parse({ results: [result] }).results[0]?.poster_path).toBeNull();
  });
});

describe("featuredPolicy", () => {
  it("doesn't cache an empty list, which means the films failed to load", () => {
    expect(featuredPolicy.entry([]).cacheable).toBe(false);
  });
});

describe("searchPolicy", () => {
  it("doesn't cache suggestions built without the genre list", () => {
    expect(searchPolicy.entry({ complete: false }).cacheable).toBe(false);
    expect(searchPolicy.entry({ complete: true }).cacheable).toBe(true);
  });
});
