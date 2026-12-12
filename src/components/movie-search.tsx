import { useQueryClient } from "@tanstack/react-query";
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { pressable } from "@/components/pressable";
import { SearchIcon } from "@/components/search-icon";
import { searchQueryOptions } from "@/utils/search-query";
import { isSearchShortcut } from "@/utils/search-shortcut";

const loadSearchDialog = () =>
  import("@/components/search-dialog").then((module) => ({ default: module.SearchDialog }));

const SearchDialog = lazy(() =>
  loadSearchDialog().catch(() => {
    window.location.reload();
    return new Promise<never>(() => {});
  }),
);

const prefetchSearchDialog = () => {
  loadSearchDialog().catch(() => undefined);
};

export function MovieSearch() {
  const trigger = useRef<HTMLButtonElement>(null);
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  function prefetch() {
    prefetchSearchDialog();
    void queryClient.prefetchQuery(searchQueryOptions(""));
  }

  function openSearch() {
    setLoaded(true);
    setOpen(true);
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
        className={`flex size-11 items-center justify-center gap-2 text-ink md:w-auto md:px-2 ${pressable}`}
      >
        <SearchIcon className="size-4 md:size-3.25" />
        <span aria-hidden="true" className="hidden text-xs mono md:inline">
          Buscar
        </span>
      </button>
      {loaded && (
        <Suspense fallback={null}>
          <SearchDialog open={open} onOpenChange={setOpen} returnFocusTo={trigger} />
        </Suspense>
      )}
    </>
  );
}
