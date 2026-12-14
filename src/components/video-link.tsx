import { startTransition, useRef, useState } from "react";
import type { MouseEvent, ReactNode } from "react";
import { lazyComponent } from "@/components/lazy-component";

const [VideoDialog, prefetchVideoDialog] = lazyComponent(() =>
  import("@/components/video-dialog").then((module) => module.VideoDialog),
);

type VideoLinkProps = {
  videoKey: string;
  title: string;
  className?: string;
  children: ReactNode;
};

export function VideoLink({ videoKey, title, className, children }: VideoLinkProps) {
  const link = useRef<HTMLAnchorElement>(null);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const openPlayer = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    startTransition(() => {
      setLoaded(true);
      setOpen(true);
    });
  };

  const prefetch = () => {
    void prefetchVideoDialog().then((ok) => {
      if (ok) {
        startTransition(() => setLoaded(true));
      }
    });
  };

  return (
    <>
      <a
        ref={link}
        href={`https://www.youtube.com/watch?v=${videoKey}`}
        target="_blank"
        rel="noreferrer"
        onClick={openPlayer}
        onPointerEnter={prefetch}
        onFocus={prefetch}
        className={className}
      >
        {children}
      </a>
      {loaded && (
        <VideoDialog
          videoKey={videoKey}
          title={title}
          open={open}
          onOpenChange={setOpen}
          returnFocusTo={link}
        />
      )}
    </>
  );
}
