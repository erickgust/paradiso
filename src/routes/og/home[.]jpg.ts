import { createFileRoute } from "@tanstack/react-router";
import { featuredPolicy } from "@/services/movies-services";

export const Route = createFileRoute("/og/home.jpg")({
  server: {
    handlers: {
      GET: async () => {
        const { jpegResponse, renderHomeCard } = await import("@/utils/og-image");

        return jpegResponse(await renderHomeCard(), featuredPolicy);
      },
    },
  },
});
