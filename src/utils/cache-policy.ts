type CachePolicyOptions<T> = {
  hours: number;
  isCacheable?: (data: T) => boolean;
};

export type CacheEntry = {
  seconds: number;
  cacheable: boolean;
};

export type CachePolicy<T> = {
  seconds: number;
  entry: (data: T | undefined) => CacheEntry;
  staleTime: (query: { state: { data: T | undefined } }) => number;
};

export function cachePolicy<T = unknown>({
  hours,
  isCacheable = () => true,
}: CachePolicyOptions<T>): CachePolicy<T> {
  const seconds = hours * 60 * 60;

  return {
    seconds,
    entry: (data) => ({ seconds, cacheable: data !== undefined && isCacheable(data) }),
    staleTime: ({ state: { data } }) =>
      data !== undefined && !isCacheable(data) ? 0 : seconds * 1000,
  };
}

export function cdnCacheControl(seconds: number) {
  return `public, durable, max-age=${seconds}, stale-while-revalidate=${seconds}`;
}

export function pageCacheHeaders(entries: Array<CacheEntry> | undefined) {
  if (entries === undefined || entries.some((entry) => !entry.cacheable)) {
    return undefined;
  }

  const seconds = Math.min(...entries.map((entry) => entry.seconds));

  return { "Netlify-CDN-Cache-Control": cdnCacheControl(seconds) };
}
