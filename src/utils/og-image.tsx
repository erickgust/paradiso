import "@tanstack/react-start/server-only";
import encodeJpeg, { init as initJpeg } from "@jsquash/jpeg/encode";
import mozjpeg from "@jsquash/jpeg/codec/enc/mozjpeg_enc.wasm?inline";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";
import medium from "@/assets/fonts/og/abc-areal-medium.ttf?inline";
import mono from "@/assets/fonts/og/abc-areal-mono.ttf?inline";
import regular from "@/assets/fonts/og/abc-areal-regular.ttf?inline";
import type { ReactNode } from "react";
import { OgFilmCard, OgHomeCard } from "@/components/og-cards";
import { cdnCacheControl } from "@/utils/cache-policy";
import type { CachePolicy } from "@/utils/cache-policy";
import type { OgCard } from "@/utils/og-card";
import { ogImageSize } from "@/utils/og-card";
import { tmdbImageUrl } from "@/utils/tmdb-image";

const posterTimeoutMs = 5000;

const jpegQuality = 80;

function inlineBytes(dataUrl: string) {
  return Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");
}

const fonts = [
  { name: "ABC Areal", data: inlineBytes(regular), weight: 400 as const },
  { name: "ABC Areal", data: inlineBytes(medium), weight: 500 as const },
  { name: "ABC Areal Mono", data: inlineBytes(mono), weight: 400 as const },
];

const mozjpegModule = new WebAssembly.Module(inlineBytes(mozjpeg));

void initJpeg({
  instantiateWasm: (
    imports: WebAssembly.Imports,
    done: (instance: WebAssembly.Instance) => void,
  ) => {
    const instance = new WebAssembly.Instance(mozjpegModule, imports);
    done(instance);
    return instance.exports;
  },
});

async function posterDataUrl(posterPath: string | null) {
  if (posterPath === null) {
    return null;
  }

  const failure = (reason: string, cause?: unknown) =>
    new Error(`TMDB request failed: ${reason} for poster ${posterPath}`, { cause });

  const response = await fetch(tmdbImageUrl("w440_and_h660_bestv2", posterPath), {
    signal: AbortSignal.timeout(posterTimeoutMs),
  }).catch((error: unknown) => {
    throw failure(String(error), error);
  });
  if (!response.ok) {
    throw failure(`HTTP ${response.status}`);
  }
  const type = response.headers.get("content-type") ?? "image/jpeg";
  const bytes = Buffer.from(await response.arrayBuffer());

  return `data:${type};base64,${bytes.toString("base64")}`;
}

async function toJpeg(element: ReactNode) {
  const svg = await satori(element, { ...ogImageSize, fonts });
  const image = new Resvg(svg, { fitTo: { mode: "width", value: ogImageSize.width } }).render();
  const pixels = new Uint8ClampedArray(image.pixels);

  return new Uint8Array(
    await encodeJpeg(
      { data: pixels, width: image.width, height: image.height, colorSpace: "srgb" },
      { quality: jpegQuality },
    ),
  );
}

export async function renderFilmCard(card: OgCard) {
  const poster = await posterDataUrl(card.posterPath);

  return toJpeg(<OgFilmCard card={card} poster={poster} />);
}

export function renderHomeCard() {
  return toJpeg(<OgHomeCard />);
}

export function jpegResponse(
  jpeg: Uint8Array<ArrayBuffer>,
  { seconds }: Pick<CachePolicy<never>, "seconds">,
) {
  return new Response(jpeg, {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=3600",
      "Netlify-CDN-Cache-Control": cdnCacheControl(seconds),
    },
  });
}
