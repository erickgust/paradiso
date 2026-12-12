import { Dialog, DialogClose, DialogContent, DialogTitle } from "@ui-sdk/react/dialog";
import { useState } from "react";
import type { MouseEvent, ReactNode } from "react";

type VideoLinkProps = {
  videoKey: string;
  title: string;
  className?: string;
  children: ReactNode;
};

export function VideoLink({ videoKey, title, className, children }: VideoLinkProps) {
  const [open, setOpen] = useState(false);

  const openPlayer = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    setOpen(true);
  };

  return (
    <>
      <a
        href={`https://www.youtube.com/watch?v=${videoKey}`}
        onClick={openPlayer}
        className={className}
      >
        {children}
      </a>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="fixed inset-0 m-auto h-fit w-[min(100vw-2.5rem,80rem,calc((100dvh-6rem)*16/9))] max-w-none overflow-visible border-0 bg-transparent p-0 transition-[opacity,scale] duration-200 ease-out-quint backdrop:bg-ink/80 backdrop:backdrop-blur-sm backdrop:transition-opacity backdrop:duration-200 backdrop:ease-out-quint data-ending-style:scale-96 data-ending-style:opacity-0 data-ending-style:duration-150 data-ending-style:backdrop:opacity-0 data-ending-style:backdrop:duration-150 data-starting-style:scale-96 data-starting-style:opacity-0 data-starting-style:backdrop:opacity-0 motion-reduce:transition-opacity motion-reduce:data-ending-style:scale-100 motion-reduce:data-starting-style:scale-100">
          <DialogTitle className="sr-only">{title}</DialogTitle>
          <div className="flex justify-end pb-2">
            <DialogClose
              aria-label="Fechar vídeo"
              className="flex size-11 cursor-pointer items-center justify-center text-cream transition-transform duration-150 ease-out-quint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream active:scale-97 motion-reduce:active:scale-100"
            >
              <svg
                viewBox="0 0 10 10"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
                aria-hidden="true"
                className="size-3.5"
              >
                <path d="M1 1l8 8M9 1l-8 8" />
              </svg>
            </DialogClose>
          </div>
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoKey}?autoplay=1&rel=0`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="aspect-video w-full bg-ink"
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
