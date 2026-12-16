import { beforeEach, describe, expect, it, vi } from "vitest";
import { isNotFound } from "@tanstack/react-router";
import { z } from "zod";
import { get } from "@/utils/http";

const schema = z.object({ genres: z.array(z.unknown()) });

describe("get", () => {
  let fetchMock: ReturnType<typeof vi.fn>;
  let errorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("TMDB_API_READ_TOKEN", "test-token");
  });

  it("throws and logs when the token is missing", async () => {
    vi.stubEnv("TMDB_API_READ_TOKEN", "");

    await expect(get(schema, "genre/movie/list")).rejects.toThrow("TMDB_API_READ_TOKEN is not set");

    expect(fetchMock).not.toHaveBeenCalled();
    expect(errorSpy).toHaveBeenCalledWith("TMDB request failed: TMDB_API_READ_TOKEN is not set");
  });

  it("requests the url with the bearer token and returns the parsed body", async () => {
    fetchMock.mockResolvedValue(Response.json({ genres: [] }));
    const timeoutSpy = vi.spyOn(AbortSignal, "timeout");

    const result = await get(schema, "genre/movie/list", { language: "pt-BR" });

    expect(result).toEqual({ genres: [] });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0][0])).toBe(
      "https://api.themoviedb.org/3/genre/movie/list?language=pt-BR",
    );
    expect(fetchMock.mock.calls[0][1]).toMatchObject({
      headers: { Authorization: "Bearer test-token" },
      signal: expect.any(AbortSignal),
    });
    expect(timeoutSpy).toHaveBeenCalledWith(8000);
  });

  it("throws and logs on an HTTP error", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 401 }));

    await expect(get(schema, "genre/movie/list")).rejects.toThrow();

    expect(errorSpy).toHaveBeenCalledWith("TMDB request failed: HTTP 401 for genre/movie/list");
  });

  it("rejects with a ZodError when the body does not match the schema", async () => {
    fetchMock.mockResolvedValue(Response.json({ genres: "nope" }));

    await expect(get(schema, "genre/movie/list")).rejects.toBeInstanceOf(z.ZodError);

    expect(errorSpy).toHaveBeenCalledWith(
      expect.stringMatching(/^TMDB request failed: unexpected response for genre\/movie\/list\n/),
    );
  });

  it("throws and logs when the request fails or times out", async () => {
    fetchMock.mockRejectedValue(
      new DOMException("The operation was aborted due to timeout", "TimeoutError"),
    );

    await expect(get(schema, "genre/movie/list")).rejects.toThrow();

    expect(errorSpy).toHaveBeenCalledWith(
      "TMDB request failed: TimeoutError: The operation was aborted due to timeout for genre/movie/list",
    );
  });

  it("throws and logs when the body is not json", async () => {
    fetchMock.mockResolvedValue(new Response("<html>", { status: 200 }));

    await expect(get(schema, "genre/movie/list")).rejects.toThrow();

    expect(errorSpy).toHaveBeenCalledWith(
      expect.stringMatching(/^TMDB request failed: SyntaxError: .* for genre\/movie\/list$/),
    );
  });

  it("throws a not-found without logging when TMDB answers 404", async () => {
    fetchMock.mockResolvedValue(new Response("{}", { status: 404 }));

    await expect(get(schema, "movie/999999999")).rejects.toSatisfy(isNotFound);
    expect(errorSpy).not.toHaveBeenCalled();
  });
});
