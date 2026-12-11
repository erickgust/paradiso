import { z } from "zod";

export const genreIdsSchema = z.array(z.number().int().positive()).max(30);

export const sortOptions = ["popular", "score", "newest"] as const;

export const sortSchema = z.enum(sortOptions);

export type Sort = z.infer<typeof sortSchema>;

export const homeSearchSchema = z.object({
  genres: z
    .preprocess((value) => (genreIdsSchema.safeParse(value).success ? value : []), genreIdsSchema)
    .default([]),
  sort: z
    .preprocess((value) => (sortSchema.safeParse(value).success ? value : "popular"), sortSchema)
    .default("popular"),
});
