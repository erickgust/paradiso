import { createServerFn } from "@tanstack/react-start";
import { get } from "@/utils/http";
import { cacheServerFnResponse } from "@/utils/server-fn-cache";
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

export const listGenres = createServerFn({ method: "GET" }).handler(async () => {
  const query = {
    language: "pt-BR",
  };

  const genres = await get(genresSchema, "genre/movie/list", query);
  cacheServerFnResponse(60 * 60 * 24 * 7);

  return genres;
});
