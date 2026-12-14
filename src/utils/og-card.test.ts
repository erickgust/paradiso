import { describe, expect, it } from "vitest";
import type { MovieDetails } from "./movie-details";
import { filmMeta, ogDescription, ogTitleSize, siteMeta, toOgCard } from "./og-card";

const movie: MovieDetails = {
  cast: [],
  recommendations: [],
  trailer: null,
  videos: [],
  ageRestriction: "18",
  country: "BR",
  origin: "",
  votes: "30.000 votos",
  reviews: null,
  reviewCount: 0,
  complete: true,
  id: 550,
  title: "Clube da Luta",
  overview: "Um homem deprimido conhece um vendedor de sabão.",
  posterPath: "/poster.jpg",
  genres: [
    { id: 18, name: "Drama" },
    { id: 53, name: "Thriller" },
  ],
  crew: [
    { job: "Direção", names: ["David Fincher"] },
    { job: "Roteiro", names: ["Jim Uhls"] },
  ],
  directors: ["David Fincher"],
  releaseDate: "15 de out. de 1999",
  year: "1999",
  duration: "2h 19m",
  userRating: 84,
};

describe("ogDescription", () => {
  it("keeps a short synopsis whole", () => {
    expect(ogDescription("  Curta  e\nsimples. ")).toBe("Curta e simples.");
  });

  it("cuts a long synopsis at a word, within 160 characters", () => {
    const text = `${"palavra ".repeat(30)}fim.`;
    const description = ogDescription(text);

    expect(description.length).toBeLessThanOrEqual(160);
    expect(description.endsWith("palavra…")).toBe(true);
  });

  it("drops punctuation left before the ellipsis", () => {
    const text = `${"a".repeat(150)}, ${"b".repeat(20)}`;

    expect(ogDescription(text)).toBe(`${"a".repeat(150)}…`);
  });
});

describe("ogTitleSize", () => {
  it("steps down with the title's length", () => {
    expect(ogTitleSize("Salt Hour")).toBe(112);
    expect(ogTitleSize("Um título de vinte letras")).toBe(64);
    expect(ogTitleSize("Título médio aqui")).toBe(88);
  });
});

describe("toOgCard", () => {
  it("lists genres and year in the caption and the facts that exist", () => {
    const card = toOgCard(movie);

    expect(card.caption).toBe("Drama · Thriller · 1999");
    expect(card.score).toBe(84);
    expect(card.facts).toEqual([
      { label: "Direção", lines: ["David Fincher"] },
      { label: "Lançamento", lines: ["15 de out. de 1999"] },
      { label: "Duração", lines: ["2h 19m"] },
    ]);
  });

  it("shows two directors and counts the rest", () => {
    const card = toOgCard({
      ...movie,
      directors: ["A", "B", "C", "D"],
    });

    expect(card.facts[0]).toEqual({ label: "Direção", lines: ["A", "B", "e mais 2"] });
  });

  it("leaves out empty facts", () => {
    const card = toOgCard({
      ...movie,
      crew: [],
      directors: [],
      duration: "",
      releaseDate: "",
      year: "",
    });

    expect(card.facts).toEqual([]);
    expect(card.caption).toBe("Drama · Thriller");
  });
});

describe("filmMeta", () => {
  const meta = filmMeta(movie, "https://paradiso.example");
  const content = (key: string) =>
    meta.find((tag) => tag.property === key || tag.name === key)?.content;

  it("points at the film's own image with an absolute URL", () => {
    expect(content("og:image")).toBe("https://paradiso.example/og/film/550.jpg");
    expect(content("og:url")).toBe("https://paradiso.example/550");
    expect(content("og:title")).toBe("Clube da Luta (1999)");
    expect(content("og:type")).toBe("video.movie");
    expect(content("twitter:card")).toBe("summary_large_image");
  });

  it("describes the image in words", () => {
    expect(content("og:image:alt")).toBe(
      "Clube da Luta, 1999. Drama e Thriller. Direção de David Fincher. TMDB 84.",
    );
  });

  it("omits the description when there is no synopsis", () => {
    const tags = filmMeta({ ...movie, overview: "" }, "https://paradiso.example");

    expect(tags.some((tag) => tag.property === "og:description")).toBe(false);
  });
});

describe("siteMeta", () => {
  it("uses the static homepage image", () => {
    expect(siteMeta("https://paradiso.example")).toContainEqual({
      property: "og:image",
      content: "https://paradiso.example/og/home.jpg",
    });
  });
});
