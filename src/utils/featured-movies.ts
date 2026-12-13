import "@tanstack/react-start/server-only";
import { z } from "zod";
import { get } from "@/utils/http";
import { mostVotedImage, tmdbImageSchema } from "@/utils/most-voted-image";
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

const extrasSchema = z.object({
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
  images: z.object({
    backdrops: z.array(tmdbImageSchema),
    posters: z.array(tmdbImageSchema),
  }),
});

const featuredCount = 3;

function fetchExtras(id: number) {
  return get(extrasSchema, `movie/${id}`, {
    append_to_response: "videos,images",
    language: "pt-BR",
    include_video_language: "pt,en",
    include_image_language: "pt,null,en",
  })
    .then(({ videos, images }) => ({
      trailerKey: selectTrailer(videos.results)?.key ?? null,
      backdropPath: mostVotedImage(images.backdrops),
      posterPath: mostVotedImage(images.posters.filter((poster) => poster.iso_639_1 === null)),
    }))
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

  const extras = await Promise.all(picks.map((movie) => fetchExtras(movie.id)));

  return picks.map((movie, index) => ({
    id: movie.id,
    title: movie.title,
    backdropPath: extras[index]?.backdropPath ?? movie.backdrop_path ?? "",
    posterPath: extras[index]?.posterPath ?? null,
    releaseDate: movie.release_date,
    genreIds: movie.genre_ids,
    score: tmdbScore(movie.vote_average, movie.vote_count),
    trailerKey: extras[index]?.trailerKey ?? null,
  }));
}

export type FeaturedMovie = NonNullable<Awaited<ReturnType<typeof fetchFeaturedMovies>>>[number];
