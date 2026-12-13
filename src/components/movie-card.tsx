import { clsx as cn } from "cn/lite";
import { Link } from "@tanstack/react-router";

import { formatDate } from "@/utils/format-date";
import { tmdbImageUrl, tmdbPosterSrcSet } from "@/utils/tmdb-image";

type MovieCardProps = {
  id: number;
  title: string;
  date: string;
  genre: string;
  score: number | null;
  posterPath: string | null;
};

const focusRing =
  "group-has-[h3_a:focus-visible]:outline-2 group-has-[h3_a:focus-visible]:outline-offset-4 group-has-[h3_a:focus-visible]:outline-ink";

const zoom =
  "transition-transform duration-200 ease-out-quint group-hover:scale-103 motion-reduce:transition-none motion-reduce:group-hover:scale-100";

export const cardPosterSizes = "(min-width: 1024px) 316px, (min-width: 768px) 33vw, 50vw";

export function MovieCard({ id, title, date, genre, score, posterPath }: MovieCardProps) {
  const caption = [formatDate(date), genre].filter(Boolean).join(" · ");

  return (
    <article className="group flex flex-col gap-3">
      <Link
        to="/$movieId"
        params={{ movieId: String(id) }}
        state={{ fromCard: true }}
        tabIndex={-1}
        aria-hidden="true"
        className={cn(
          "relative block aspect-2/3 overflow-hidden",
          posterPath !== null ? "bg-hatch" : "bg-ink",
          "active:opacity-85 md:active:opacity-100",
          focusRing,
        )}
      >
        {posterPath !== null ? (
          <img
            src={tmdbImageUrl("w440_and_h660_bestv2", posterPath)}
            srcSet={tmdbPosterSrcSet(posterPath)}
            sizes={cardPosterSizes}
            alt=""
            loading="lazy"
            className={cn("absolute inset-0 size-full object-cover", zoom)}
          />
        ) : (
          <span
            className={cn("flex size-full flex-col justify-between p-2.5 text-cream md:p-5", zoom)}
          >
            <span className="cap text-dim md:text-xs">Sem pôster no TMDB</span>
            <span className="text-poster-sm font-medium text-balance uppercase md:text-poster">
              {title}
            </span>
          </span>
        )}
      </Link>

      <div className="flex items-start justify-between gap-3 md:gap-4">
        <div className="flex min-w-0 flex-col gap-0.5 md:gap-0">
          <span className="truncate cap text-muted">
            <span className="md:hidden">{genre}</span>
            <span className="hidden md:inline">{caption}</span>
          </span>
          <h3 className="text-card-sm font-normal text-pretty md:text-card-title">
            <Link
              to="/$movieId"
              params={{ movieId: String(id) }}
              state={{ fromCard: true }}
              className="text-ink no-underline transition-colors duration-150 ease-out-quint group-hover:text-muted focus-visible:outline-none"
            >
              {title}
            </Link>
          </h3>
        </div>

        <div
          role="img"
          aria-label={score === null ? "Sem nota no TMDB" : `Nota no TMDB: ${score}`}
          className="flex flex-none flex-col items-end gap-0.5 md:gap-0"
        >
          <span className="cap text-score" aria-hidden="true">
            TMDB
          </span>
          <span className="text-card-sm text-score md:text-card-title" aria-hidden="true">
            {score ?? "—"}
          </span>
        </div>
      </div>
    </article>
  );
}

export function MovieCardSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <div className="aspect-2/3 outline-1 -outline-offset-1 outline-line bg-hatch" />
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-1 flex-col gap-1">
          <div className="h-2.75 w-2/5 bg-line" />
          <div className="h-5 w-3/5 bg-line md:h-6.5" />
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="h-2.75 w-8.5 bg-line" />
          <div className="h-5 w-7.5 bg-line md:h-6.5" />
        </div>
      </div>
    </div>
  );
}
