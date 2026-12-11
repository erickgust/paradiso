import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReviewsReq } from "./movie-reviews";
import { fetchReviewsOrNone, reviewInitials, reviewText, toReviews } from "./movie-reviews";

type ReviewReq = ReviewsReq["results"][number];

function review(overrides: Partial<ReviewReq> = {}): ReviewReq {
  return {
    id: "r1",
    author: "beanogueira",
    author_details: {
      name: "Beatriz Nogueira",
      username: "beanogueira",
      avatar_path: null,
      rating: 8,
    },
    content: "Muito bom.",
    created_at: "2026-11-16T10:00:00.000Z",
    url: "https://www.themoviedb.org/review/r1",
    ...overrides,
  };
}

function details(overrides: Partial<ReviewReq["author_details"]>) {
  return { ...review().author_details, ...overrides };
}

describe("fetchReviewsOrNone", () => {
  beforeEach(() => {
    vi.stubEnv("TMDB_API_READ_TOKEN", "token");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("asks TMDB for the movie's English reviews", async () => {
    const fetchMock = vi.fn((_url: URL) =>
      Promise.resolve(Response.json({ results: [review()], total_results: 1 })),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchReviewsOrNone("550")).resolves.toEqual({
      results: [review()],
      total_results: 1,
    });
    const url = fetchMock.mock.calls[0]?.[0];
    expect(url?.pathname).toBe("/3/movie/550/reviews");
    expect(url?.searchParams.get("language")).toBe("en-US");
  });

  it("returns null instead of failing when TMDB fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(new Response("", { status: 500 }))),
    );

    await expect(fetchReviewsOrNone("550")).resolves.toBeNull();
  });
});

describe("toReviews", () => {
  it("marks a failed call with null reviews", () => {
    expect(toReviews(null)).toEqual({ reviews: null, reviewCount: 0 });
  });

  it("keeps the three newest reviews and TMDB's total", () => {
    const results = ["2026-11-14", "2026-11-17", "2026-11-15", "2026-11-16"].map((day, index) =>
      review({ id: `r${index}`, created_at: `${day}T10:00:00.000Z` }),
    );

    const { reviews, reviewCount } = toReviews({ results, total_results: 12 });

    expect(reviews?.map((item) => item.date)).toEqual([
      "17 nov 2026",
      "16 nov 2026",
      "15 nov 2026",
    ]);
    expect(reviewCount).toBe(12);
  });

  it("shapes a review for the page", () => {
    expect(toReviews({ results: [review()], total_results: 1 }).reviews).toEqual([
      {
        id: "r1",
        name: "Beatriz Nogueira",
        username: "beanogueira",
        initials: "BN",
        avatarPath: null,
        rating: 8,
        text: "Muito bom.",
        date: "16 nov 2026",
        url: "https://www.themoviedb.org/review/r1",
      },
    ]);
  });

  it("falls back to the username, then the author, for the name", () => {
    const byUsername = review({ author_details: details({ name: "  " }) });
    const byAuthor = review({
      author: "anon",
      author_details: details({ name: "", username: "" }),
    });

    const [first, second] =
      toReviews({ results: [byUsername, byAuthor], total_results: 2 }).reviews ?? [];

    expect(first?.name).toBe("beanogueira");
    expect(second?.name).toBe("anon");
  });

  it("keeps TMDB avatars and drops old gravatar paths", () => {
    const tmdb = review({ id: "a", author_details: details({ avatar_path: "/abc.jpg" }) });
    const gravatar = review({
      id: "b",
      author_details: details({ avatar_path: "/https://www.gravatar.com/avatar/x.jpg" }),
    });

    const shaped = toReviews({ results: [tmdb, gravatar], total_results: 2 }).reviews ?? [];

    expect(shaped.map((item) => item.avatarPath)).toEqual(["/abc.jpg", null]);
  });

  it("keeps a missing rating as null", () => {
    const unrated = review({ author_details: details({ rating: null }) });

    expect(toReviews({ results: [unrated], total_results: 1 }).reviews?.[0]?.rating).toBeNull();
  });
});

describe("reviewInitials", () => {
  it.each([
    ["Beatriz Nogueira", "BN"],
    ["Theo Mbeki Lindgren", "TL"],
    ["cinephile_kowalczyk", "c"],
    ["Élodie", "É"],
    ["123 Filmes", ""],
    ["🎬 Fã", ""],
    ["", ""],
  ])("%j → %j", (name, initials) => {
    expect(reviewInitials(name)).toBe(initials);
  });
});

describe("reviewText", () => {
  it("turns TMDB's markdown into plain text", () => {
    expect(
      reviewText("**Ótimo** filme.\r\nVeja [o trailer](https://x.test) e *pense*.\n\n\n\nFim.  "),
    ).toBe("Ótimo filme.\nVeja o trailer e pense.\n\nFim.");
  });

  it("removes HTML tags but keeps angle brackets in plain text", () => {
    expect(
      reviewText(
        "<article>\n  <h1>Título</h1>\n  <p><em>'Filme'</em> é 3 < 5 > 2.</p>\n</article>",
      ),
    ).toBe("Título\n  'Filme' é 3 < 5 > 2.");
  });

  it.each([
    ["Melhor filme do ano <sarcasm>", "Melhor filme do ano <sarcasm>"],
    ["Dirigido por <insert name here>", "Dirigido por <insert name here>"],
    ["Amei <3", "Amei <3"],
  ])("keeps joke brackets in %j", (content, text) => {
    expect(reviewText(content)).toBe(text);
  });

  it("keeps a lone asterisk", () => {
    expect(reviewText("Nota 5 * 2")).toBe("Nota 5 * 2");
  });
});
