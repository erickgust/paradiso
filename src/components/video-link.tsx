import { Suspense, useRef, useState } from "react";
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
    setLoaded(true);
    setOpen(true);
  };

  return (
    <>
      <a
        ref={link}
        href={`https://www.youtube.com/watch?v=${videoKey}`}
        onClick={openPlayer}
        onPointerEnter={prefetchVideoDialog}
        onFocus={prefetchVideoDialog}
        className={className}
      >
        {children}
      </a>
      {loaded && (
        <Suspense fallback={null}>
          <VideoDialog
            videoKey={videoKey}
            title={title}
            open={open}
            onOpenChange={setOpen}
            returnFocusTo={link}
          />
        </Suspense>
      )}
    </>
  );
}
