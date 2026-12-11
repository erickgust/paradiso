import { describe, expect, it } from "vitest";
import { mergePages, nextPage } from "./paged-movies";

describe("nextPage", () => {
  it("returns the following page", () => {
    expect(nextPage(1, 3)).toBe(2);
  });

  it("returns undefined on the last page", () => {
    expect(nextPage(3, 3)).toBeUndefined();
  });

  it("returns undefined when there are no results", () => {
    expect(nextPage(1, 0)).toBeUndefined();
  });

  it("stops at the TMDB page cap", () => {
    expect(nextPage(499, 9000)).toBe(500);
    expect(nextPage(500, 9000)).toBeUndefined();
  });
});

describe("mergePages", () => {
  it("keeps the first occurrence and the order", () => {
    const a = { id: 1 };
    const b = { id: 2 };
    const c = { id: 3 };

    expect(mergePages([{ results: [a, b] }, { results: [{ id: 2 }, c] }])).toEqual([a, b, c]);
  });

  it("returns an empty list without pages", () => {
    expect(mergePages([])).toEqual([]);
  });
});
