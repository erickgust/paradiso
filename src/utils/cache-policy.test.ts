import { describe, expect, it } from "vitest";
import { cachePolicy, cdnCacheControl, pageCacheHeaders } from "./cache-policy";

const anHour = cachePolicy({ hours: 1 });
const aDay = cachePolicy({
  hours: 24,
  isCacheable: (data: { complete: boolean }) => data.complete,
});

const queryWith = <T>(data: T | undefined) => ({ state: { data } });

describe("cachePolicy", () => {
  it("keeps data fresh in the browser for its window", () => {
    expect(anHour.staleTime(queryWith("anything"))).toBe(60 * 60 * 1000);
    expect(aDay.staleTime(queryWith({ complete: true }))).toBe(24 * 60 * 60 * 1000);
  });

  it("makes data it won't cache stale at once, so the browser fetches it again", () => {
    expect(aDay.staleTime(queryWith({ complete: false }))).toBe(0);
  });

  it("keeps the window before any data has loaded", () => {
    expect(aDay.staleTime(queryWith(undefined))).toBe(24 * 60 * 60 * 1000);
  });

  it("exposes its window in seconds", () => {
    expect(aDay.seconds).toBe(24 * 60 * 60);
  });

  it("caches everything when no rule is given", () => {
    expect(anHour.entry(null)).toEqual({ seconds: 3600, cacheable: true });
  });

  it("never caches data that failed to load", () => {
    expect(anHour.entry(undefined).cacheable).toBe(false);
  });
});

describe("cdnCacheControl", () => {
  it("caches on the netlify cdn only, serving stale while it revalidates", () => {
    expect(cdnCacheControl(3600)).toBe(
      "public, durable, max-age=3600, stale-while-revalidate=3600",
    );
  });
});

describe("pageCacheHeaders", () => {
  it("caches a page for the shortest window among its data", () => {
    expect(
      pageCacheHeaders([
        aDay.entry({ complete: true }),
        anHour.entry([]),
        aDay.entry({ complete: true }),
      ]),
    ).toEqual({
      "Netlify-CDN-Cache-Control": "public, durable, max-age=3600, stale-while-revalidate=3600",
    });
  });

  it("leaves a page uncached when any of its data can't be cached", () => {
    expect(pageCacheHeaders([anHour.entry([]), aDay.entry({ complete: false })])).toBeUndefined();
  });

  it("leaves a page uncached when its data failed to load", () => {
    expect(pageCacheHeaders(undefined)).toBeUndefined();
  });
});
