const youtubePlaceholderWidth = 120;

export function youtubeThumbnailUrl(key: string) {
  return `https://i.ytimg.com/vi/${key}/maxresdefault.jpg`;
}

type ThumbnailImage = Pick<HTMLImageElement, "complete" | "currentSrc" | "naturalWidth" | "src">;

export function dropMissingMaxRes(image: ThumbnailImage) {
  if (
    image.complete &&
    image.currentSrc.endsWith("/maxresdefault.jpg") &&
    image.naturalWidth <= youtubePlaceholderWidth
  ) {
    image.src = image.currentSrc.replace("/maxresdefault.jpg", "/hqdefault.jpg");
  }
}
