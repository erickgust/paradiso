import { createFileRoute, isNotFound } from "@tanstack/react-router";
import { getMovieById, movieIdSchema, moviePolicy } from "@/services/movies-services";
import { toOgCard } from "@/utils/og-card";

const notFoundResponse = () => new Response("Not found", { status: 404 });

export const Route = createFileRoute("/og/film/{$movieId}.jpg")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        if (!movieIdSchema.safeParse(params.movieId).success) {
          return notFoundResponse();
        }

        let movie;
        try {
          movie = await getMovieById({ data: params.movieId });
        } catch (error) {
          if (isNotFound(error)) {
            return notFoundResponse();
          }
          throw error;
        }

        const { jpegResponse, renderFilmCard } = await import("@/utils/og-image");

        return jpegResponse(await renderFilmCard(toOgCard(movie)), moviePolicy);
      },
    },
  },
});
