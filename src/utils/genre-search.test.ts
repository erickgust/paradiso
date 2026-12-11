import { describe, expect, it } from "vitest";
import { genreIdsSchema, homeSearchSchema } from "./genre-search";

describe("homeSearchSchema", () => {
  it("defaults to no genres", () => {
    expect(homeSearchSchema.parse({})).toEqual({ genres: [], sort: "popular" });
  });

  it("keeps a valid selection", () => {
    expect(homeSearchSchema.parse({ genres: [16, 35] })).toEqual({
      genres: [16, 35],
      sort: "popular",
    });
  });

  it.each([["16"], [[1.5]], [[-1]], [Array.from({ length: 31 }, (_, index) => index + 1)]])(
    "falls back to no genres for %j",
    (genres) => {
      expect(homeSearchSchema.parse({ genres })).toEqual({ genres: [], sort: "popular" });
    },
  );

  it.each([["score"], ["newest"]])("keeps the %s sort", (sort) => {
    expect(homeSearchSchema.parse({ sort })).toEqual({ genres: [], sort });
  });

  it.each([["rating"], [3], [null]])("falls back to popular for the sort %j", (sort) => {
    expect(homeSearchSchema.parse({ sort })).toEqual({ genres: [], sort: "popular" });
  });
});

describe("genreIdsSchema", () => {
  it("rejects what the url fallback hides", () => {
    expect(genreIdsSchema.safeParse([1.5]).success).toBe(false);
    expect(
      genreIdsSchema.safeParse(Array.from({ length: 31 }, (_, index) => index + 1)).success,
    ).toBe(false);
  });
});
