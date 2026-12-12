import { describe, expect, it } from "vitest";
import { searchQueryOptions } from "@/utils/search-query";

const keyOf = (text: string) => searchQueryOptions(text).queryKey;

describe("searchQueryOptions", () => {
  it("shares one entry for every text too short to search", () => {
    expect(keyOf("")).toEqual(["search", ""]);
    expect(keyOf("a")).toEqual(keyOf(""));
    expect(keyOf("  b  ")).toEqual(keyOf(""));
  });

  it("ignores spaces around the text", () => {
    expect(keyOf("  clube ")).toEqual(["search", "clube"]);
  });

  it("keeps results for an hour", () => {
    expect(searchQueryOptions("clube").staleTime).toBe(60 * 60 * 1000);
    expect(searchQueryOptions("clube").gcTime).toBe(60 * 60 * 1000);
  });
});
