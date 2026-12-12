import { genreName } from "@/utils/genre-name";
import { tmdbScore } from "@/utils/tmdb-score";

type Genre = { id: number; name: string };

type MovieResult = {
  id: number;
  title: string;
  release_date: string;
  poster_path: string | null;
  genre_ids: Array<number>;
  vote_average: number;
  vote_count: number;
  adult?: boolean;
};

export type SearchSuggestion = {
  id: number;
  title: string;
  year: string;
  genre: string;
  score: number | null;
  posterPath: string | null;
};

export function toSearchSuggestions(
  results: Array<MovieResult>,
  genres: Array<Genre>,
  limit: number,
): Array<SearchSuggestion> {
  return results
    .filter((movie) => movie.adult !== true)
    .slice(0, limit)
    .map((movie) => ({
      id: movie.id,
      title: movie.title,
      year: /^\d{4}/.test(movie.release_date) ? movie.release_date.slice(0, 4) : "",
      genre: genreName(movie.genre_ids, genres),
      score: tmdbScore(movie.vote_average, movie.vote_count),
      posterPath: movie.poster_path,
    }));
}
