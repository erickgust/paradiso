import { clsx as cn } from "cn/lite";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useAsyncOptions } from "@ui-sdk/react/async-options";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@ui-sdk/react/command";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@ui-sdk/react/dialog";
import { useState } from "react";
import type { ComponentProps, RefObject } from "react";
import { pressable } from "@/components/pressable";
import { SearchIcon } from "@/components/search-icon";
import { loadGenreCatalog, useGenreCatalog } from "@/services/genres-services";
import { searchQueryOptions } from "@/services/movies-services";
import type { searchMovies } from "@/services/movies-services";
import { countLabel } from "@/utils/count-label";
import { matchSegments } from "@/utils/match-segments";
import type { SearchSuggestion } from "@/utils/search-suggestions";
import { tmdbImageUrl } from "@/utils/tmdb-image";

type SearchResult = Awaited<ReturnType<typeof searchMovies>>;

type SearchDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  returnFocusTo: RefObject<HTMLButtonElement | null>;
};

export function SearchDialog({ open, onOpenChange, returnFocusTo }: SearchDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        inline
        initialFocus="#movie-search-input"
        finalFocus={() => returnFocusTo.current}
        className="pointer-events-auto fixed inset-0 z-50 m-0 flex max-h-none w-full max-w-none flex-col border-0 bg-white p-0 text-ink md:absolute md:inset-auto md:top-4 md:right-0 md:block md:w-90"
      >
        <DialogTitle className="sr-only">Buscar filmes</DialogTitle>
        <SearchPanel onChoose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

const announceResults: ComponentProps<typeof Command>["announcement"] = (change) => {
  if (change.type !== "results") {
    return null;
  }
  return change.loading ? "Buscando" : countLabel(change.count, "resultado", "resultados");
};

function SearchPanel({ onChoose }: { onChoose: () => void }) {
  const [text, setText] = useState("");
  const queryClient = useQueryClient();
  const results = useAsyncOptions<SearchResult>(
    (query) =>
      Promise.all([
        queryClient.fetchQuery(searchQueryOptions(query)),
        loadGenreCatalog(queryClient),
      ]).then(([result]) => [result]),
    { debounce: 250, immediate: true },
  );
  const loaded = results.items[0];
  const suggestions = loaded?.suggestions ?? [];
  const searching = loaded?.mode === "search";

  return (
    <Command
      query={text}
      onQueryChange={(query) => {
        setText(query);
        results.setQuery(query);
      }}
      filter={false}
      status={results.status}
      announcement={announceResults}
      autoHighlight
      onAction={onChoose}
      className="flex min-h-0 flex-1 flex-col md:block"
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-rule py-1.5 pr-3 pl-5 md:block md:border-0 md:p-0">
        <div className="relative z-1 flex h-11 items-center gap-2.5 border border-line bg-white px-3 has-[input:focus]:border-ink md:h-10 md:pr-1.5">
          <SearchIcon className="size-3.75 flex-none md:size-3.5" />
          <CommandInput
            id="movie-search-input"
            type="search"
            aria-label="Buscar filmes"
            placeholder="Buscar filmes"
            className="min-w-0 flex-1 bg-transparent text-value text-ink outline-none placeholder:text-muted md:text-base [&::-webkit-search-cancel-button]:hidden"
          />
          {text !== "" && (
            <button
              type="button"
              aria-label="Limpar busca"
              onClick={() => {
                setText("");
                results.setQuery("");
              }}
              className={cn(
                "-mr-3.5 flex size-11 flex-none items-center justify-center text-muted md:hidden",
                pressable,
              )}
            >
              <svg
                viewBox="0 0 10 10"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
                aria-hidden="true"
                className="size-2.5"
              >
                <path d="M1 1l8 8M9 1l-8 8" />
              </svg>
            </button>
          )}
          <DialogClose
            aria-label="Esc: fechar busca"
            className={cn(
              "hidden h-5.5 min-w-5.5 flex-none items-center justify-center border border-line px-1.25 cap text-ink md:inline-flex",
              pressable,
            )}
          >
            Esc
          </DialogClose>
        </div>
        <DialogClose
          className={cn("flex h-11 items-center px-2 text-xs mono text-ink md:hidden", pressable)}
        >
          Cancelar
        </DialogClose>
      </div>

      <div className="flex min-h-0 flex-1 flex-col px-5 pt-5 md:-mt-px md:block md:border md:border-line md:bg-white md:p-0 md:shadow-[0_16px_40px_rgba(10,10,10,0.12)]">
        <div className="flex items-center justify-between border-b border-rule pb-2.5 md:border-0 md:px-4 md:pt-3">
          <span className="cap text-muted">{searching ? "Filmes" : "Populares agora"}</span>
          <span className="cap text-muted">
            {results.status === "loading" && loaded === undefined
              ? "Buscando…"
              : searching
                ? countLabel(suggestions.length, "resultado", "resultados")
                : ""}
          </span>
        </div>

        <CommandEmpty className="hidden flex-col gap-1.5 py-8 data-empty:flex md:border-t md:border-rule md:p-4">
          {(state) =>
            !state.empty ? null : results.status === "error" ? (
              <>
                <p className="m-0 text-card-sm md:text-value">Não foi possível buscar agora.</p>
                <p className="m-0 cap text-muted">Tente de novo em instantes</p>
              </>
            ) : searching ? (
              <>
                <p className="m-0 text-card-sm md:text-value">
                  Nenhum filme encontrado para “{text.trim()}”
                </p>
                <p className="m-0 cap text-muted">Confira a grafia ou tente o título original</p>
              </>
            ) : null
          }
        </CommandEmpty>

        <CommandList className="-mx-5 min-h-0 flex-1 overflow-y-auto md:mx-0 md:border-t md:border-rule">
          {suggestions.map((movie) => (
            <SuggestionRow key={movie.id} movie={movie} query={searching ? text : ""} />
          ))}
        </CommandList>
      </div>
    </Command>
  );
}

function SuggestionRow({ movie, query }: { movie: SearchSuggestion; query: string }) {
  const { cardGenre } = useGenreCatalog();
  const genre = cardGenre(movie.genreIds);
  const desktopCaption = [movie.year, genre].filter(Boolean).join(" · ");
  const phoneCaption = [genre, movie.year].filter(Boolean).join(" · ");

  return (
    <CommandItem
      value={String(movie.id)}
      label={movie.title}
      render={
        <Link
          to="/$movieId"
          params={{ movieId: String(movie.id) }}
          state={{
            moviePreview: {
              title: movie.title,
              posterPath: movie.posterPath,
              genre,
              year: movie.year,
            },
          }}
        />
      }
      className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-3.5 border-b border-rule px-5 py-2.5 text-ink no-underline data-highlighted:bg-cream data-highlighted:outline-2 data-highlighted:-outline-offset-2 data-highlighted:outline-ink md:grid-cols-[2rem_minmax(0,1fr)_auto] md:gap-3 md:px-4 md:py-2"
    >
      <span
        className={cn(
          "relative aspect-2/3 overflow-hidden",
          movie.posterPath !== null ? "bg-hatch" : "bg-ink",
        )}
      >
        {movie.posterPath !== null && (
          <img
            src={tmdbImageUrl("w92", movie.posterPath)}
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
          />
        )}
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        {phoneCaption !== "" && <span className="cap text-muted md:hidden">{phoneCaption}</span>}
        <span className="truncate text-card-sm md:text-value">
          {matchSegments(movie.title, query).map((segment, index) =>
            segment.match ? (
              <mark
                key={index}
                className="bg-transparent text-inherit underline decoration-[1.5px] underline-offset-3"
              >
                {segment.text}
              </mark>
            ) : (
              segment.text
            ),
          )}
        </span>
        {desktopCaption !== "" && (
          <span className="hidden cap text-muted md:block">{desktopCaption}</span>
        )}
      </span>
      <span
        role="img"
        aria-label={movie.score === null ? "Sem nota no TMDB" : `Nota no TMDB: ${movie.score}`}
        className="flex flex-col items-end text-muted"
      >
        <span aria-hidden="true" className="cap md:hidden">
          TMDB
        </span>
        <span aria-hidden="true" className="text-card-sm md:text-value">
          {movie.score ?? "—"}
        </span>
      </span>
    </CommandItem>
  );
}
