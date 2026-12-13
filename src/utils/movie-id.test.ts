import { describe, expect, it } from "vitest";
import { isMovieId } from "./movie-id";

describe("isMovieId", () => {
  it.each([["550"], ["0"]])("accepts %j", (value) => {
    expect(isMovieId(value)).toBe(true);
  });

  it.each([[""], ["abc"], ["55a"], ["-1"], ["1.5"], [" 550"]])("rejects %j", (value) => {
    expect(isMovieId(value)).toBe(false);
  });
});
