import { clsx as cn } from "cn/lite";
import { useLocation } from "@tanstack/react-router";
import { useLayoutEffect } from "react";
import { MovieCardSkeleton } from "@/components/movie-card";
import { Fact } from "@/components/movie-facts";
import { Section } from "@/components/movie-section";
import { longestWordLength, titleLength } from "@/utils/longest-word";
import { posterImage } from "@/utils/tmdb-image";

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

type Preview = { title: string; posterPath: string | null };

const posterSizing = "md:mx-auto md:mt-8 md:w-full md:max-w-sm lg:m-0 lg:max-w-none";

function PreviewPoster({ preview }: { preview: Preview }) {
  return (
    <div
      data-poster-hero
      className={cn(
        "relative aspect-2/3 overflow-hidden",
        preview.posterPath !== null ? "bg-hatch max-md:bg-ink max-md:bg-none" : "bg-ink",
        posterSizing,
      )}
    >
      {preview.posterPath !== null ? (
        <img
          {...posterImage(preview.posterPath, "card")}
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        <div className="flex size-full flex-col justify-between p-5 pt-19 text-cream md:pt-5 lg:p-6">
          <span className="text-xs mono text-dim">Sem pôster no TMDB</span>
          <span className="text-poster font-medium text-balance uppercase lg:text-poster-lg">
            {preview.title}
          </span>
        </div>
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-linear-to-b from-black/40 to-transparent md:hidden"
      />
    </div>
  );
}

function PreviewTitle({ title }: { title: string }) {
  return (
    <div className="@container flex min-w-0 flex-1 flex-col gap-1 lg:gap-0">
      <div className="h-2.75 w-24 bg-line" />
      <div
        className="display-title font-normal"
        style={{
          "--longest-word": longestWordLength(title),
          "--title-length": titleLength(title),
        }}
      >
        {title}
      </div>
    </div>
  );
}

export function MovieDetailsSkeleton() {
  const preview = useLocation({ select: (location) => location.state.moviePreview });

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <>
      <span role="status" className="sr-only">
        Carregando filme
      </span>
      <main
        data-pending={preview === undefined ? true : "preview"}
        aria-hidden="true"
        className="flex flex-col gap-14 pb-5 lg:gap-20 lg:pb-20"
      >
        <section className="mx-auto grid w-full max-w-360 lg:grid-cols-[minmax(0,28.5rem)_minmax(0,1fr)] lg:items-start lg:gap-12 lg:px-16 lg:pt-12">
          {preview === undefined ? (
            <div data-poster-hero className={cn("aspect-2/3", posterSizing, hatch)} />
          ) : (
            <PreviewPoster preview={preview} />
          )}

          <div className="flex min-w-0 flex-col gap-6 px-5 pt-5 md:px-16 lg:gap-10 lg:p-0">
            <div className="flex items-start justify-between gap-8">
              {preview === undefined ? (
                <div className="flex flex-1 flex-col gap-2.5">
                  <div className="h-2.75 w-24 bg-line" />
                  <div className="h-19 w-5/6 bg-line lg:h-27 lg:w-2/3" />
                  <div className="h-19 w-1/2 bg-line lg:hidden" />
                </div>
              ) : (
                <PreviewTitle title={preview.title} />
              )}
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
