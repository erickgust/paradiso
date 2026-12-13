import { clsx as cn } from "cn/lite";
import { Link } from "@tanstack/react-router";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from "@ui-sdk/react/carousel";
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

type FeaturedSlideProps = {
  movie: FeaturedMovie;
  genres: GenreList;
  first: boolean;
  withControls: boolean;
};

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream";

const actionButton = `inline-flex h-11 items-center gap-2.5 border border-transparent px-4 text-xs mono text-cream no-underline transition-transform duration-150 ease-out-quint hover:border-cream/60 hover:bg-cream/6 active:scale-97 motion-reduce:active:scale-100 ${focusRing}`;

const arrowButton = `flex size-11 cursor-pointer items-center justify-center bg-transparent text-cream transition-transform duration-150 ease-out-quint active:scale-97 motion-reduce:active:scale-100 ${focusRing}`;

function FeaturedSlide({ movie, genres, first, withControls }: FeaturedSlideProps) {
  const size = heroTitleSize(movie.title);
  const date = formatDate(movie.releaseDate);
  const genre = genreName(movie.genreIds, genres);

  return (
    <>
      <picture>
        {movie.posterPath !== null && (
          <source
            media="(width < 32rem)"
            srcSet={`${tmdbImageUrl("w500", movie.posterPath)} 500w, ${tmdbImageUrl("w780", movie.posterPath)} 780w`}
            sizes="100vw"
          />
        )}
        <img
          src={tmdbImageUrl("w1280", movie.backdropPath)}
          srcSet={`${tmdbImageUrl("w780", movie.backdropPath)} 780w, ${tmdbImageUrl("w1280", movie.backdropPath)} 1280w`}
          sizes="100vw"
          alt=""
          draggable={false}
          loading={first ? "eager" : "lazy"}
          fetchPriority={first ? "high" : "auto"}
          className="absolute inset-0 size-full object-cover"
        />
      </picture>
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[62%] bg-linear-to-b from-transparent to-black/50 md:h-3/5"
      />
      <div
        className={cn(
          "absolute inset-x-0",
          withControls ? "bottom-20.25 md:bottom-29.25" : "bottom-4 md:bottom-12",
        )}
      >
        <div className="mx-auto max-w-360 px-5 md:px-16">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-8">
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
        </div>
      </div>
    </>
  );
}

export function FeaturedCarousel({ movies, genres }: FeaturedCarouselProps) {
  if (movies.length === 0) {
    return null;
  }

  const withControls = movies.length > 1;
  const total = String(movies.length).padStart(2, "0");

  return (
    <Carousel
      loop
      data-featured
      aria-label="Filmes em destaque"
      className="relative h-161 overflow-hidden bg-ink text-cream md:h-182"
    >
      {({ page }) => (
        <>
          <CarouselViewport className="no-scrollbar size-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cream">
            <CarouselContent className="h-full">
              {movies.map((movie, index) => (
                <CarouselItem
                  key={movie.id}
                  aria-label={`${index + 1} de ${movies.length}`}
                  className="relative h-full basis-full"
                >
                  <FeaturedSlide
                    movie={movie}
                    genres={genres}
                    first={index === 0}
                    withControls={withControls}
                  />
                </CarouselItem>
              ))}
            </CarouselContent>
          </CarouselViewport>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-linear-to-b from-black/40 to-transparent md:h-40"
          />

          {withControls && (
            <div className="absolute inset-x-0 bottom-4 md:bottom-12">
              <div className="mx-auto max-w-360 px-5 md:px-16">
                <div className="flex items-center justify-between border-t border-cream/35 pt-1">
                  <div aria-hidden="true" className="flex gap-1.5">
                    {movies.map((slide, slideIndex) => (
                      <span
                        key={slide.id}
                        className={cn(
                          "h-0.5 w-5 md:w-6",
                          slideIndex === page - 1 ? "bg-cream" : "bg-cream/35",
                        )}
                      />
                    ))}
                  </div>
                  <div className="flex items-center">
                    <CarouselPrevious
                      aria-label="Filme em destaque anterior"
                      className={arrowButton}
                    >
                      <ArrowLeft aria-hidden="true" className="h-2.5 w-4" />
                    </CarouselPrevious>
                    <span aria-hidden="true" className="min-w-14 text-center cap">
                      {`${String(page).padStart(2, "0")} / ${total}`}
                    </span>
                    <CarouselNext aria-label="Próximo filme em destaque" className={arrowButton}>
                      <ArrowRight aria-hidden="true" className="h-2.5 w-4" />
                    </CarouselNext>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </Carousel>
  );
}
