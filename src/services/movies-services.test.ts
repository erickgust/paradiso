import { describe, expect, it } from "vitest";
import { movieReqSchema } from "./movies-services";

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
