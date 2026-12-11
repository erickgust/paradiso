import "@tanstack/react-start/server-only";
import { genresSchema } from "@/services/genres-services";
import { get } from "@/utils/http";

export function fetchGenresOrNone() {
  return get(genresSchema, "genre/movie/list", { language: "pt-BR" }).catch(() => ({
    genres: [],
  }));
}
