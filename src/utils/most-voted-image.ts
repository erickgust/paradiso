import { z } from "zod";

export const tmdbImageSchema = z.object({
  file_path: z.string(),
  iso_639_1: z.string().nullable(),
  vote_average: z.number(),
  vote_count: z.number(),
});

export type TmdbImage = z.infer<typeof tmdbImageSchema>;

const languageRank = ["pt", null, "en"];

export function mostVotedImage(images: Array<TmdbImage>) {
  const best = images
    .filter((image) => languageRank.includes(image.iso_639_1))
    .toSorted(
      (a, b) =>
        languageRank.indexOf(a.iso_639_1) - languageRank.indexOf(b.iso_639_1) ||
        b.vote_count - a.vote_count ||
        b.vote_average - a.vote_average,
    )
    .at(0);

  return best?.file_path ?? null;
}
