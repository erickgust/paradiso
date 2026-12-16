import type { MovieReq } from "@/services/movies-services";

export function movieReq(overrides: Partial<MovieReq> = {}): MovieReq {
  return {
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
    origin_country: ["FR"],
    production_countries: [{ iso_3166_1: "US" }],
    credits: { cast: [], crew: [] },
    videos: { results: [] },
    ...overrides,
  };
}
