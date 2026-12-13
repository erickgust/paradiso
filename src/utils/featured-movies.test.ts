import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchFeaturedMovies } from "./featured-movies";
import type { TmdbImage } from "./most-voted-image";
import type { Video } from "./trailer";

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

const extras = (
  videos: Array<Video> = [],
  backdrops: Array<TmdbImage> = [],
  posters: Array<TmdbImage> = [],
) => Response.json({ videos: { results: videos }, images: { backdrops, posters } });

function emptyExtrasFor(ids: Array<number>) {
  return Object.fromEntries(ids.map((id) => [`movie/${id}`, () => extras()]));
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
      ...emptyExtrasFor([1, 4, 5, 6]),
    });

    const featured = await fetchFeaturedMovies();

    expect(featured?.map((movie) => movie.id)).toEqual([1, 4, 5]);
  });

  it("shapes each film", async () => {
    stubTmdb({
      "movie/now_playing": () => Response.json({ results: [nowPlayingMovie(1)] }),
      "movie/1": () =>
        extras([
          { key: "abc", name: "Trailer", site: "YouTube", type: "Trailer", iso_639_1: "pt" },
        ]),
    });

    await expect(fetchFeaturedMovies()).resolves.toEqual([
      {
        id: 1,
        title: "Filme 1",
        backdropPath: "/backdrop-1.jpg",
        posterPath: null,
        releaseDate: "2026-11-14",
        genreIds: [18],
        score: 81,
        trailerKey: "abc",
      },
    ]);
  });

  it("uses the most voted backdrop", async () => {
    stubTmdb({
      "movie/now_playing": () => Response.json({ results: [nowPlayingMovie(1)] }),
      "movie/1": () =>
        extras(
          [],
          [
            { file_path: "/few.jpg", iso_639_1: null, vote_average: 5, vote_count: 2 },
            { file_path: "/many.jpg", iso_639_1: null, vote_average: 5, vote_count: 9 },
          ],
        ),
    });

    const featured = await fetchFeaturedMovies();

    expect(featured?.[0]?.backdropPath).toBe("/many.jpg");
  });

  it("uses the most voted textless poster", async () => {
    stubTmdb({
      "movie/now_playing": () => Response.json({ results: [nowPlayingMovie(1)] }),
      "movie/1": () =>
        extras(
          [],
          [],
          [
            { file_path: "/pt.jpg", iso_639_1: "pt", vote_average: 9, vote_count: 50 },
            { file_path: "/few.jpg", iso_639_1: null, vote_average: 5, vote_count: 2 },
            { file_path: "/many.jpg", iso_639_1: null, vote_average: 5, vote_count: 9 },
          ],
        ),
    });

    const featured = await fetchFeaturedMovies();

    expect(featured?.[0]?.posterPath).toBe("/many.jpg");
  });

  it("keeps the film with its default backdrop and no trailer when the extras call fails", async () => {
    stubTmdb({
      "movie/now_playing": () => Response.json({ results: [nowPlayingMovie(1)] }),
      "movie/1": () => new Response("", { status: 500 }),
    });

    const featured = await fetchFeaturedMovies();

    expect(featured).toHaveLength(1);
    expect(featured?.[0]?.backdropPath).toBe("/backdrop-1.jpg");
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
      ...emptyExtrasFor([1, 2]),
    });

    const featured = await fetchFeaturedMovies();

    expect(featured?.map((movie) => movie.id)).toEqual([1, 2]);
  });

  it("returns no films when now playing is empty", async () => {
    stubTmdb({ "movie/now_playing": () => Response.json({ results: [] }) });

    await expect(fetchFeaturedMovies()).resolves.toEqual([]);
  });
});
