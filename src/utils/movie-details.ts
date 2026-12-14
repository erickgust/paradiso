import type { CrewCredit } from "./featured-crew";
import { selectDirectors, selectFeaturedCrew } from "./featured-crew";
import { countLabel } from "./count-label";
import { movieOrigin } from "./movie-origin";
import type { Review, ReviewsReq } from "./movie-reviews";
import { toReviews } from "./movie-reviews";
import { formatDate } from "./format-date";
import { genreName } from "./genre-name";
import type { MovieReq } from "./release-info";
import { getReleaseInfo } from "./release-info";
import { tmdbScore } from "./tmdb-score";
import type { Trailer, VideoTile } from "./trailer";
import { selectTrailer, selectVideos } from "./trailer";

type Genre = { id: number; name: string };

export type MovieDetails = {
  id: number;
  title: string;
  overview: string;
  posterPath: string | null;
  genres: Array<Genre>;
  cast: Array<{ id: number; name: string; character: string; profile_path: string | null }>;
  crew: Array<CrewCredit>;
  directors: Array<string>;
  recommendations: Array<{
    id: number;
    title: string;
    poster_path: string | null;
    release_date: string;
    genre: string;
    score: number | null;
  }>;
  trailer: Trailer | null;
  videos: Array<VideoTile>;
  ageRestriction: string;
  releaseDate: string;
  year: string;
  country: string;
  origin: string;
  duration: string;
  userRating: number | null;
  votes: string;
  reviews: Array<Review> | null;
  reviewCount: number;
  complete: boolean;
};

export function toMovieDetails(
  movie: MovieReq,
  genreList: Array<Genre> | null,
  reviews: ReviewsReq | null = null,
): MovieDetails {
  const releaseInfo = getReleaseInfo(movie);
  const releaseDate = formatDate(releaseInfo.release_date);

  const { runtime } = movie;
  let duration = `${Math.floor(runtime / 60)}h ${runtime % 60}m`;
  if (runtime <= 0) {
    duration = "";
  } else if (runtime < 60) {
    duration = `${runtime}m`;
  }

  return {
    id: movie.id,
    genres: movie.genres,
    title: movie.title,
    overview: movie.overview,
    posterPath: movie.poster_path,
    cast: movie.credits.cast.slice(0, 16),
    crew: selectFeaturedCrew(movie.credits.crew),
    directors: selectDirectors(movie.credits.crew),
    recommendations: movie.recommendations.results
      .filter((recommendation) => recommendation.adult !== true)
      .slice(0, 4)
      .map(({ id, title, poster_path, release_date, genre_ids, vote_average, vote_count }) => ({
        id,
        title,
        poster_path,
        release_date,
        genre: genreName(genre_ids, genreList ?? []),
        score: tmdbScore(vote_average, vote_count),
      })),
    trailer: selectTrailer(movie.videos.results),
    videos: selectVideos(movie.videos.results),
    ageRestriction: releaseInfo.certification,
    country: releaseInfo.country,
    origin: movieOrigin(movie.origin_country.at(0) ?? "", movie.original_language),
    releaseDate,
    year: releaseDate.slice(-4),
    duration,
    userRating: tmdbScore(movie.vote_average, movie.vote_count),
    votes: countLabel(movie.vote_count, "voto", "votos"),
    ...toReviews(reviews),
    complete: genreList !== null && reviews !== null,
  };
}
