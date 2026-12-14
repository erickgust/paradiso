import { clsx as cn } from "cn/lite";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, useHydrated, useLocation } from "@tanstack/react-router";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
  createCarouselController,
} from "@ui-sdk/react/carousel";
import { Fragment, useId, useLayoutEffect, useState } from "react";
import ArrowLeft from "@/assets/icons/arrow-left.svg?react";
import ArrowRight from "@/assets/icons/arrow-right.svg?react";
import DefaultImage from "@/assets/icons/default.svg?react";
import PlayIcon from "@/assets/icons/play.svg?react";
import { primaryButton } from "@/components/button-styles";
import { RetryErrorScreen } from "@/components/error-screen";
import { cardPosterSizes, MovieCard, MovieCardSkeleton } from "@/components/movie-card";
import { pressable } from "@/components/pressable";
import { moreLink, ReviewCard } from "@/components/review-card";
import { ShareButton } from "@/components/share-button";
import { VideoLink } from "@/components/video-link";
import { getMovieById } from "@/services/movies-services";
import { cdnCacheHeaders } from "@/utils/cdn-cache";
import { countLabel } from "@/utils/count-label";
import { longestWordLength, titleLength } from "@/utils/longest-word";
import { isMovieId } from "@/utils/movie-id";
import { filmMeta } from "@/utils/og-card";
import type { MovieDetails as MovieDetailsData } from "@/utils/movie-details";
import { siteOrigin } from "@/utils/site-origin";
import { synopsisExcerpt } from "@/utils/synopsis-excerpt";
import { tmdbImageUrl, tmdbPosterSrcSet } from "@/utils/tmdb-image";
import { dropMissingMaxRes, youtubeThumbnailUrl } from "@/utils/youtube-thumbnail";

function movieQueryOptions(movieId: string) {
  return queryOptions({
    queryKey: ["movie", movieId],
    queryFn: () => getMovieById({ data: movieId }),
    staleTime: 1000 * 60 * 60 * 24,
  });
}

export const Route = createFileRoute("/$movieId")({
  loader: ({ context: { queryClient }, params }) => {
    if (!isMovieId(params.movieId)) {
      throw notFound();
    }

    return queryClient.ensureQueryData(movieQueryOptions(params.movieId));
  },
  head: ({ loaderData }) =>
    loaderData
      ? {
          meta: [
            { title: `${loaderData.title} - Paradiso` },
            ...filmMeta(loaderData, siteOrigin()),
          ],
        }
      : {},
  headers: ({ loaderData }) =>
    cdnCacheHeaders(loaderData?.complete === true ? loaderData : undefined, 60 * 60 * 24),
  component: MovieDetails,
  pendingComponent: MovieDetailsPending,
  pendingMs: 0,
  errorComponent: RetryErrorScreen,
});

const hatch = "bg-hatch outline-1 -outline-offset-1 outline-line";

function Lines({ widths }: { widths: Array<string> }) {
  return (
    <span className="flex flex-col gap-2.5 pt-1">
      {widths.map((width, index) => (
        <span key={index} className={cn("block h-3.5 bg-line", width)} />
      ))}
    </span>
  );
}

