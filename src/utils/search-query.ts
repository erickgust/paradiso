import { queryOptions } from "@tanstack/react-query";
import { minSearchLength, searchMovies } from "@/services/movies-services";

const anHour = 60 * 60 * 1000;

export function searchQueryOptions(text: string) {
  const trimmed = text.trim();
  const query = trimmed.length < minSearchLength ? "" : trimmed;

  return queryOptions({
    queryKey: ["search", query],
    queryFn: ({ signal }) => searchMovies({ data: query, signal }),
    staleTime: anHour,
    gcTime: anHour,
  });
}
