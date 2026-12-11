export type Video = {
  key: string;
  name: string;
  site: string;
  type: string;
  iso_639_1: string;
  official?: boolean;
};

export type Trailer = Pick<Video, "key" | "name">;

const languageRank = ["pt", "en"];

export function selectTrailer(videos: Array<Video>): Trailer | null {
  const candidates = videos.filter(
    (video) =>
      video.site === "YouTube" &&
      video.type === "Trailer" &&
      languageRank.includes(video.iso_639_1),
  );

  candidates.sort(
    (a, b) =>
      languageRank.indexOf(a.iso_639_1) - languageRank.indexOf(b.iso_639_1) ||
      Number(b.official === true) - Number(a.official === true),
  );

  const [trailer] = candidates;
  return trailer ? { key: trailer.key, name: trailer.name } : null;
}
