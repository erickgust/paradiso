import { describe, expect, it } from "vitest";
import { genreIdsSchema, parseHomeSearch } from "./genre-search";

describe("parseHomeSearch", () => {
  it("defaults to no genres", () => {
    expect(parseHomeSearch({})).toEqual({ genres: [], sort: "popular" });
  });

  it("keeps a valid selection", () => {
    expect(parseHomeSearch({ genres: [16, 35] })).toEqual({
      genres: [16, 35],
      sort: "popular",
    });
  });

  it.each([["16"], [[1.5]], [[-1]], [Array.from({ length: 31 }, (_, index) => index + 1)]])(
    "falls back to no genres for %j",
    (genres) => {
      expect(parseHomeSearch({ genres })).toEqual({ genres: [], sort: "popular" });
    },
  );

  it.each([["score"], ["newest"]])("keeps the %s sort", (sort) => {
    expect(parseHomeSearch({ sort })).toEqual({ genres: [], sort });
  });

  it.each([["rating"], [3], [null]])("falls back to popular for the sort %j", (sort) => {
    expect(parseHomeSearch({ sort })).toEqual({ genres: [], sort: "popular" });
  });
});

describe("parseHomeSearch extras", () => {
  it("drops unknown keys", () => {
    const search = { genres: [16], sort: "score", page: 2 };
    expect(parseHomeSearch(search)).toEqual({
      genres: [16],
      sort: "score",
    });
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
