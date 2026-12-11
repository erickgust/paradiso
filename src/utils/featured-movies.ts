import "@tanstack/react-start/server-only";
import { z } from "zod";
import { get } from "@/utils/http";
import { tmdbScore } from "@/utils/tmdb-score";
import { selectTrailer } from "@/utils/trailer";

const nowPlayingSchema = z.object({
  results: z.array(
    z.object({
      id: z.number(),
      adult: z.boolean().optional(),
      title: z.string(),
      backdrop_path: z.string().nullable(),
      release_date: z.string(),
      genre_ids: z.array(z.number()),
      vote_average: z.number(),
      vote_count: z.number(),
    }),
  ),
});

const videosSchema = z.object({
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
});

const featuredCount = 3;

function fetchTrailerKey(id: number) {
  return get(videosSchema, `movie/${id}/videos`, {
    language: "pt-BR",
    include_video_language: "pt,en",
  })
    .then((videos) => selectTrailer(videos.results)?.key ?? null)
    .catch(() => null);
}

export async function fetchFeaturedMovies() {
  const nowPlaying = await get(nowPlayingSchema, "movie/now_playing", {
    language: "pt-BR",
    region: "BR",
    page: "1",
  }).catch(() => null);

  if (nowPlaying === null) {
    return null;
  }

  const picks = nowPlaying.results
    .filter((movie) => movie.adult !== true && movie.backdrop_path !== null)
    .slice(0, featuredCount);

  const trailerKeys = await Promise.all(picks.map((movie) => fetchTrailerKey(movie.id)));

  return picks.map((movie, index) => ({
    id: movie.id,
    title: movie.title,
    backdropPath: movie.backdrop_path ?? "",
    releaseDate: movie.release_date,
    genreIds: movie.genre_ids,
    score: tmdbScore(movie.vote_average, movie.vote_count),
    trailerKey: trailerKeys[index] ?? null,
  }));
}

export type FeaturedMovie = NonNullable<Awaited<ReturnType<typeof fetchFeaturedMovies>>>[number];
