import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { cachePolicy } from "@/utils/cache-policy";
import { discoverQuery } from "@/utils/discover-query";
import { genreIdsSchema, sortSchema } from "@/utils/genre-search";
import type { Sort } from "@/utils/genre-search";
import { fetchFeaturedMovies } from "@/utils/featured-movies";
import type { FeaturedMovie } from "@/utils/featured-movies";
import { get } from "@/utils/http";
import { toMovieDetails } from "@/utils/movie-details";
import type { MovieDetails } from "@/utils/movie-details";
import { movieIdPattern } from "@/utils/movie-id";
import { fetchReviewsOrNone } from "@/utils/movie-reviews";
import { nextPage } from "@/utils/paged-movies";
import { respond } from "@/utils/respond";
import { createServerCache } from "@/utils/server-cache";
import { toSearchSuggestions } from "@/utils/search-suggestions";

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

export const movieIdSchema = z.string().regex(movieIdPattern);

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

export type MovieReq = z.infer<typeof movieReqSchema>;

const listMoviesInputSchema = z.object({
  genres: genreIdsSchema,
  sort: sortSchema,
  page: z.number().int().min(1).max(500),
});

export const moviesPolicy = cachePolicy({ hours: 1 });

const moviesCache = createServerCache<z.infer<typeof discoverScheme>>(moviesPolicy, 200);

export const listMovies = createServerFn({ method: "GET" })
  .validator(listMoviesInputSchema)
  .handler(async ({ data: { genres, sort, page } }) => {
    const query = discoverQuery(genres, sort, new Date(), page);
    const movies = await moviesCache(JSON.stringify(query), () =>
      get(discoverScheme, "discover/movie", query),
    );

    return respond(moviesPolicy, movies);
  });

export function moviesQueryOptions(genres: Array<number>, sort: Sort) {
  return infiniteQueryOptions({
    queryKey: ["movies", genres, sort],
    queryFn: ({ pageParam }) => listMovies({ data: { genres, sort, page: pageParam } }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => nextPage(lastPage.page, lastPage.total_pages),
    staleTime: moviesPolicy.staleTime,
  });
}

export const moviePolicy = cachePolicy({
  hours: 1,
  isCacheable: (movie: MovieDetails) => movie.complete,
});

const movieCache = createServerCache(moviePolicy, 200);

async function loadMovie(id: string): Promise<MovieDetails> {
  const query = {
    append_to_response: "recommendations,release_dates,credits,videos",
    language: "pt-BR",
    include_video_language: "pt,en",
  };

  const [movie, reviews] = await Promise.all([
    get(movieReqSchema, `movie/${id}`, query),
    fetchReviewsOrNone(id),
  ]);

  if (movie.adult === true) {
    throw notFound();
  }

  return toMovieDetails(movie, reviews);
}

export const getMovieById = createServerFn({ method: "GET" })
  .validator(movieIdSchema)
  .handler(async ({ data: id }) => respond(moviePolicy, await movieCache(id, () => loadMovie(id))));

export function movieQueryOptions(movieId: string) {
  return queryOptions({
    queryKey: ["movie", movieId],
    queryFn: () => getMovieById({ data: movieId }),
    staleTime: moviePolicy.staleTime,
  });
}

export const featuredPolicy = cachePolicy({
  hours: 1,
  isCacheable: (featured: Array<FeaturedMovie>) => featured.length > 0,
});

const featuredCache = createServerCache(featuredPolicy, 1);

export const listFeaturedMovies = createServerFn({ method: "GET" }).handler(async () =>
  respond(
    featuredPolicy,
    await featuredCache("BR", async () => (await fetchFeaturedMovies()) ?? []),
  ),
);

export function featuredQueryOptions() {
  return queryOptions({
    queryKey: ["featured"],
    queryFn: () => listFeaturedMovies(),
    staleTime: featuredPolicy.staleTime,
  });
}

export const minSearchLength = 2;
const searchLimit = 6;
const popularLimit = 5;

export const searchTextSchema = z.string().max(100);

export const searchSchema = z.object({
  results: z.array(
    z.object({
      id: z.number(),
      title: z.string(),
      release_date: z.string(),
      poster_path: z.string().nullable(),
      genre_ids: z.array(z.number()),
      vote_average: z.number(),
      vote_count: z.number(),
      adult: z.boolean().optional(),
    }),
  ),
});

export const searchPolicy = cachePolicy({ hours: 1 });

export const searchMovies = createServerFn({ method: "GET" })
  .validator(searchTextSchema)
  .handler(async ({ data: text }) => {
    const query = text.trim();
    const searching = query.length >= minSearchLength;

    const { results } = searching
      ? await get(searchSchema, "search/movie", {
          query,
          language: "pt-BR",
          include_adult: "false",
          page: "1",
        })
      : await get(discoverScheme, "discover/movie", discoverQuery([], "popular", new Date(), 1));

    return respond(searchPolicy, {
      mode: searching ? ("search" as const) : ("popular" as const),
      suggestions: toSearchSuggestions(results, searching ? searchLimit : popularLimit),
    });
  });

export function searchQueryOptions(text: string) {
  const trimmed = text.trim();
  const query = trimmed.length < minSearchLength ? "" : trimmed;

  return queryOptions({
    queryKey: ["search", query],
    queryFn: ({ signal }) => searchMovies({ data: query, signal }),
    staleTime: searchPolicy.staleTime,
    gcTime: 60 * 60 * 1000,
  });
}
