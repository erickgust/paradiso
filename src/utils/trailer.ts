export type Video = {
  key: string;
  name: string;
  site: string;
  type: string;
  iso_639_1: string;
  official?: boolean;
};

export type Trailer = Pick<Video, "key" | "name">;

export type VideoTile = Pick<Video, "key" | "name"> & { label: string; lang: string };

const languageRank = ["pt", "en"];

const videoTypes: Array<[string, string]> = [
  ["Trailer", "Trailer"],
  ["Teaser", "Teaser"],
  ["Featurette", "Especial"],
  ["Behind the Scenes", "Bastidores"],
  ["Clip", "Cena"],
];

const maxVideos = 3;

function bestOfType(videos: Array<Video>, type: string) {
  const candidates = videos.filter(
    (video) =>
      video.site === "YouTube" && video.type === type && languageRank.includes(video.iso_639_1),
  );

  candidates.sort(
    (a, b) =>
      languageRank.indexOf(a.iso_639_1) - languageRank.indexOf(b.iso_639_1) ||
      Number(b.official === true) - Number(a.official === true),
  );

  return candidates.at(0);
}

export function selectTrailer(videos: Array<Video>): Trailer | null {
  const trailer = bestOfType(videos, "Trailer");
  return trailer ? { key: trailer.key, name: trailer.name } : null;
}

export function selectVideos(videos: Array<Video>): Array<VideoTile> {
  return videoTypes
    .flatMap(([type, label]) => {
      const best = bestOfType(videos, type);
      if (!best) {
        return [];
      }
      const lang = best.iso_639_1 === "pt" ? "pt-BR" : best.iso_639_1;
      return [{ key: best.key, name: best.name, label, lang }];
    })
    .slice(0, maxVideos);
}