function MovieDetailsPending() {
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <>
      <span role="status" className="sr-only">
        Carregando filme
      </span>
      <main
        data-pending
        aria-hidden="true"
        className="flex flex-col gap-14 pb-5 lg:gap-20 lg:pb-20"
      >
        <section className="mx-auto grid w-full max-w-360 lg:grid-cols-[minmax(0,28.5rem)_minmax(0,1fr)] lg:items-start lg:gap-12 lg:px-16 lg:pt-12">
          <div
            data-poster-hero
            className={cn(
              "aspect-2/3 md:mx-auto md:mt-8 md:w-full md:max-w-sm lg:m-0 lg:max-w-none",
              hatch,
            )}
          />

          <div className="flex min-w-0 flex-col gap-6 px-5 pt-5 md:px-16 lg:gap-10 lg:p-0">
            <div className="flex items-start justify-between gap-8">
              <div className="flex flex-1 flex-col gap-2.5">
                <div className="h-2.75 w-24 bg-line" />
                <div className="h-19 w-5/6 bg-line lg:h-27 lg:w-2/3" />
                <div className="h-19 w-1/2 bg-line lg:hidden" />
              </div>
              <div className="hidden flex-none flex-col items-end gap-1.5 lg:flex">
                <div className="h-2.75 w-8.5 bg-line" />
                <div className="h-15 w-18 bg-line" />
                <div className="h-2.75 w-18 bg-line" />
              </div>
            </div>

            <div className="grid grid-cols-2 lg:hidden">
              <dl className="flex flex-col gap-4.5 pr-4">
                <Fact label="Direção">
                  <Lines widths={["w-5/6", "w-3/4"]} />
                </Fact>
                <Fact label="Lançamento">
                  <Lines widths={["w-2/3"]} />
                </Fact>
                <Fact label="Duração">
                  <Lines widths={["w-2/5"]} />
                </Fact>
              </dl>
              <div className="flex flex-col gap-4.5 border-l border-rule pl-4">
                <div className="flex flex-col gap-1.5">
                  <div className="h-2.75 w-8.5 bg-line" />
                  <div className="h-10 w-12 bg-line" />
                  <div className="h-2.75 w-18 bg-line" />
                </div>
                <dl className="flex flex-col gap-4.5">
                  <Fact label="Gêneros">
                    <Lines widths={["w-3/4"]} />
                  </Fact>
                </dl>
              </div>
            </div>

            <div className="flex gap-2">
              <div className="h-11 flex-1 bg-line lg:w-42 lg:flex-none" />
              <div className="h-11 w-11 border border-line lg:w-25" />
            </div>

            <div className="border-t border-rule pt-2.5 lg:grid lg:gap-2.5 min-[90rem]:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] min-[90rem]:gap-6">
              <div className="flex flex-col gap-2.5 lg:gap-3 lg:border-b lg:border-rule lg:pb-8 min-[90rem]:border-r min-[90rem]:border-b-0 min-[90rem]:pr-6 min-[90rem]:pb-0">
                <span className="cap text-muted">Sinopse</span>
                <Lines widths={["w-full", "w-11/12", "w-full", "w-11/12", "w-3/5"]} />
              </div>
              <div className="hidden content-start gap-6 lg:grid lg:grid-cols-2">
                <dl className="flex flex-col gap-6">
                  <Fact label="Direção">
                    <Lines widths={["w-2/3"]} />
                  </Fact>
                  <Fact label="Gêneros">
                    <Lines widths={["w-2/5"]} />
                  </Fact>
                </dl>
                <dl className="flex flex-col gap-6">
                  <Fact label="Lançamento">
                    <Lines widths={["w-1/2"]} />
                  </Fact>
                  <Fact label="Duração">
                    <Lines widths={["w-1/3"]} />
                  </Fact>
                </dl>
              </div>
            </div>
          </div>
        </section>

        <Section id="videos" title="Vídeos" aside={<div className="h-2.75 w-16 bg-line" />}>
          <div className="rail overflow-hidden md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:px-0">
            {["w-3/5", "w-2/5", "w-4/5"].map((width) => (
              <div key={width} className="flex w-75 flex-col gap-2.5 md:w-auto md:gap-3">
                <div className={cn("aspect-video", hatch)} />
                <div className="flex flex-col gap-1.5">
                  <div className="h-2.75 w-16 bg-line" />
                  <div className={cn("h-5 bg-line md:h-5.5", width)} />
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section id="detalhes" title="Detalhes">
          <div className="rail overflow-hidden md:-mx-16 md:gap-4 md:px-16">
            {["w-4/5", "w-11/12", "w-3/4", "w-full", "w-2/3", "w-5/6"].map((width) => (
              <div key={width} className="flex w-32 flex-col gap-2.5 md:w-51 md:gap-3">
                <div className={cn("aspect-3/4", hatch)} />
                <div className="flex flex-col gap-2">
                  <div className={cn("h-3.5 bg-line", width)} />
                  <div className="h-2.75 w-1/2 bg-line" />
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section id="descubra-mais" title="Descubra mais">
          <div className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-3 md:gap-x-4 md:gap-y-10 lg:grid-cols-4">
            {["a", "b", "c", "d"].map((key) => (
              <MovieCardSkeleton key={key} />
            ))}
          </div>
        </Section>
      </main>
    </>
  );
}

type FactProps = {
  label: string;
  children: React.ReactNode;
};

function Fact({ label, children }: FactProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <dt className="cap text-muted">{label}</dt>
      <dd className="text-value">{children}</dd>
    </div>
  );
}

type SectionProps = {
  id: string;
  title: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
};

function Section({ id, title, aside, children }: SectionProps) {
  return (
    <section
      aria-labelledby={id}
      className="mx-auto flex w-full max-w-360 flex-col gap-5 px-5 md:gap-6 md:px-16"
    >
      <div className="flex items-baseline justify-between border-t border-rule pt-2.5">
        <h2 id={id} className="cap font-normal text-faint">
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

type ScoreProps = {
  movie: MovieDetailsData;
  className?: string;
};

function Score({ movie, className }: ScoreProps) {
  return (
    <div
      role="img"
      aria-label={`Nota no TMDB: ${movie.userRating}, de ${movie.votes}`}
      className={cn("flex-col text-score", className)}
    >
      <span className="cap" aria-hidden="true">
        TMDB
      </span>
      <span className="text-score-lg" aria-hidden="true">
        {movie.userRating}
      </span>
      <span className="cap" aria-hidden="true">
        {movie.votes}
      </span>
    </div>
  );
}

function Rating({ movie }: { movie: MovieDetailsData }) {
  return (
    <span className="flex items-center gap-2">
      <span
        aria-label={`Classificação ${movie.ageRestriction}`}
        className="inline-flex h-5.5 min-w-5.5 items-center justify-center border border-ink px-1 text-xs mono tracking-normal"
      >
        {movie.ageRestriction}
      </span>
      <span className="cap text-muted">{movie.country}</span>
    </span>
  );
}

function GenreLinks({ movie }: { movie: MovieDetailsData }) {
  return movie.genres.map((genre) => (
    <span key={genre.id} className="block">
      <Link
        to="/"
        search={{ genres: [genre.id] }}
        className="text-ink no-underline hover:underline"
      >
        {genre.name}
      </Link>
    </span>
  ));
}

const tileFocus =
  "group focus-visible:outline-none [&:focus-visible>div:first-child]:outline-2 [&:focus-visible>div:first-child]:outline-offset-4 [&:focus-visible>div:first-child]:outline-ink";

const pageButton = cn(
  "flex size-11 items-center justify-center text-ink data-disabled:cursor-default data-disabled:text-muted data-disabled:active:scale-100",
  pressable,
);

const zoom =
  "absolute inset-0 size-full object-cover transition-transform duration-200 ease-out-quint group-hover:scale-103 motion-reduce:transition-none motion-reduce:group-hover:scale-100";

function Synopsis({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  const [lastWordShown, setLastWordShown] = useState(false);
  const id = useId();
  const excerpt = synopsisExcerpt(text);
  const revealed =
    expanded && excerpt !== null ? text.slice(excerpt.length).trim().split(/\s+/) : [];
  const step = Math.min(12, 400 / revealed.length);

  return (
    <p id={id} className="text-lg leading-snug">
      {excerpt ?? text}
      {revealed.map((word, index) => (
        <Fragment key={index}>
          {" "}
          <span
            className="animate-word-in motion-reduce:animate-fade-in"
            style={{ animationDelay: `${index * step}ms` }}
            onAnimationStart={
              index === revealed.length - 1 ? () => setLastWordShown(true) : undefined
            }
          >
            {word}
          </span>
        </Fragment>
      ))}
      {excerpt !== null && (
        <>
          {" "}
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={id}
            onClick={() => {
              setExpanded(!expanded);
              setLastWordShown(false);
            }}
            className={cn(
              "cursor-pointer cap text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink active:text-ink",
              expanded &&
                (lastWordShown ? "animate-word-in motion-reduce:animate-fade-in" : "opacity-0"),
            )}
          >
            {expanded ? "(ver menos)" : "(ver mais)"}
          </button>
        </>
      )}
    </p>
  );
}

function MovieDetails() {
  const { movieId } = Route.useParams();
  const { data: movie } = useSuspenseQuery(movieQueryOptions(movieId));
  const openedFromCard = useLocation({ select: (location) => location.state.fromCard === true });
  const hydrated = useHydrated();
  const [castCarousel] = useState(createCarouselController);

  const directors = movie.crew.find((credit) => credit.job === "Direção")?.names ?? [];
  const caption = [movie.genres[0]?.name, movie.year].filter(Boolean).join(" · ");

  const directorFact = directors.length > 0 && (
    <Fact label="Direção">
      {directors.map((name) => (
        <span key={name} className="block">
          {name}
        </span>
      ))}
    </Fact>
  );
  const genresFact = movie.genres.length > 0 && (
    <Fact label="Gêneros">
      <GenreLinks movie={movie} />
    </Fact>
  );
  const shortFacts = [
    movie.releaseDate !== "" && (
      <Fact key="release" label="Lançamento">
        {movie.releaseDate}
      </Fact>
    ),
    movie.duration !== "" && (
      <Fact key="duration" label="Duração">
        {movie.duration}
      </Fact>
    ),
    movie.ageRestriction !== "" && (
      <Fact key="rating" label="Classificação">
        <Rating movie={movie} />
      </Fact>
    ),
  ];

  return (
    <main className="flex flex-col gap-14 pb-5 lg:gap-20 lg:pb-20">
      <section className="mx-auto grid w-full max-w-360 lg:grid-cols-[minmax(0,28.5rem)_minmax(0,1fr)] lg:items-start lg:gap-12 lg:px-16 lg:pt-12">
        <div
          data-poster-hero
          className={cn(
            "relative aspect-2/3 overflow-hidden",
            movie.posterPath !== null ? "bg-hatch max-md:bg-ink max-md:bg-none" : "bg-ink",
            "md:mx-auto md:mt-8 md:w-full md:max-w-sm lg:m-0 lg:max-w-none",
          )}
        >
          {movie.posterPath !== null ? (
            <>
              {openedFromCard && hydrated && (
                <img
                  key={`placeholder${movie.posterPath}`}
                  src={tmdbImageUrl("w440_and_h660_bestv2", movie.posterPath)}
                  srcSet={tmdbPosterSrcSet(movie.posterPath)}
                  sizes={cardPosterSizes}
                  alt=""
                  fetchPriority="low"
                  className="absolute inset-0 size-full object-cover"
                />
              )}
              <img
                key={movie.posterPath}
                src={tmdbImageUrl("w600_and_h900_bestv2", movie.posterPath)}
                srcSet={`${tmdbPosterSrcSet(movie.posterPath)}, ${tmdbImageUrl("w880_and_h1320_bestv2", movie.posterPath)} 880w`}
                sizes="(min-width: 1024px) 456px, (min-width: 768px) 384px, 100vw"
                alt={`Pôster de ${movie.title}`}
                fetchPriority="high"
                className="relative size-full object-cover"
              />
            </>
          ) : (
            <div className="flex size-full flex-col justify-between p-5 pt-19 text-cream md:pt-5 lg:p-6">
              <span className="text-xs mono text-dim">Sem pôster no TMDB</span>
              <span className="text-poster font-medium text-balance uppercase lg:text-poster-lg">
                {movie.title}
              </span>
            </div>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-linear-to-b from-black/40 to-transparent md:hidden"
          />
        </div>

        <div className="flex min-w-0 flex-col gap-6 px-5 pt-5 md:px-16 lg:gap-10 lg:p-0">
          <div className="flex items-start justify-between gap-8">
            <div className="@container flex min-w-0 flex-1 flex-col gap-1 lg:gap-0">
              {caption !== "" && <span className="cap text-muted">{caption}</span>}
              <h1
                className="display-title font-normal"
                style={{
                  "--longest-word": longestWordLength(movie.title),
                  "--title-length": titleLength(movie.title),
                }}
              >
                {movie.title}
              </h1>
            </div>
            {movie.userRating !== null && (
              <Score movie={movie} className="hidden flex-none items-end lg:flex" />
            )}
          </div>

          <div className="grid grid-cols-2 lg:hidden">
            <dl className="flex flex-col gap-4.5 pr-4">
              {directorFact}
              {shortFacts}
            </dl>
            <div className="flex flex-col gap-4.5 border-l border-rule pl-4">
              {movie.userRating !== null && <Score movie={movie} className="flex" />}
              <dl className="flex flex-col gap-4.5">{genresFact}</dl>
            </div>
          </div>

          <div className="flex gap-2">
            {movie.trailer && (
              <VideoLink
                videoKey={movie.trailer.key}
                title={`Trailer de ${movie.title}`}
                className={cn(primaryButton, "flex-1 lg:flex-none")}
              >
                <PlayIcon aria-hidden="true" className="h-2.75 w-2.25" />
                Assistir ao trailer
              </VideoLink>
            )}
            <ShareButton title={movie.title} />
          </div>

          <div
            className={cn(
              "border-t border-rule pt-2.5 lg:grid lg:gap-2.5 min-[90rem]:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] min-[90rem]:gap-6",
              movie.overview === "" && "hidden",
            )}
          >
            {movie.overview !== "" && (
              <div className="flex flex-col gap-2.5 lg:gap-3 lg:border-b lg:border-rule lg:pb-8 min-[90rem]:border-r min-[90rem]:border-b-0 min-[90rem]:pr-6 min-[90rem]:pb-0">
                <span className="cap text-muted">Sinopse</span>
                <Synopsis key={movie.id} text={movie.overview} />
              </div>
            )}
            <div className="hidden content-start gap-6 lg:grid lg:grid-cols-2">
              <dl className="flex flex-col gap-6">
                {directorFact}
                {genresFact}
              </dl>
              <dl className="flex flex-col gap-6">{shortFacts}</dl>
            </div>
          </div>
        </div>
      </section>

      {movie.videos.length > 0 && (
        <Section
          id="videos"
          title="Vídeos"
          aside={
            <span className="cap text-muted">
              {countLabel(movie.videos.length, "vídeo", "vídeos")}
            </span>
          }
        >
          <div
            data-reset-scroll="videos"
            className="rail md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0"
          >
            {movie.videos.map((video) => (
              <VideoLink
                key={video.key}
                videoKey={video.key}
                title={video.name}
                className={cn(
                  "flex w-75 flex-col gap-2.5 text-ink no-underline active:opacity-85 md:w-auto md:gap-3 md:active:opacity-100",
                  tileFocus,
                )}
              >
                <div className="relative aspect-video overflow-hidden bg-hatch">
                  <img
                    src={youtubeThumbnailUrl(video.key)}
                    ref={(image) => {
                      if (image) {
                        dropMissingMaxRes(image);
                      }
                    }}
                    onLoad={(event) => dropMissingMaxRes(event.currentTarget)}
                    onError={(event) => dropMissingMaxRes(event.currentTarget)}
                    alt=""
                    loading="lazy"
                    className={zoom}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-2.5 left-2.5 flex size-10 items-center justify-center bg-ink/55 text-cream transition-colors duration-150 ease-out-quint group-hover:bg-ink md:bottom-3 md:left-3"
                  >
                    <PlayIcon className="h-3 w-2.5" />
                  </span>
                </div>
                <span className="flex flex-col gap-0.5 md:gap-0">
                  <span className="cap text-muted">{video.label}</span>
                  <span className="text-card-sm text-pretty transition-colors duration-150 ease-out-quint group-hover:text-muted md:text-tile">
                    {video.name}
                  </span>
                </span>
              </VideoLink>
            ))}
          </div>
        </Section>
      )}

      {(movie.cast.length > 0 || movie.crew.length > 0 || movie.origin !== "") && (
        <Section
          id="detalhes"
          title="Detalhes"
          aside={
            movie.cast.length > 0 && (
              <div className="-my-3 -mr-3 flex">
                <CarouselPrevious
                  controller={castCarousel}
                  aria-label="Atores anteriores"
                  className={pageButton}
                >
                  <ArrowLeft aria-hidden="true" />
                </CarouselPrevious>
                <CarouselNext
                  controller={castCarousel}
                  aria-label="Mais atores"
                  className={pageButton}
                >
                  <ArrowRight aria-hidden="true" />
                </CarouselNext>
              </div>
            )
          }
        >
          {movie.cast.length > 0 && (
            <Carousel
              key={movie.id}
              controller={castCarousel}
              slidesPerPage="auto"
              aria-label="Elenco"
              className={({ canPrevious, canNext }) =>
                canPrevious || canNext ? "pointer-fine:cursor-grab" : ""
              }
            >
              <CarouselViewport
                data-reset-scroll="cast"
                className="rail focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink data-dragging:cursor-grabbing data-dragging:select-none md:-mx-16 md:scroll-px-16 md:px-16"
              >
                <CarouselContent className="gap-3 md:gap-4">
                  {movie.cast.map((actor, index) => (
                    <CarouselItem
                      key={actor.id}
                      aria-label={`${index + 1} de ${movie.cast.length}`}
                      className="group flex w-32 flex-col gap-2.5 md:w-51 md:gap-3"
                    >
                      <div className="relative aspect-3/4 overflow-hidden bg-rule">
                        {actor.profile_path !== null ? (
                          <img
                            src={tmdbImageUrl("w185", actor.profile_path)}
                            srcSet={`${tmdbImageUrl("w185", actor.profile_path)} 185w, ${tmdbImageUrl("h632", actor.profile_path)} 421w`}
                            sizes="(min-width: 768px) 204px, 128px"
                            alt=""
                            loading="lazy"
                            className="absolute inset-0 size-full object-cover grayscale transition-[filter] duration-200 ease-[ease] will-change-[filter] group-hover:grayscale-0"
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center">
                            <DefaultImage className="w-1/2" aria-hidden="true" />
                          </div>
                        )}
                      </div>
                      <span className="flex min-w-0 flex-col gap-1">
                        <span className="text-base leading-snug md:text-value">{actor.name}</span>
                        {actor.character !== "" && (
                          <span className="cap text-muted">{actor.character}</span>
                        )}
                      </span>
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </CarouselViewport>
            </Carousel>
          )}

          {(movie.crew.length > 0 || movie.origin !== "") && (
            <dl className="grid grid-cols-2 gap-x-4 gap-y-5 border-t border-rule pt-4 md:grid-cols-3 lg:grid-cols-6 lg:gap-4">
              {movie.crew.map((credit) => (
                <Fact key={credit.job} label={credit.job}>
                  {credit.names.map((name) => (
                    <span key={name} className="block">
                      {name}
                    </span>
                  ))}
                </Fact>
              ))}
              {movie.origin !== "" && <Fact label="País · Idioma">{movie.origin}</Fact>}
            </dl>
          )}
        </Section>
      )}

      {movie.reviews !== null && movie.reviews.length > 0 && (
        <Section
          id="reviews"
          title="Reviews"
          aside={
            <a
              href={`https://www.themoviedb.org/movie/${movie.id}/reviews`}
              target="_blank"
              rel="noreferrer"
              className={moreLink}
            >
              {movie.reviewCount === 1
                ? "Ler a review no TMDB"
                : `Todas as ${countLabel(movie.reviewCount, "review", "reviews")} no TMDB`}
              <ArrowRight aria-hidden="true" className="h-2.5 w-4" />
            </a>
          }
        >
          <div className="flex flex-col gap-8 lg:grid lg:grid-cols-3 lg:gap-12">
            {movie.reviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        </Section>
      )}

      {movie.recommendations.length > 0 && (
        <Section id="descubra-mais" title="Descubra mais">
          <div className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-3 md:gap-x-4 md:gap-y-10 lg:grid-cols-4">
            {movie.recommendations.map((recommendation) => (
              <MovieCard
                key={recommendation.id}
                id={recommendation.id}
                title={recommendation.title}
                date={recommendation.release_date}
                genre={recommendation.genre}
                score={recommendation.score}
                posterPath={recommendation.poster_path}
              />
            ))}
          </div>
        </Section>
      )}
    </main>
  );
}
