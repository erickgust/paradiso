import { useRef } from "react";
import ArrowLeft from "@/assets/icons/arrow-left.svg?react";
import ArrowRight from "@/assets/icons/arrow-right.svg?react";
import type { GenreList } from "@/services/genres-services";
import { scrollByPage } from "@/utils/scroll-by-page";
import { GenreItem } from "./genre-item";

const pageButton =
  "flex size-8 cursor-pointer items-center justify-center border border-line bg-white text-ink transition-[transform,border-color] duration-150 ease-out-quint hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink active:scale-97 motion-reduce:active:scale-100";

type GenresProps = {
  genres: GenreList;
  selectedGenres: Array<number>;
  onSelectedGenre: (id: number) => void;
  onClearGenres: () => void;
};

export function Genres({ genres, selectedGenres, onSelectedGenre, onClearGenres }: GenresProps) {
  const scroller = useRef<HTMLDivElement>(null);

  return (
    <div role="group" aria-label="Filtrar por gênero" className="flex flex-col gap-1.5">
      <span className="cap text-muted" aria-hidden="true">
        Gênero
      </span>

      <div className="flex items-center gap-3">
        <div
          ref={scroller}
          className="-mx-5 -my-2.5 no-scrollbar flex min-w-0 flex-1 scroll-px-5 gap-1.5 overflow-x-auto overscroll-x-contain fade-end px-5 py-2.5 md:mr-0 md:-ml-1 md:scroll-px-1 md:pr-24 md:pl-1"
        >
          <GenreItem
            genreName="Todos"
            isSelected={selectedGenres.length === 0}
            onSelectedGenre={onClearGenres}
          />
          {genres.map((genre) => (
            <GenreItem
              key={genre.id}
              genreName={genre.name}
              isSelected={selectedGenres.includes(genre.id)}
              onSelectedGenre={() => onSelectedGenre(genre.id)}
            />
          ))}
        </div>

        <div className="hidden flex-none gap-1.5 md:flex">
          <button
            type="button"
            aria-label="Gêneros anteriores"
            onClick={() => scrollByPage(scroller.current, -1)}
            className={pageButton}
          >
            <ArrowLeft aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Mostrar mais gêneros"
            onClick={() => scrollByPage(scroller.current, 1)}
            className={pageButton}
          >
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
