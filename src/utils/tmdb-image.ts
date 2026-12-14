export const imageOrigin = "https://image.tmdb.org";
const imageBaseUrl = `${imageOrigin}/t/p/`;
const posterSizes = [
  ["w220_and_h330_bestv2", 220],
  ["w440_and_h660_bestv2", 440],
  ["w600_and_h900_bestv2", 600],
] as const;

export function tmdbImageUrl(size: string, path: string) {
  return `${imageBaseUrl}${size}${path}`;
}

function posterSrcSet(path: string) {
  return posterSizes.map(([size, width]) => `${tmdbImageUrl(size, path)} ${width}w`).join(", ");
}

export function posterImage(path: string, use: "card" | "hero") {
  if (use === "card") {
    return {
      src: tmdbImageUrl("w440_and_h660_bestv2", path),
      srcSet: posterSrcSet(path),
      sizes: "(min-width: 1024px) 316px, (min-width: 768px) 33vw, 50vw",
    };
  }

  return {
    src: tmdbImageUrl("w600_and_h900_bestv2", path),
    srcSet: `${posterSrcSet(path)}, ${tmdbImageUrl("w880_and_h1320_bestv2", path)} 880w`,
    sizes: "(min-width: 1024px) 456px, (min-width: 768px) 384px, 100vw",
  };
}
