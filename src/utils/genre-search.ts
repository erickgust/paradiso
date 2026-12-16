import type { SearchSchemaInput } from "@tanstack/react-router";
import { z } from "zod";

const maxGenres = 30;

export const genreIdsSchema = z.array(z.number().int().positive()).max(maxGenres);

export const sortOptions = ["popular", "score", "newest"] as const;

export const sortSchema = z.enum(sortOptions);

export type Sort = z.infer<typeof sortSchema>;

export type HomeSearch = { genres: Array<number>; sort: Sort };

function isGenreId(id: unknown): id is number {
  return typeof id === "number" && Number.isInteger(id) && id > 0;
}

function parseGenreIds(genres: unknown): Array<number> {
  if (!Array.isArray(genres) || genres.length > maxGenres) {
    return [];
  }
  const ids = genres.filter(isGenreId);
  return ids.length === genres.length ? ids : [];
}

export function parseHomeSearch(search: { genres?: unknown; sort?: unknown }): HomeSearch {
  return {
    genres: parseGenreIds(search.genres),
    sort: sortOptions.find((option) => option === search.sort) ?? "popular",
  };
}

export function validateHomeSearch(search: Partial<HomeSearch> & SearchSchemaInput): HomeSearch {
  return parseHomeSearch(search);
}
