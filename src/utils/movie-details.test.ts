import { describe, expect, it } from "vitest";
import { toMovieDetails } from "./movie-details";
import type { MovieReq } from "./release-info";

function movieReq(overrides: Partial<MovieReq> = {}): MovieReq {
  return {
    id: 550,
    runtime: 139,
    genres: [{ id: 18, name: "Drama" }],
    title: "Clube da Luta",
    overview: "Sinopse",
    poster_path: "/p.jpg",
    vote_average: 8.43,
    vote_count: 1000,
    recommendations: {
      results: Array.from({ length: 8 }, (_, index) => ({
        id: index,
        title: `Filme ${index}`,
        poster_path: null,
        release_date: "2000-01-01",
        genre_ids: [53],
        vote_average: 7.04,
        vote_count: 10,
      })),
    },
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
    release_date: "1999-10-15",
    original_language: "en",
    origin_country: ["US"],
    production_countries: [{ iso_3166_1: "US" }],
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
        {
          key: "teaser",
          name: "Teaser",
          site: "YouTube",
          type: "Teaser",
          iso_639_1: "pt",
          official: true,
        },
        {
          key: "abc",
          name: "Trailer oficial",
          site: "YouTube",
          type: "Trailer",
          iso_639_1: "pt",
          official: true,
        },
      ],
    },
    ...overrides,
  };
}

const genreList = [
  { id: 18, name: "Drama" },
  { id: 53, name: "Thriller" },
];

describe("toMovieDetails", () => {
  it("builds the header fields", () => {
    expect(toMovieDetails(movieReq(), genreList)).toMatchObject({
      id: 550,
      title: "Clube da Luta",
      overview: "Sinopse",
      posterPath: "/p.jpg",
      genres: [{ id: 18, name: "Drama" }],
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
    const details = toMovieDetails(movieReq(), genreList);

    expect(details.cast.map((member) => member.id)).toEqual(
      Array.from({ length: 16 }, (_, index) => index),
    );
    expect(details.recommendations).toHaveLength(4);
  });

  it("keeps only the featured crew", () => {
    expect(toMovieDetails(movieReq(), genreList).crew).toEqual([
      { job: "Direção", names: ["David Fincher"] },
    ]);
  });

  it("names the directors from TMDB's Director job, once each", () => {
    const movie = movieReq();
    movie.credits.crew.push(
      { id: 4, name: "David Fincher", job: "Director" },
      { id: 7, name: "Co Diretor", job: "Director" },
    );

    expect(toMovieDetails(movie, genreList).directors).toEqual(["David Fincher", "Co Diretor"]);
  });

  it("has no release date when TMDB has none", () => {
    const movie = movieReq({ release_date: "", release_dates: { results: [] } });

    expect(toMovieDetails(movie, genreList)).toMatchObject({ releaseDate: "", year: "" });
  });

  it("names the country of origin, not the first production country", () => {
    const movie = movieReq({
      production_countries: [{ iso_3166_1: "DE" }, { iso_3166_1: "US" }],
      origin_country: ["US"],
    });

    expect(toMovieDetails(movie, genreList).origin).toBe("Estados Unidos · Inglês");
  });

  it("has no origin when TMDB has no country and an unknown language", () => {
    expect(
      toMovieDetails(movieReq({ origin_country: [], original_language: "xx" }), genreList).origin,
    ).toBe("");
  });

  it("has no duration when TMDB has no runtime", () => {
    expect(toMovieDetails(movieReq({ runtime: 0 }), genreList).duration).toBe("");
  });

  it("shows only minutes under an hour", () => {
    expect(toMovieDetails(movieReq({ runtime: 45 }), genreList).duration).toBe("45m");
  });

  it("has no user rating when nobody has voted", () => {
    expect(
      toMovieDetails(movieReq({ vote_average: 0, vote_count: 0 }), genreList).userRating,
    ).toBeNull();
  });

  it("picks the trailer or null", () => {
    expect(toMovieDetails(movieReq(), genreList).trailer).toEqual({
      key: "abc",
      name: "Trailer oficial",
    });
    expect(toMovieDetails(movieReq({ videos: { results: [] } }), genreList).trailer).toBeNull();
  });

  it("counts a single vote in the singular", () => {
    expect(toMovieDetails(movieReq({ vote_count: 1 }), genreList).votes).toBe("1 voto");
  });

  it("exposes no raw TMDB data", () => {
    expect(Object.keys(toMovieDetails(movieReq(), genreList)).sort()).toEqual(
      [
        "ageRestriction",
        "cast",
        "complete",
        "country",
        "origin",
        "crew",
        "directors",
        "duration",
        "genres",
        "id",
        "overview",
        "posterPath",
        "recommendations",
        "releaseDate",
        "reviewCount",
        "reviews",
        "title",
        "trailer",
        "userRating",
        "videos",
        "votes",
        "year",
      ].sort(),
    );
  });

  it("has null reviews when the reviews call failed", () => {
    expect(toMovieDetails(movieReq(), genreList)).toMatchObject({ reviews: null, reviewCount: 0 });
  });

  it("is complete when the genres and the reviews loaded", () => {
    const reviews = { total_results: 0, results: [] };
    expect(toMovieDetails(movieReq(), genreList, reviews).complete).toBe(true);
  });

  it("is incomplete when the reviews call failed", () => {
    expect(toMovieDetails(movieReq(), genreList, null).complete).toBe(false);
  });

  it("is incomplete, with blank recommendation genres, when the genre list failed", () => {
    const reviews = { total_results: 0, results: [] };
    const details = toMovieDetails(movieReq(), null, reviews);

    expect(details.complete).toBe(false);
    expect(details.recommendations.map((item) => item.genre)).toEqual(["", "", "", ""]);
  });

  it("passes the reviews through", () => {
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

    const details = toMovieDetails(movieReq(), genreList, reviews);

    expect(details.reviewCount).toBe(1);
    expect(details.reviews?.map((review) => review.name)).toEqual(["Ana"]);
  });

  it("lists the videos, trailer first", () => {
    expect(toMovieDetails(movieReq(), genreList).videos).toEqual([
      { key: "abc", name: "Trailer oficial", label: "Trailer" },
      { key: "teaser", name: "Teaser", label: "Teaser" },
    ]);
  });

  it("drops adult recommendations before limiting to 4", () => {
    const results = Array.from({ length: 8 }, (_, index) => ({
      id: index,
      title: `Filme ${index}`,
      poster_path: null,
      release_date: "2000-01-01",
      genre_ids: [53],
      vote_average: 7.04,
      vote_count: 10,
      adult: index < 2,
    }));

    const details = toMovieDetails(movieReq({ recommendations: { results } }), genreList);

    expect(details.recommendations.map((item) => item.id)).toEqual([2, 3, 4, 5]);
    expect(details.recommendations[0]).toEqual({
      id: 2,
      title: "Filme 2",
      poster_path: null,
      release_date: "2000-01-01",
      genre: "Thriller",
      score: 70,
    });
  });
});
