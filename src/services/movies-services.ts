import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { discoverQuery } from "@/utils/discover-query";
import { genreIdsSchema, sortSchema } from "@/utils/genre-search";
import { fetchFeaturedMovies } from "@/utils/featured-movies";
import { get } from "@/utils/http";
import { fetchGenresOrNone } from "@/utils/optional-genres";
import { toMovieDetails } from "@/utils/movie-details";
import { fetchReviewsOrNone } from "@/utils/movie-reviews";
import { cacheServerFnResponse } from "@/utils/server-fn-cache";

export const discoverScheme = z.object({
  page: z.number(),
  results: z.array(
    z.object({
      poster_path: z.string().nullable(),
      release_date: z.string(),
      title: z.string(),
      id: z.number(),
      genre_ids: z.array(z.number()),
      vote_average: z.number(),
      vote_count: z.number(),
    }),
  ),
  total_pages: z.number(),
  total_results: z.number(),
});

export const creditsSchema = z.object({
  cast: z.array(
    z.object({
      id: z.number(),
      name: z.string(),
      character: z.string(),
      profile_path: z.string().nullable(),
    }),
  ),
  crew: z.array(
    z.object({
      id: z.number(),
      name: z.string(),
      job: z.string(),
    }),
  ),
});

export const movieIdSchema = z.string().regex(/^\d+$/);

export const movieReqSchema = z.object({
  id: z.number(),
  adult: z.boolean().optional(),
  runtime: z.number(),
  genres: z.array(
    z.object({
      id: z.number(),
      name: z.string(),
    }),
  ),
  title: z.string(),
  overview: z.string(),
  poster_path: z.string().nullable(),
  vote_average: z.number(),
  vote_count: z.number(),
  recommendations: z.object({
    results: z.array(
      z.object({
        id: z.number(),
        adult: z.boolean().optional(),
        title: z.string(),
        poster_path: z.string().nullable(),
        release_date: z.string(),
        genre_ids: z.array(z.number()),
        vote_average: z.number(),
        vote_count: z.number(),
      }),
    ),
  }),
  release_dates: z.object({
    results: z.array(
      z.object({
        iso_3166_1: z.string(),
        release_dates: z.array(
          z.object({
            certification: z.string(),
            release_date: z.string(),
            type: z.number(),
          }),
        ),
      }),
    ),
  }),
  release_date: z.string(),
  original_language: z.string(),
  origin_country: z.array(z.string()),
  production_countries: z.array(
    z.object({
      iso_3166_1: z.string(),
    }),
  ),
  credits: creditsSchema,
  videos: z.object({
    results: z.array(
      z.object({
        key: z.string(),
        name: z.string(),
        site: z.string(),
        type: z.string(),
        iso_639_1: z.string(),
        official: z.boolean().optional(),
      }),
    ),
  }),
});

const listMoviesInputSchema = z.object({
  genres: genreIdsSchema,
  sort: sortSchema,
  page: z.number().int().min(1).max(500),
});

export const listMovies = createServerFn({ method: "GET" })
  .validator(listMoviesInputSchema)
  .handler(async ({ data: { genres, sort, page } }) => {
    const movies = await get(
      discoverScheme,
      "discover/movie",
      discoverQuery(genres, sort, new Date(), page),
    );
    cacheServerFnResponse(60 * 60);

    return movies;
  });

export const getMovieById = createServerFn({ method: "GET" })
  .validator(movieIdSchema)
  .handler(async ({ data: id }) => {
    const query = {
      append_to_response: "recommendations,release_dates,credits,videos",
      language: "pt-BR",
      include_video_language: "pt,en",
    };

    const [movie, { genres }, reviews] = await Promise.all([
      get(movieReqSchema, `movie/${id}`, query),
      fetchGenresOrNone(),
      fetchReviewsOrNone(id),
    ]);

    if (movie.adult === true) {
      throw notFound();
    }

    if (reviews !== null) {
      cacheServerFnResponse(60 * 60 * 24);
    }

    return toMovieDetails(movie, genres, reviews);
  });

export const listFeaturedMovies = createServerFn({ method: "GET" }).handler(async () => {
  const featured = await fetchFeaturedMovies();

  if (featured === null) {
    return [];
  }

  cacheServerFnResponse(60 * 60);

  return featured;
});
