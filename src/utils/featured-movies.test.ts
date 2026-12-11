import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchFeaturedMovies } from "./featured-movies";

function stubTmdb(routes: Record<string, () => Response>) {
  vi.stubGlobal(
    "fetch",
    vi.fn((url: URL) => {
      const route = Object.keys(routes).find((path) => url.pathname.endsWith(path));
      return Promise.resolve(route ? routes[route]() : new Response("", { status: 500 }));
    }),
  );
}

const nowPlayingMovie = (
  id: number,
  overrides: Partial<{ backdrop_path: string | null; adult: boolean }> = {},
) => ({
  id,
  title: `Filme ${id}`,
  backdrop_path: `/backdrop-${id}.jpg`,
  release_date: "2026-11-14",
  genre_ids: [18],
  vote_average: 8.1,
  vote_count: 120,
  ...overrides,
});

const noVideos = () => Response.json({ results: [] });

function emptyVideosFor(ids: Array<number>) {
  return Object.fromEntries(ids.map((id) => [`movie/${id}/videos`, noVideos]));
}

describe("fetchFeaturedMovies", () => {
  beforeEach(() => {
    vi.stubEnv("TMDB_API_READ_TOKEN", "token");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("keeps the first three usable films, in order", async () => {
    stubTmdb({
      "movie/now_playing": () =>
        Response.json({
          results: [
            nowPlayingMovie(1),
            nowPlayingMovie(2, { backdrop_path: null }),
            nowPlayingMovie(3, { adult: true }),
            nowPlayingMovie(4),
            nowPlayingMovie(5),
            nowPlayingMovie(6),
          ],
        }),
      ...emptyVideosFor([1, 4, 5, 6]),
    });

    const featured = await fetchFeaturedMovies();

    expect(featured?.map((movie) => movie.id)).toEqual([1, 4, 5]);
  });

  it("shapes each film", async () => {
    stubTmdb({
      "movie/now_playing": () => Response.json({ results: [nowPlayingMovie(1)] }),
      "movie/1/videos": () =>
        Response.json({
          results: [
            { key: "abc", name: "Trailer", site: "YouTube", type: "Trailer", iso_639_1: "pt" },
          ],
        }),
    });

    await expect(fetchFeaturedMovies()).resolves.toEqual([
      {
        id: 1,
        title: "Filme 1",
        backdropPath: "/backdrop-1.jpg",
        releaseDate: "2026-11-14",
        genreIds: [18],
        score: 81,
        trailerKey: "abc",
      },
    ]);
  });

  it("only drops the trailer when the videos call fails", async () => {
    stubTmdb({
      "movie/now_playing": () => Response.json({ results: [nowPlayingMovie(1)] }),
      "movie/1/videos": () => new Response("", { status: 500 }),
    });

    const featured = await fetchFeaturedMovies();

    expect(featured).toHaveLength(1);
    expect(featured?.[0]?.trailerKey).toBeNull();
  });

  it("returns null when the now playing call fails", async () => {
    stubTmdb({ "movie/now_playing": () => new Response("", { status: 500 }) });

    await expect(fetchFeaturedMovies()).resolves.toBeNull();
  });

  it("returns the films there are when fewer than three are usable", async () => {
    stubTmdb({
      "movie/now_playing": () =>
        Response.json({ results: [nowPlayingMovie(1), nowPlayingMovie(2)] }),
      ...emptyVideosFor([1, 2]),
    });

    const featured = await fetchFeaturedMovies();

    expect(featured?.map((movie) => movie.id)).toEqual([1, 2]);
  });

  it("returns no films when now playing is empty", async () => {
    stubTmdb({ "movie/now_playing": () => Response.json({ results: [] }) });

    await expect(fetchFeaturedMovies()).resolves.toEqual([]);
  });
});
