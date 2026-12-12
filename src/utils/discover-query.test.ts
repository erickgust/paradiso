import { describe, expect, it } from "vitest";
import { discoverQuery } from "./discover-query";

const base = {
  language: "pt-BR",
  include_adult: "false",
  include_video: "false",
  page: "1",
  with_genres: "16,35",
};

describe("discoverQuery", () => {
  it("sorts released movies by popularity with a vote floor", () => {
    expect(discoverQuery([16, 35], "popular", new Date("2026-12-11T12:00:00Z"), 1)).toEqual({
      ...base,
      sort_by: "popularity.desc",
      "primary_release_date.lte": "2026-12-11",
      "vote_count.gte": "100",
    });
  });

  it("sorts by score with a vote floor", () => {
    expect(discoverQuery([16, 35], "score", new Date("2026-12-11T12:00:00Z"), 1)).toEqual({
      ...base,
      sort_by: "vote_average.desc",
      "vote_count.gte": "300",
    });
  });

  it("sorts by release date up to today", () => {
    expect(discoverQuery([16, 35], "newest", new Date("2026-12-11T23:30:00Z"), 1)).toEqual({
      ...base,
      sort_by: "primary_release_date.desc",
      "primary_release_date.lte": "2026-12-11",
      "vote_count.gte": "10",
    });
  });

  it("uses the UTC date", () => {
    expect(discoverQuery([16, 35], "newest", new Date("2026-12-12T01:00:00Z"), 1)).toMatchObject({
      "primary_release_date.lte": "2026-12-12",
    });
  });

  it("sends no genres as an empty string", () => {
    expect(discoverQuery([], "popular", new Date(), 1).with_genres).toBe("");
  });

  it("requests the given page", () => {
    expect(discoverQuery([16, 35], "popular", new Date("2026-12-11T12:00:00Z"), 3).page).toBe("3");
  });
});
