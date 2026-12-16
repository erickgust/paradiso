import { expect, onTestFinished, vi } from "vitest";

export function stubTmdb(routes: Record<string, () => Response>) {
  vi.stubEnv("TMDB_API_READ_TOKEN", "test-token");
  vi.spyOn(console, "error").mockImplementation(() => {});

  const unrouted: Array<string> = [];
  onTestFinished(() => {
    expect(unrouted, "TMDB paths requested without a route").toEqual([]);
  });

  const fetch = vi.fn((url: URL) => {
    const route = Object.keys(routes).find((path) => url.pathname.endsWith(path));
    if (route === undefined) {
      unrouted.push(url.pathname);
      return Promise.resolve(new Response("", { status: 500 }));
    }
    return Promise.resolve(routes[route]());
  });
  vi.stubGlobal("fetch", fetch);

  return fetch;
}
