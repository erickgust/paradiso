import { clsx as cn } from "cn/lite";
import { Link } from "@tanstack/react-router";
import type { MovieDetails } from "@/utils/movie-details";

type FactProps = {
  label: string;
  children: React.ReactNode;
};

export function Fact({ label, children }: FactProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <dt className="cap text-muted">{label}</dt>
      <dd className="text-value">{children}</dd>
    </div>
  );
}

type ScoreProps = {
  movie: MovieDetails;
  className?: string;
};

export function Score({ movie, className }: ScoreProps) {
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

export function Rating({ movie }: { movie: MovieDetails }) {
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

export function GenreLinks({ movie }: { movie: MovieDetails }) {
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
