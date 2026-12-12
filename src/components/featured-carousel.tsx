import { Link } from "@tanstack/react-router";
import { useState } from "react";
import ArrowLeft from "@/assets/icons/arrow-left.svg?react";
import ArrowRight from "@/assets/icons/arrow-right.svg?react";
import Play from "@/assets/icons/play.svg?react";
import { VideoLink } from "@/components/video-link";
import type { GenreList } from "@/services/genres-services";
import type { FeaturedMovie } from "@/utils/featured-movies";
import { formatDate } from "@/utils/format-date";
import { genreName } from "@/utils/genre-name";
import { heroTitleSize } from "@/utils/hero-title-size";
import { longestWordLength } from "@/utils/longest-word";
import { tmdbImageUrl } from "@/utils/tmdb-image";

type FeaturedCarouselProps = {
  movies: Array<FeaturedMovie>;
  genres: GenreList;
};

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream";

const actionButton = `inline-flex h-11 items-center gap-2.5 border border-transparent px-4 text-xs mono text-cream no-underline transition-[transform,background-color,border-color] duration-150 ease-out-quint hover:border-cream/60 hover:bg-cream/6 active:scale-97 motion-reduce:active:scale-100 ${focusRing}`;

const arrowButton = `flex size-11 cursor-pointer items-center justify-center bg-transparent text-cream ${focusRing}`;

export function FeaturedCarousel({ movies, genres }: FeaturedCarouselProps) {
  const [index, setIndex] = useState(0);
  const movie = movies[index];

  if (movie === undefined) {
    return null;
  }

  const size = heroTitleSize(movie.title);
  const date = formatDate(movie.releaseDate);
  const genre = genreName(movie.genreIds, genres);
  const counter = `${String(index + 1).padStart(2, "0")} / ${String(movies.length).padStart(2, "0")}`;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Filmes em destaque"
      className="relative h-161 overflow-hidden bg-ink text-cream md:h-182"
    >
      <img
        key={movie.id}
        src={tmdbImageUrl("w1280", movie.backdropPath)}
        srcSet={`${tmdbImageUrl("w780", movie.backdropPath)} 780w, ${tmdbImageUrl("w1280", movie.backdropPath)} 1280w`}
        sizes="100vw"
        alt=""
        fetchPriority={index === 0 ? "high" : "auto"}
        className="absolute inset-0 size-full object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[62%] bg-linear-to-b from-transparent to-black/50 md:h-3/5"
      />

      <div className="absolute inset-x-0 bottom-4 md:bottom-12">
        <div className="mx-auto flex max-w-360 flex-col gap-4 px-5 md:gap-5 md:px-16">
          <div
            aria-live="polite"
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} de ${movies.length}`}
            className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-8"
          >
            <div className="@container flex min-w-0 flex-col gap-3 md:flex-1 md:gap-4">
              <div className="flex flex-col gap-1">
                <span className="cap font-semibold text-cream/70">Em destaque</span>
                <h2
                  className="hero-title font-normal"
                  style={{
                    "--longest-word": longestWordLength(movie.title),
                    "--hero-size": `${size.base}px`,
                    "--hero-size-md": `${size.md}px`,
                  }}
                >
                  {movie.title}
                </h2>
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-2xs mono leading-[1.3]">
                {date !== "" && (
                  <>
                    <dt className="text-cream/70">Nos cinemas</dt>
                    <dd className="text-cream">{date}</dd>
                  </>
                )}
                {genre !== "" && (
                  <>
                    <dt className="text-cream/70">Gênero</dt>
                    <dd className="text-cream">{genre}</dd>
                  </>
                )}
              </dl>
            </div>

            <div className="flex items-end justify-between md:flex-col md:items-end md:justify-start md:gap-5">
              <div className="-ml-4 flex md:order-last md:-mr-4 md:ml-0">
                {movie.trailerKey !== null && (
                  <VideoLink
                    videoKey={movie.trailerKey}
                    title={`Trailer de ${movie.title}`}
                    className={actionButton}
                  >
                    <Play aria-hidden="true" className="h-2.75 w-2.25" />
                    Trailer
                  </VideoLink>
                )}
                <Link
                  to="/$movieId"
                  params={{ movieId: String(movie.id) }}
                  className={actionButton}
                >
                  Detalhes
                  <ArrowRight aria-hidden="true" className="h-2.5 w-4 -translate-y-[0.5px]" />
                </Link>
              </div>
              {movie.score !== null && (
                <div
                  role="img"
                  aria-label={`Nota no TMDB: ${movie.score}`}
                  className="flex flex-col items-end"
                >
                  <span className="cap text-cream/85" aria-hidden="true">
                    TMDB
                  </span>
                  <span className="text-heading-sm md:text-heading" aria-hidden="true">
                    {movie.score}
                  </span>
                </div>
              )}
            </div>
          </div>

          {movies.length > 1 && (
            <div className="flex items-center justify-between border-t border-cream/35 pt-1">
              <div aria-hidden="true" className="flex gap-1.5">
                {movies.map((slide, slideIndex) => (
                  <span
                    key={slide.id}
                    className={`h-0.5 w-5 md:w-6 ${slideIndex === index ? "bg-cream" : "bg-cream/35"}`}
                  />
                ))}
              </div>
              <div className="flex items-center">
                <button
                  type="button"
                  aria-label="Filme em destaque anterior"
                  onClick={() => setIndex((index - 1 + movies.length) % movies.length)}
                  className={arrowButton}
                >
                  <ArrowLeft aria-hidden="true" className="h-2.5 w-4" />
                </button>
                <span aria-hidden="true" className="min-w-14 text-center cap">
                  {counter}
                </span>
                <button
                  type="button"
                  aria-label="Próximo filme em destaque"
                  onClick={() => setIndex((index + 1) % movies.length)}
                  className={arrowButton}
                >
                  <ArrowRight aria-hidden="true" className="h-2.5 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
