import { clsx as cn } from "cn/lite";
import { useSuspenseInfiniteQuery, useSuspenseQuery } from "@tanstack/react-query";
import {
  createFileRoute,
  stripSearchParams,
  useLocation,
  useRouterState,
} from "@tanstack/react-router";
import { RetryErrorScreen } from "@/components/error-screen";
import { FeaturedCarousel } from "@/components/featured-carousel";
import { Genres } from "@/components/genres";
import { MovieCard, MovieCardSkeleton } from "@/components/movie-card";
import { PageTitle } from "@/components/page-title";
import { pressable } from "@/components/pressable";
import { contentId } from "@/components/skip-link";
import { SortControl } from "@/components/sort-control";
import { genresPolicy, loadGenreCatalog, useGenreCatalog } from "@/services/genres-services";
import {
  featuredPolicy,
  featuredQueryOptions,
  moviesPolicy,
  moviesQueryOptions,
} from "@/services/movies-services";
import { pageCacheHeaders } from "@/utils/cache-policy";
import { filmCount } from "@/utils/count-label";
import { parseHomeSearch, validateHomeSearch } from "@/utils/genre-search";
import type { Sort } from "@/utils/genre-search";
import { gridStatus, noFilmsFound } from "@/utils/grid-status";
import { mergePages } from "@/utils/paged-movies";
import { tmdbScore } from "@/utils/tmdb-score";
import { toggleGenre } from "@/utils/toggle-genre";

const movieGrid =
  "grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-3 md:gap-x-4 md:gap-y-10 lg:grid-cols-4";

const skeletonKeys = ["a", "b", "c", "d", "e", "f", "g", "h"];

const headings: Record<Sort, string> = {
  popular: "Populares",
  score: "Mais bem avaliados",
  newest: "Mais recentes",
};

export const Route = createFileRoute("/")({
  validateSearch: validateHomeSearch,
  search: { middlewares: [stripSearchParams({ genres: [], sort: "popular" })] },
  loaderDeps: ({ search }) => ({ genres: search.genres, sort: search.sort }),
  loader: ({ context: { queryClient }, deps }) =>
    Promise.all([
      loadGenreCatalog(queryClient),
      queryClient.ensureQueryData(featuredQueryOptions()),
      queryClient.ensureInfiniteQueryData(moviesQueryOptions(deps.genres, deps.sort)),
    ]),
  headers: ({ loaderData }) =>
    pageCacheHeaders(
      loaderData && [
        genresPolicy.entry(loaderData[0]),
        featuredPolicy.entry(loaderData[1]),
        moviesPolicy.entry(loaderData[2]),
      ],
    ),
  component: Home,
  errorComponent: RetryErrorScreen,
});

function Home() {
  const { genres: selectedGenres, sort: selectedSort } = Route.useSearch();
  const requested = useLocation({ select: (location) => parseHomeSearch(location.search) });
  const isLoading = useRouterState({ select: (state) => state.isLoading });
  const navigate = Route.useNavigate();

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isFetchNextPageError } =
    useSuspenseInfiniteQuery(moviesQueryOptions(selectedGenres, selectedSort));
  const { cardGenre } = useGenreCatalog();
  const { data: featured } = useSuspenseQuery(featuredQueryOptions());

  const movies = mergePages(data.pages);
  const totalResults = data.pages[0]?.total_results ?? 0;

  function handleSelectedGenre(id: number) {
    void navigate({
      search: (previous) => {
        const search = parseHomeSearch(previous);
        return { ...search, genres: toggleGenre(search.genres, id) };
      },
      replace: true,
      resetScroll: false,
    });
  }

  function clearGenres() {
    void navigate({
      search: (previous) => ({ ...parseHomeSearch(previous), genres: [] }),
      replace: true,
      resetScroll: false,
    });
  }

  function handleSort(sort: Sort) {
    void navigate({
      search: (previous) => ({ ...parseHomeSearch(previous), sort }),
      replace: true,
      resetScroll: false,
    });
  }

  return (
    <main>
      <PageTitle className="sr-only">Filmes em cartaz e populares</PageTitle>
      <p role="status" className="sr-only">
        {gridStatus({ isLoading, total: totalResults, shown: movies.length })}
      </p>
      <FeaturedCarousel movies={featured} />
      <section className="border-b border-rule bg-white md:sticky md:top-0 md:z-10">
        <div className="mx-auto flex max-w-360 flex-col gap-4 px-5 pt-6 pb-4 md:px-16 md:pt-8 md:pb-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between md:gap-6">
            <div className="flex flex-col">
              <span className="cap text-muted">{filmCount(totalResults)}</span>
              <h2 className="text-heading-sm font-normal md:text-heading">
                {headings[selectedSort]}
              </h2>
            </div>
            <SortControl sort={requested.sort} onSort={handleSort} />
          </div>

          <Genres
            selectedGenres={requested.genres}
            onSelectedGenre={handleSelectedGenre}
            onClearGenres={clearGenres}
          />
        </div>
      </section>

      <section
        id={contentId}
        tabIndex={-1}
        className="mx-auto max-w-360 px-5 pt-6 pb-12 outline-none md:scroll-mt-44 md:px-16 md:pt-8 md:pb-16"
      >
        {isLoading ? (
          <div aria-hidden="true" className={movieGrid}>
            {skeletonKeys.map((key) => (
              <MovieCardSkeleton key={key} />
            ))}
          </div>
        ) : movies.length === 0 ? (
          <p className="text-value text-muted">{noFilmsFound}</p>
        ) : (
          <div className="flex flex-col items-center gap-3 md:gap-12">
            <div className={cn(movieGrid, "w-full")}>
              {movies.map((movie) => (
                <MovieCard
                  key={movie.id}
                  id={movie.id}
                  title={movie.title}
                  date={movie.release_date}
                  genre={cardGenre(movie.genre_ids)}
                  score={tmdbScore(movie.vote_average, movie.vote_count)}
                  posterPath={movie.poster_path}
                />
              ))}
            </div>
            {hasNextPage && (
              <div className="flex w-full flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!isFetchingNextPage) {
                      void fetchNextPage();
                    }
                  }}
                  aria-disabled={isFetchingNextPage}
                  aria-busy={isFetchingNextPage}
                  className={cn(
                    "flex h-12 w-full items-center justify-center border border-ink bg-white text-xs mono text-ink hover:bg-ink hover:text-white aria-disabled:cursor-wait aria-disabled:opacity-60 aria-disabled:active:scale-100 md:h-11 md:w-auto md:px-6",
                    pressable,
                  )}
                >
                  {isFetchingNextPage ? "Carregando…" : "Mostrar mais filmes"}
                </button>
                {isFetchNextPageError && (
                  <p role="alert" className="text-value text-muted">
                    Não foi possível carregar mais filmes. Tente de novo.
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
