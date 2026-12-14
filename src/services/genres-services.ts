import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { cachePolicy } from "@/utils/cache-policy";
import { get } from "@/utils/http";
import { respond } from "@/utils/respond";
import { z } from "zod";

export const genresSchema = z.object({
  genres: z.array(
    z.object({
      name: z.string(),
      id: z.number(),
    }),
  ),
});

export type GenreList = z.infer<typeof genresSchema>["genres"];

export const genresPolicy = cachePolicy({ hours: 24 * 7 });

export const listGenres = createServerFn({ method: "GET" }).handler(async () => {
  const query = {
    language: "pt-BR",
  };

  return respond(genresPolicy, await get(genresSchema, "genre/movie/list", query));
});

export function genresQueryOptions() {
  return queryOptions({
    queryKey: ["genres"],
    queryFn: () => listGenres(),
    staleTime: genresPolicy.staleTime,
  });
}
