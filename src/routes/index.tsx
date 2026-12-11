import {
  infiniteQueryOptions,
  queryOptions,
  useSuspenseInfiniteQuery,
  useSuspenseQuery,
} from "@tanstack/react-query";
import {
  createFileRoute,
  Link,
  stripSearchParams,
  useLocation,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import { FeaturedCarousel } from "@/components/featured-carousel";
import { Genres } from "@/components/genres";
import { MovieCard, MovieCardSkeleton } from "@/components/movie-card";
import { SortControl } from "@/components/sort-control";
import { listGenres } from "@/services/genres-services";
import { listFeaturedMovies, listMovies } from "@/services/movies-services";
import { cdnCacheHeaders } from "@/utils/cdn-cache";
import { filmCount } from "@/utils/count-label";
import { genreName } from "@/utils/genre-name";
import { homeSearchSchema } from "@/utils/genre-search";
import type { Sort } from "@/utils/genre-search";
import { mergePages, nextPage } from "@/utils/paged-movies";
import { tmdbScore } from "@/utils/tmdb-score";
import { toggleGenre } from "@/utils/toggle-genre";

const movieGrid =
  "grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-3 md:gap-x-4 md:gap-y-10 lg:grid-cols-4";

const skeletonKeys = ["a", "b", "c", "d", "e", "f", "g", "h"];

function genresQueryOptions() {
  return queryOptions({
    queryKey: ["genres"],
    queryFn: () => listGenres(),
    staleTime: 1000 * 60 * 60 * 24 * 7,
  });
}

function featuredQueryOptions() {
  return queryOptions({
    queryKey: ["featured"],
    queryFn: () => listFeaturedMovies(),
    staleTime: 1000 * 60 * 60,
  });
}

const headings: Record<Sort, string> = {
  popular: "Populares",
  score: "Mais bem avaliados",
  newest: "Mais recentes",
};

function moviesQueryOptions(genres: Array<number>, sort: Sort) {
  return infiniteQueryOptions({
    queryKey: ["movies", genres, sort],
    queryFn: ({ pageParam }) => listMovies({ data: { genres, sort, page: pageParam } }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => nextPage(lastPage.page, lastPage.total_pages),
    staleTime: 1000 * 60 * 60,
  });
}

export const Route = createFileRoute("/")({
  validateSearch: homeSearchSchema,
  search: { middlewares: [stripSearchParams({ genres: [], sort: "popular" })] },
  loaderDeps: ({ search }) => ({ genres: search.genres, sort: search.sort }),
  loader: ({ context: { queryClient }, deps }) =>
    Promise.all([
      queryClient.ensureQueryData(genresQueryOptions()),
      queryClient.ensureQueryData(featuredQueryOptions()),
      queryClient.ensureInfiniteQueryData(moviesQueryOptions(deps.genres, deps.sort)),
    ]),
  headers: ({ loaderData }) =>
    cdnCacheHeaders(loaderData?.[1].length === 0 ? undefined : loaderData, 60 * 60),
  component: Home,
  errorComponent: MoviesError,
});

function MoviesError() {
  const router = useRouter();

  return (
    <div className="mt-10 flex flex-col items-center gap-2">
      <p>Não foi possível obter os filmes</p>
      <button
        type="button"
        className="text-blue-500 hover:underline"
        onClick={() => void router.invalidate()}
      >
        Tentar novamente
      </button>
      <Link to="/" search={{ genres: [] }} className="text-blue-500 hover:underline">
        Limpar filtros
      </Link>
    </div>
  );
}

function Home() {
  const { genres: selectedGenres, sort: selectedSort } = Route.useSearch();
  const requested = useLocation({ select: (location) => homeSearchSchema.parse(location.search) });
  const isLoading = useRouterState({ select: (state) => state.isLoading });
  const navigate = Route.useNavigate();

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isFetchNextPageError } =
    useSuspenseInfiniteQuery(moviesQueryOptions(selectedGenres, selectedSort));
  const { data: genresData } = useSuspenseQuery(genresQueryOptions());
  const { data: featured } = useSuspenseQuery(featuredQueryOptions());

  const genres = genresData.genres;
  const movies = mergePages(data.pages);
  const totalResults = data.pages[0]?.total_results ?? 0;

  function handleSelectedGenre(id: number) {
    void navigate({
      search: (previous) => {
        const search = homeSearchSchema.parse(previous);
        return { ...search, genres: toggleGenre(search.genres, id) };
      },
      replace: true,
      resetScroll: false,
    });
  }

  function clearGenres() {
    void navigate({
      search: (previous) => ({ ...homeSearchSchema.parse(previous), genres: [] }),
      replace: true,
      resetScroll: false,
    });
  }

  function handleSort(sort: Sort) {
    void navigate({
      search: (previous) => ({ ...homeSearchSchema.parse(previous), sort }),
      replace: true,
      resetScroll: false,
    });
  }

  return (
    <main>
      <FeaturedCarousel movies={featured} genres={genres} />
      <section className="border-b border-rule bg-white md:sticky md:top-0 md:z-10">
        <div className="mx-auto flex max-w-360 flex-col gap-4 px-5 pt-6 pb-4 md:px-16 md:pt-8 md:pb-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between md:gap-6">
            <div className="flex flex-col">
              <span className="cap text-muted">{filmCount(totalResults)}</span>
              <h1 className="text-heading-sm font-normal md:text-heading">
                {headings[selectedSort]}
              </h1>
            </div>
            <SortControl sort={requested.sort} onSort={handleSort} />
          </div>

          <Genres
            genres={genres}
            selectedGenres={requested.genres}
            onSelectedGenre={handleSelectedGenre}
            onClearGenres={clearGenres}
          />
        </div>
      </section>

      <section className="mx-auto max-w-360 px-5 pt-6 pb-12 md:px-16 md:pt-8 md:pb-16">
        {isLoading ? (
          <div role="status" aria-label="Carregando filmes" aria-busy="true" className={movieGrid}>
            {skeletonKeys.map((key) => (
              <MovieCardSkeleton key={key} />
            ))}
          </div>
        ) : movies.length === 0 ? (
          <p className="text-value text-muted">Nenhum filme encontrado com esses gêneros</p>
        ) : (
          <div className="flex flex-col items-center gap-3 md:gap-12">
            <div className={`${movieGrid} w-full`}>
              {movies.map((movie) => (
                <MovieCard
                  key={movie.id}
                  id={movie.id}
                  title={movie.title}
                  date={movie.release_date}
                  genre={genreName(movie.genre_ids, genres)}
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
                  className="flex h-12 w-full cursor-pointer items-center justify-center border border-ink bg-white text-xs mono text-ink transition-[transform,background-color,color] duration-150 ease-out-quint hover:bg-ink hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink active:scale-97 aria-disabled:cursor-wait aria-disabled:opacity-60 motion-reduce:active:scale-100 md:h-11 md:w-auto md:px-6"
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
