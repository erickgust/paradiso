import { describe, expect, it } from "vitest";
import type { MovieReq } from "@/services/movies-services";
import { movieReq } from "@/testing/movie-req";
import { toMovieDetails } from "./movie-details";

const recommendation = (id: number, adult = false) => ({
  id,
  adult,
  title: `Filme ${id}`,
  poster_path: null,
  release_date: "2000-01-01",
  genre_ids: [53],
  vote_average: 7.04,
  vote_count: 10,
});

function fightClub(overrides: Partial<MovieReq> = {}) {
  return movieReq({
    id: 550,
    runtime: 139,
    genres: [{ id: 18, name: "Drama" }],
    title: "Clube da Luta",
    overview: "Sinopse",
    poster_path: "/p.jpg",
    vote_average: 8.43,
    vote_count: 1000,
    original_language: "en",
    origin_country: ["US"],
    production_countries: [{ iso_3166_1: "US" }],
    recommendations: { results: Array.from({ length: 8 }, (_, index) => recommendation(index)) },
    release_dates: {
      results: [
        {
          iso_3166_1: "BR",
          release_dates: [
            { certification: "18", release_date: "1999-10-29T00:00:00.000Z", type: 3 },
          ],
        },
      ],
    },
    credits: {
      cast: Array.from({ length: 20 }, (_, index) => ({
        id: index,
        name: `Ator ${index}`,
        character: `Papel ${index}`,
        profile_path: null,
      })),
      crew: [
        { id: 100, name: "Produtor", job: "Producer" },
        { id: 4, name: "David Fincher", job: "Director" },
      ],
    },
    videos: {
      results: [
        { key: "teaser", name: "Teaser", site: "YouTube", type: "Teaser", iso_639_1: "pt" },
        { key: "abc", name: "Trailer oficial", site: "YouTube", type: "Trailer", iso_639_1: "pt" },
      ],
    },
    ...overrides,
  });
}

describe("toMovieDetails", () => {
  it("builds the page's fields from TMDB's movie", () => {
    expect(toMovieDetails(fightClub())).toMatchObject({
      id: 550,
      title: "Clube da Luta",
      overview: "Sinopse",
      posterPath: "/p.jpg",
      genres: [{ id: 18, name: "Drama" }],
      crew: [{ job: "Direção", names: ["David Fincher"] }],
      directors: ["David Fincher"],
      trailer: { key: "abc", name: "Trailer oficial" },
      videos: [
        { key: "abc", name: "Trailer oficial", label: "Trailer", lang: "pt-BR" },
        { key: "teaser", name: "Teaser", label: "Teaser", lang: "pt-BR" },
      ],
      ageRestriction: "18",
      country: "BR",
      origin: "Estados Unidos · Inglês",
      releaseDate: "29 out 1999",
      year: "1999",
      duration: "2h 19m",
      userRating: 84,
      votes: "1.000 votos",
    });
  });

  it("limits cast to 16 and recommendations to 4", () => {
    const details = toMovieDetails(fightClub());

    expect(details.cast.map((member) => member.id)).toEqual(
      Array.from({ length: 16 }, (_, index) => index),
    );
    expect(details.recommendations).toHaveLength(4);
  });

  it("drops adult recommendations before limiting to 4", () => {
    const results = Array.from({ length: 8 }, (_, index) => recommendation(index, index < 2));

    const details = toMovieDetails(fightClub({ recommendations: { results } }));

    expect(details.recommendations.map((item) => item.id)).toEqual([2, 3, 4, 5]);
    expect(details.recommendations[0]).toEqual({
      id: 2,
      title: "Filme 2",
      poster_path: null,
      release_date: "2000-01-01",
      genreIds: [53],
      score: 70,
    });
  });

  it("has no release date when TMDB has none", () => {
    const movie = fightClub({ release_date: "", release_dates: { results: [] } });

    expect(toMovieDetails(movie)).toMatchObject({ releaseDate: "", year: "" });
  });

  it("names the country of origin, not the first production country", () => {
    const movie = fightClub({
      production_countries: [{ iso_3166_1: "DE" }, { iso_3166_1: "US" }],
      origin_country: ["US"],
    });

    expect(toMovieDetails(movie).origin).toBe("Estados Unidos · Inglês");
  });

  it("has no origin country when TMDB lists none", () => {
    expect(toMovieDetails(fightClub({ origin_country: [] })).origin).toBe("Inglês");
  });

  it("has no duration when TMDB has no runtime", () => {
    expect(toMovieDetails(fightClub({ runtime: 0 })).duration).toBe("");
  });

  it("shows only minutes under an hour", () => {
    expect(toMovieDetails(fightClub({ runtime: 45 })).duration).toBe("45m");
  });

  it("exposes no raw TMDB data", () => {
    const shared = new Set(["id", "title", "overview", "genres", "recommendations", "videos"]);
    const raw = new Set(Object.keys(fightClub()).filter((key) => !shared.has(key)));

    expect(Object.keys(toMovieDetails(fightClub())).filter((key) => raw.has(key))).toEqual([]);
  });

  it("is incomplete, without reviews, when the reviews call failed", () => {
    expect(toMovieDetails(fightClub(), null)).toMatchObject({
      reviews: null,
      reviewCount: 0,
      complete: false,
    });
  });

  it("is complete with the reviews when they loaded", () => {
    const reviews = {
      results: [
        {
          id: "r1",
          author: "ana",
          author_details: { name: "Ana", username: "ana", avatar_path: null, rating: null },
          content: "Bom.",
          created_at: "2026-11-16T10:00:00.000Z",
          url: "https://www.themoviedb.org/review/r1",
        },
      ],
      total_results: 1,
    };

    const details = toMovieDetails(fightClub(), reviews);

    expect(details.complete).toBe(true);
    expect(details.reviewCount).toBe(1);
    expect(details.reviews?.map((review) => review.name)).toEqual(["Ana"]);
  });
});
