import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { genreIdsSchema } from "@/utils/genre-search";
import { get } from "@/utils/http";
import { fetchGenresOrNone } from "@/utils/optional-genres";
import { toMovieDetails } from "@/utils/movie-details";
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

export const listMovies = createServerFn({ method: "GET" })
  .validator(genreIdsSchema)
  .handler(async ({ data: genres }) => {
    const selectedGenresQuery = genres.join(",");

    const query = {
      language: "pt-BR",
      sort_by: "popularity.desc",
      include_adult: "false",
      include_video: "false",
      page: "1",
      with_genres: selectedGenresQuery,
    };

    const movies = await get(discoverScheme, "discover/movie", query);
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

    const [movie, { genres }] = await Promise.all([
      get(movieReqSchema, `movie/${id}`, query),
      fetchGenresOrNone(),
    ]);

    if (movie.adult === true) {
      throw notFound();
    }

    cacheServerFnResponse(60 * 60 * 24);

    return toMovieDetails(movie, genres);
  });
