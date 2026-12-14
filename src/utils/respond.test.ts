import { afterEach, describe, expect, it, vi } from "vitest";
import { getRequestHeader, setResponseHeader } from "@tanstack/react-start/server";
import { cachePolicy } from "./cache-policy";
import { respond } from "./respond";

vi.mock("@tanstack/react-start/server", () => ({
  getRequestHeader: vi.fn(),
  setResponseHeader: vi.fn(),
}));

const policy = cachePolicy({
  hours: 1,
  isCacheable: (data: { complete: boolean }) => data.complete,
});

describe("respond", () => {
  afterEach(() => {
    vi.resetAllMocks();
  });

  it("caches a response the browser fetched from a server function", () => {
    vi.mocked(getRequestHeader).mockReturnValue("true");
    const data = { complete: true };

    expect(respond(policy, data)).toBe(data);
    expect(getRequestHeader).toHaveBeenCalledWith("x-tsr-serverfn");
    expect(setResponseHeader).toHaveBeenCalledWith(
      "Netlify-CDN-Cache-Control",
      "public, durable, max-age=3600, stale-while-revalidate=3600",
    );
  });

  it("leaves data its policy won't cache uncached", () => {
    vi.mocked(getRequestHeader).mockReturnValue("true");

    respond(policy, { complete: false });

    expect(setResponseHeader).not.toHaveBeenCalled();
  });

  it("leaves the page alone when the function runs inside a server render", () => {
    vi.mocked(getRequestHeader).mockReturnValue(undefined);

    respond(policy, { complete: true });

    expect(setResponseHeader).not.toHaveBeenCalled();
  });
});
