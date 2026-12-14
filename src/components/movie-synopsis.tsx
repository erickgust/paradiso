import { clsx as cn } from "cn/lite";
import { Fragment, useId, useState } from "react";
import { synopsisExcerpt } from "@/utils/synopsis-excerpt";

export function Synopsis({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  const [lastWordShown, setLastWordShown] = useState(false);
  const id = useId();
  const excerpt = synopsisExcerpt(text);
  const revealed =
    expanded && excerpt !== null ? text.slice(excerpt.length).trim().split(/\s+/) : [];
  const step = Math.min(12, 400 / revealed.length);

  return (
    <p id={id} className="text-lg leading-snug">
      {excerpt ?? text}
      {revealed.map((word, index) => (
        <Fragment key={index}>
          {" "}
          <span
            className="animate-word-in motion-reduce:animate-fade-in"
            style={{ animationDelay: `${index * step}ms` }}
            onAnimationStart={
              index === revealed.length - 1 ? () => setLastWordShown(true) : undefined
            }
          >
            {word}
          </span>
        </Fragment>
      ))}
      {excerpt !== null && (
        <>
          {" "}
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={id}
            onClick={() => {
              setExpanded(!expanded);
              setLastWordShown(false);
            }}
            className={cn(
              "cursor-pointer cap text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink active:text-ink",
              expanded &&
                (lastWordShown ? "animate-word-in motion-reduce:animate-fade-in" : "opacity-0"),
            )}
          >
            {expanded ? "(ver menos)" : "(ver mais)"}
          </button>
        </>
      )}
    </p>
  );
}
