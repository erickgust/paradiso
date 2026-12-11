import { describe, expect, it } from "vitest";
import { tmdbScore } from "./tmdb-score";

describe("tmdbScore", () => {
  it("turns the 0-10 average into a rounded 0-100 score", () => {
    expect(tmdbScore(8.43, 1000)).toBe(84);
    expect(tmdbScore(6.65, 10)).toBe(67);
  });

  it("has no score when nobody has voted", () => {
    expect(tmdbScore(0, 0)).toBeNull();
  });
});
