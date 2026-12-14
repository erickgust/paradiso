import { clsx as cn } from "cn/lite";
import { useQueryClient } from "@tanstack/react-query";
import { startTransition, useEffect, useRef, useState } from "react";
import { lazyComponent } from "@/components/lazy-component";
import { pressable } from "@/components/pressable";
import { SearchIcon } from "@/components/search-icon";
import { genresQueryOptions } from "@/services/genres-services";
import { searchQueryOptions } from "@/services/movies-services";
import { isSearchShortcut } from "@/utils/search-shortcut";

const [SearchDialog, prefetchSearchDialog] = lazyComponent(() =>
  import("@/components/search-dialog").then((module) => module.SearchDialog),
);

export function MovieSearch() {
  const trigger = useRef<HTMLButtonElement>(null);
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  function prefetch() {
    void prefetchSearchDialog().then((ok) => {
      if (ok) {
        startTransition(() => setLoaded(true));
      }
    });
    void queryClient.prefetchQuery(searchQueryOptions(""));
    void queryClient.prefetchQuery(genresQueryOptions());
  }

  function openSearch() {
    startTransition(() => {
      setLoaded(true);
      setOpen(true);
    });
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const { target } = event;
      const field =
        target !== null &&
        "tagName" in target &&
        typeof target.tagName === "string" &&
        "isContentEditable" in target
          ? { tagName: target.tagName, isContentEditable: target.isContentEditable === true }
          : null;
      const shortcut = isSearchShortcut({
        key: event.key,
        ctrlKey: event.ctrlKey,
        metaKey: event.metaKey,
        altKey: event.altKey,
        defaultPrevented: event.defaultPrevented,
        target: field,
      });
      if (shortcut) {
        event.preventDefault();
        openSearch();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label="Buscar filmes"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-keyshortcuts="/"
        onClick={openSearch}
        onPointerEnter={prefetch}
        onFocus={prefetch}
        className={cn(
          "pointer-events-auto flex size-11 items-center justify-center gap-2 text-current md:w-auto md:px-2",
          pressable,
          "over-hero:focus-visible:outline-cream",
        )}
      >
        <SearchIcon className="size-4 md:size-3.25" />
        <span aria-hidden="true" className="hidden text-xs mono md:inline">
          Buscar
        </span>
      </button>
      {loaded && <SearchDialog open={open} onOpenChange={setOpen} returnFocusTo={trigger} />}
    </>
  );
}
