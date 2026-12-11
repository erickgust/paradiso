type Scroller = Pick<HTMLElement, "clientWidth" | "scrollBy">;

export function scrollByPage(scroller: Scroller | null, direction: 1 | -1) {
  if (scroller === null) {
    return;
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  scroller.scrollBy({
    left: direction * scroller.clientWidth * 0.8,
    behavior: reduceMotion ? "auto" : "smooth",
  });
}
