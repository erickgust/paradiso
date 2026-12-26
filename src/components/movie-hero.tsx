import { clsx as cn } from "cn/lite";
import type { ReactNode } from "react";
import { PageTitle } from "@/components/page-title";
import { longestWordLength, titleLength } from "@/utils/longest-word";

export const posterSizing = "md:mx-auto md:mt-8 md:w-full md:max-w-sm lg:m-0 lg:max-w-none";

type PosterFrameProps = {
  posterPath: string | null;
  title: string;
  children: ReactNode;
};

export function PosterFrame({ posterPath, title, children }: PosterFrameProps) {
  return (
    <div
      data-poster-hero
      className={cn(
        "relative aspect-2/3 overflow-hidden",
        posterPath !== null ? "bg-hatch max-md:bg-ink max-md:bg-none" : "bg-ink",
        posterSizing,
      )}
    >
      {posterPath !== null ? (
        children
      ) : (
        <div className="flex size-full flex-col justify-between p-5 pt-19 text-cream md:pt-5 lg:p-6">
          <span className="text-xs mono text-dim">Sem pôster no TMDB</span>
          <span className="text-poster font-medium text-balance uppercase lg:text-poster-lg">
            {title}
          </span>
        </div>
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-linear-to-b from-black/60 via-black/60 via-40% to-transparent md:hidden"
      />
    </div>
  );
}

type MovieHeadingProps = {
  title: string;
  genre: string;
  year: string;
  as?: "div" | typeof PageTitle;
};

export function MovieHeading({ title, genre, year, as: Tag = PageTitle }: MovieHeadingProps) {
  const caption = [genre, year].filter(Boolean).join(" · ");

  return (
    <div className="@container flex min-w-0 flex-1 flex-col gap-1 lg:gap-0">
      {caption !== "" && <span className="cap text-muted">{caption}</span>}
      <Tag
        className="display-title font-normal"
        style={{
          "--longest-word": longestWordLength(title),
          "--title-length": titleLength(title),
        }}
      >
        {title}
      </Tag>
    </div>
  );
}
