import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cachePolicy } from "./cache-policy";
import { createServerCache } from "./server-cache";

const tenMinutes = 10 * 60 * 1000;
const anHour = cachePolicy({ hours: 1 });

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("createServerCache", () => {
  it("loads once for repeated calls with the same key", async () => {
    const cache = createServerCache(anHour, 10);
    const load = vi.fn(() => Promise.resolve("movie"));

    expect(await cache("a", load)).toBe("movie");
    expect(await cache("a", load)).toBe("movie");
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("shares one load between concurrent calls", async () => {
    const cache = createServerCache(anHour, 10);
    const load = vi.fn(() => Promise.resolve("movie"));

    const results = await Promise.all([cache("a", load), cache("a", load)]);

    expect(results).toEqual(["movie", "movie"]);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("keeps separate entries per key", async () => {
    const cache = createServerCache(anHour, 10);
    const load = vi.fn(() => Promise.resolve("movie"));

    await cache("a", load);
    await cache("b", load);

    expect(load).toHaveBeenCalledTimes(2);
  });

  it("loads again after 10 minutes for a longer policy window", async () => {
    const cache = createServerCache(anHour, 10);
    const load = vi.fn(() => Promise.resolve("movie"));

    await cache("a", load);
    vi.advanceTimersByTime(tenMinutes - 1);
    await cache("a", load);
    expect(load).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(2);
    await cache("a", load);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("uses the policy window when it is shorter than 10 minutes", async () => {
    const cache = createServerCache(cachePolicy({ hours: 1 / 60 }), 10);
    const load = vi.fn(() => Promise.resolve("movie"));

    await cache("a", load);
    vi.advanceTimersByTime(60_001);
    await cache("a", load);

    expect(load).toHaveBeenCalledTimes(2);
  });

  it("doesn't keep a failed load", async () => {
    const cache = createServerCache(anHour, 10);
    const load = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error("boom"))
      .mockResolvedValueOnce("movie");

    await expect(cache("a", load)).rejects.toThrow("boom");
    await Promise.resolve();

    expect(await cache("a", load)).toBe("movie");
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("doesn't keep uncacheable data", async () => {
    const policy = cachePolicy({
      hours: 1,
      isCacheable: (data: { complete: boolean }) => data.complete,
    });
    const cache = createServerCache(policy, 10);
    const load = vi.fn(() => Promise.resolve({ complete: false }));

    await cache("a", load);
    await Promise.resolve();
    await cache("a", load);

    expect(load).toHaveBeenCalledTimes(2);
  });

  it("drops the oldest entry past maxEntries", async () => {
    const cache = createServerCache(anHour, 2);
    const load = vi.fn(() => Promise.resolve("movie"));

    await cache("a", load);
    await cache("b", load);
    await cache("c", load);
    expect(load).toHaveBeenCalledTimes(3);

    await cache("b", load);
    await cache("c", load);
    expect(load).toHaveBeenCalledTimes(3);

    await cache("a", load);
    expect(load).toHaveBeenCalledTimes(4);
  });
});
