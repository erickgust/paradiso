const tmdbPageCap = 500;

export function nextPage(page: number, totalPages: number) {
  return page < Math.min(totalPages, tmdbPageCap) ? page + 1 : undefined;
}

export function mergePages<T extends { id: number }>(pages: Array<{ results: Array<T> }>) {
  const seen = new Set<number>();

  return pages
    .flatMap((page) => page.results)
    .filter((movie) => {
      if (seen.has(movie.id)) {
        return false;
      }
      seen.add(movie.id);
      return true;
    });
}
