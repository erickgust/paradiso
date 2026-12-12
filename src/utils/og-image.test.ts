import { afterEach, describe, expect, it, vi } from "vitest";
import { renderFilmCard, renderHomeCard } from "./og-image";

const card = {
  title: "Everything the River Remembers, Part Two",
  titleSize: 64,
  caption: "Drama · 2027",
  score: null,
  facts: [{ label: "Direção", lines: ["Lia Okafor"] }],
  posterPath: "/poster.jpg",
};

function jpegSize(jpeg: Uint8Array) {
  expect([...jpeg.subarray(0, 2)]).toEqual([0xff, 0xd8]);
  const view = new DataView(jpeg.buffer, jpeg.byteOffset);
  let offset = 2;
  while (view.getUint8(offset + 1) !== 0xc0 && view.getUint8(offset + 1) !== 0xc2) {
    offset += 2 + view.getUint16(offset + 2);
  }
  return { width: view.getUint16(offset + 7), height: view.getUint16(offset + 5) };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("renderFilmCard", () => {
  it("draws the drape panel without fetching when the film has no poster", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);

    const jpeg = await renderFilmCard({ ...card, posterPath: null });

    expect(fetch).not.toHaveBeenCalled();
    expect(jpegSize(jpeg)).toEqual({ width: 1200, height: 630 });
    expect(jpeg.byteLength).toBeLessThan(100_000);
  });

  it("fails instead of drawing the drape panel when the poster can't be downloaded", async () => {
    const fetch = vi.fn().mockRejectedValue(new Error("offline"));
    vi.stubGlobal("fetch", fetch);

    await expect(renderFilmCard(card)).rejects.toThrow(
      "TMDB request failed: Error: offline for poster /poster.jpg",
    );
    expect(fetch).toHaveBeenCalledWith(
      "https://image.tmdb.org/t/p/w440_and_h660_bestv2/poster.jpg",
      expect.anything(),
    );
  });

  it("fails when the poster answers with an error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 503 })));

    await expect(renderFilmCard(card)).rejects.toThrow(
      "TMDB request failed: HTTP 503 for poster /poster.jpg",
    );
  });
});

describe("renderHomeCard", () => {
  it("renders a 1200×630 JPEG", async () => {
    expect(jpegSize(await renderHomeCard())).toEqual({ width: 1200, height: 630 });
  });
});
