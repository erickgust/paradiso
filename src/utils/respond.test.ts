import { describe, expect, it, vi } from "vitest";
import { getRequestHeader, setResponseHeader } from "@tanstack/react-start/server";
import { cachePolicy, cdnCacheControl } from "./cache-policy";
import { respond } from "./respond";

vi.mock("@tanstack/react-start/server", () => ({
  getRequestHeader: vi.fn(),
  setResponseHeader: vi.fn(),
}));

function fetchedByTheBrowser(fetched: boolean) {
  vi.mocked(getRequestHeader).mockImplementation((name) =>
    fetched && name === "x-tsr-serverfn" ? "true" : undefined,
  );
}

const policy = cachePolicy({
  hours: 1,
  isCacheable: (data: { complete: boolean }) => data.complete,
});

describe("respond", () => {
  it("caches a response the browser fetched from a server function", () => {
    fetchedByTheBrowser(true);
    const data = { complete: true };

    expect(respond(policy, data)).toBe(data);
    expect(setResponseHeader).toHaveBeenCalledWith(
      "Netlify-CDN-Cache-Control",
      cdnCacheControl(policy.seconds),
    );
  });

  it("leaves data its policy won't cache uncached", () => {
    fetchedByTheBrowser(true);

    respond(policy, { complete: false });

    expect(setResponseHeader).not.toHaveBeenCalled();
  });

  it("leaves the page alone when the function runs inside a server render", () => {
    fetchedByTheBrowser(false);

    respond(policy, { complete: true });

    expect(setResponseHeader).not.toHaveBeenCalled();
  });
});
