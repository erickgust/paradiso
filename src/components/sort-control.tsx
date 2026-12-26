import type { Sort } from "@/utils/genre-search";

const sortLabels: Array<{ value: Sort; label: string }> = [
  { value: "popular", label: "Populares" },
  { value: "score", label: "Nota" },
  { value: "newest", label: "Recentes" },
];

type SortControlProps = {
  sort: Sort;
  onSort: (sort: Sort) => void;
};

export function SortControl({ sort, onSort }: SortControlProps) {
  return (
    <div role="group" aria-label="Ordenar filmes" className="flex flex-col gap-1.5 md:items-end">
      <span className="cap text-muted" aria-hidden="true">
        Ordem
      </span>
      <div className="flex">
        {sortLabels.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={sort === value}
            onClick={() => onSort(value)}
            className="flex h-11 flex-1 cursor-pointer items-center justify-center border border-line bg-white px-3.5 text-xs mono whitespace-nowrap text-ink not-first:-ml-px hover:relative hover:z-1 hover:border-ink focus-visible:relative focus-visible:z-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink active:bg-cream aria-pressed:relative aria-pressed:z-2 aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white md:h-8 md:flex-none md:px-3 forced-colors:aria-pressed:bg-[Highlight] forced-colors:aria-pressed:text-[HighlightText] forced-colors:aria-pressed:forced-color-adjust-none"
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
