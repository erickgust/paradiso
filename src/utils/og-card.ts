import { titleLength } from "@/utils/longest-word";
import type { MovieDetails } from "@/utils/movie-details";

const descriptionLimit = 160;
const shownDirectors = 2;
const list = new Intl.ListFormat("pt-BR", { type: "conjunction" });

export const ogImageSize = { width: 1200, height: 630 };

export type OgFact = { label: string; lines: Array<string> };

export type OgCard = {
  title: string;
  titleSize: number;
  caption: string;
  score: number | null;
  facts: Array<OgFact>;
  posterPath: string | null;
};

type MetaTag = { name?: string; property?: string; content: string };

export function ogDescription(overview: string) {
  const text = overview.trim().replaceAll(/\s+/g, " ");

  if (text.length <= descriptionLimit) {
    return text;
  }

  const cut = text.slice(0, descriptionLimit);
  const lastSpace = cut.lastIndexOf(" ");
  const words = lastSpace > 0 ? cut.slice(0, lastSpace) : cut.slice(0, -1);

  return `${words.replace(/[\s\p{P}]+$/u, "")}…`;
}

export function ogTitleSize(title: string) {
  const length = titleLength(title);

  if (length <= 12) {
    return 112;
  }

  return length <= 24 ? 88 : 64;
}

function directorsOf(movie: MovieDetails) {
  return movie.crew.find((credit) => credit.job === "Direção")?.names ?? [];
}

export function toOgCard(movie: MovieDetails): OgCard {
  const directors = directorsOf(movie);
  const hidden = directors.length - shownDirectors;
  const facts: Array<OgFact> = [
    {
      label: "Direção",
      lines: [...directors.slice(0, shownDirectors), ...(hidden > 0 ? [`e mais ${hidden}`] : [])],
    },
    { label: "Lançamento", lines: [movie.releaseDate].filter(Boolean) },
    { label: "Duração", lines: [movie.duration].filter(Boolean) },
  ];

  return {
    title: movie.title,
    titleSize: ogTitleSize(movie.title),
    caption: [...movie.genres.map((genre) => genre.name), movie.year].filter(Boolean).join(" · "),
    score: movie.userRating,
    facts: facts.filter((fact) => fact.lines.length > 0),
    posterPath: movie.posterPath,
  };
}

function imageAlt(movie: MovieDetails) {
  const directors = directorsOf(movie);

  return [
    [movie.title, movie.year].filter(Boolean).join(", "),
    list.format(movie.genres.map((genre) => genre.name)),
    directors.length > 0 ? `Direção de ${list.format(directors)}` : "",
    movie.userRating !== null ? `TMDB ${movie.userRating}` : "",
  ]
    .flatMap((sentence) => (sentence ? [`${sentence}.`] : []))
    .join(" ");
}

function imageTags(url: string, alt: string): Array<MetaTag> {
  return [
    { property: "og:image", content: url },
    { property: "og:image:type", content: "image/jpeg" },
    { property: "og:image:width", content: String(ogImageSize.width) },
    { property: "og:image:height", content: String(ogImageSize.height) },
    { property: "og:image:alt", content: alt },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}

export function siteMeta(origin: string): Array<MetaTag> {
  return [
    { property: "og:site_name", content: "Paradiso" },
    { property: "og:title", content: "Paradiso" },
    { property: "og:type", content: "website" },
    { property: "og:locale", content: "pt_BR" },
    ...imageTags(`${origin}/og/home.jpg`, "Paradiso. Filmes em cartaz, com notas do TMDB."),
  ];
}

export function filmMeta(movie: MovieDetails, origin: string): Array<MetaTag> {
  const description = ogDescription(movie.overview);

  return [
    { property: "og:title", content: movie.year ? `${movie.title} (${movie.year})` : movie.title },
    { property: "og:type", content: "video.movie" },
    { property: "og:url", content: `${origin}/${movie.id}` },
    ...(description
      ? [
          { property: "og:description", content: description },
          { name: "description", content: description },
        ]
      : []),
    ...imageTags(`${origin}/og/film/${movie.id}.jpg`, imageAlt(movie)),
  ];
}
