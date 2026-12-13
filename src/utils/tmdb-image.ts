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

export function tmdbPosterSrcSet(path: string) {
  return posterSizes.map(([size, width]) => `${tmdbImageUrl(size, path)} ${width}w`).join(", ");
}
