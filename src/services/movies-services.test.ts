import { describe, expect, it } from "vitest";
import { movieReq } from "@/testing/movie-req";
import {
  featuredPolicy,
  movieReqSchema,
  searchQueryOptions,
  searchSchema,
} from "./movies-services";

describe("movieReqSchema", () => {
  it("accepts a movie without a poster", () => {
    expect(movieReqSchema.parse(movieReq({ poster_path: null })).poster_path).toBeNull();
  });
});

describe("searchSchema", () => {
  it("accepts a result without a poster, a release date or the adult flag", () => {
    const result = {
      id: 1,
      title: "Filme",
      release_date: "",
      poster_path: null,
      genre_ids: [],
      vote_average: 0,
      vote_count: 0,
    };

    expect(searchSchema.parse({ results: [result] }).results[0]?.poster_path).toBeNull();
  });
});

describe("featuredPolicy", () => {
  it("doesn't cache an empty list, which means the films failed to load", () => {
    expect(featuredPolicy.entry([]).cacheable).toBe(false);
  });
});

const keyOf = (text: string) => searchQueryOptions(text).queryKey;

describe("searchQueryOptions", () => {
  it("shares one entry for every text too short to search", () => {
    expect(keyOf("a")).toEqual(keyOf(""));
    expect(keyOf("  b  ")).toEqual(keyOf(""));
    expect(keyOf("cl")).not.toEqual(keyOf(""));
  });

  it("ignores spaces around the text", () => {
    expect(keyOf("  clube ")).toEqual(keyOf("clube"));
    expect(keyOf("clube")).not.toEqual(keyOf("clube da luta"));
  });
});
