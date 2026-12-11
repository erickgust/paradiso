import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchGenresOrNone } from "./optional-genres";

describe("fetchGenresOrNone", () => {
  beforeEach(() => {
    vi.stubEnv("TMDB_API_READ_TOKEN", "token");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("returns the genres TMDB sends", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(Response.json({ genres: [{ id: 18, name: "Drama" }] }))),
    );

    await expect(fetchGenresOrNone()).resolves.toEqual({ genres: [{ id: 18, name: "Drama" }] });
  });

  it("returns no genres instead of failing when TMDB fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(new Response("", { status: 500 }))),
    );

    await expect(fetchGenresOrNone()).resolves.toEqual({ genres: [] });
  });
});
