import ArrowRight from "@/assets/icons/arrow-right.svg?react";
import DefaultImage from "@/assets/icons/default.svg?react";
import type { Review } from "@/utils/movie-reviews";
import { tmdbImageUrl } from "@/utils/tmdb-image";

type ReviewCardProps = {
  review: Review;
};

export const moreLink =
  "inline-flex items-center gap-2 text-2xs mono text-ink no-underline hover:underline focus-visible:outline-2 [&_svg]:-translate-y-[0.5px] focus-visible:outline-offset-2 focus-visible:outline-ink";

function Avatar({ review }: ReviewCardProps) {
  if (review.avatarPath !== null) {
    return (
      <img
        src={tmdbImageUrl("w45", review.avatarPath)}
        srcSet={`${tmdbImageUrl("w45", review.avatarPath)} 45w, ${tmdbImageUrl("w185", review.avatarPath)} 185w`}
        sizes="40px"
        alt=""
        loading="lazy"
        className="size-10 flex-none object-cover grayscale"
      />
    );
  }

  if (review.initials !== "") {
    return (
      <span
        aria-hidden="true"
        className="flex size-10 flex-none items-center justify-center border border-ink bg-white text-xs mono text-ink uppercase"
      >
        {review.initials}
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="flex size-10 flex-none items-center justify-center overflow-hidden bg-rule"
    >
      <DefaultImage className="w-1/2" />
    </span>
  );
}

export function ReviewCard({ review }: ReviewCardProps) {
  return (
    <article className="flex flex-col gap-3.5 md:gap-5">
      <div className="flex items-center justify-between gap-3 md:gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar review={review} />
          <span className="flex min-w-0 flex-col gap-0.5 md:gap-1">
            <span className="truncate text-value">{review.name}</span>
            {review.username !== "" && (
              <span className="truncate cap text-muted">@{review.username}</span>
            )}
          </span>
        </div>
        {review.rating !== null && (
          <span
            role="img"
            aria-label={`Nota ${review.rating} de 10`}
            className="flex flex-none items-baseline gap-0.5"
          >
            <span
              aria-hidden="true"
              className="text-2xl leading-none text-score md:text-card md:leading-none"
            >
              {review.rating}
            </span>
            <span aria-hidden="true" className="cap text-score">
              /10
            </span>
          </span>
        )}
      </div>
      <p
        lang="en"
        className="line-clamp-5 text-[1.0625rem] leading-[1.45] whitespace-pre-line md:line-clamp-6 md:text-value md:leading-[1.45]"
      >
        {review.text}
      </p>
      <div className="mt-auto flex items-center justify-between gap-4 border-t border-rule pt-2.5">
        <span className="cap text-muted">{review.date}</span>
        <a
          href={review.url}
          target="_blank"
          rel="noreferrer"
          aria-label={`Ler no TMDB: review de ${review.name}`}
          className={moreLink}
        >
          Ler no TMDB
          <ArrowRight aria-hidden="true" className="h-2.5 w-4" />
        </a>
      </div>
    </article>
  );
}
