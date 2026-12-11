import type { z } from "zod";
import type { movieReqSchema } from "@/services/movies-services";

export type MovieReq = z.infer<typeof movieReqSchema>;

type Release = MovieReq["release_dates"]["results"][number]["release_dates"][number];

const releaseTypeOrder = [3, 2, 4, 5, 6, 1];

function typeRank(type: number) {
  const index = releaseTypeOrder.indexOf(type);
  return index === -1 ? releaseTypeOrder.length : index;
}

function compareReleases(a: Release, b: Release) {
  return (
    typeRank(a.type) - typeRank(b.type) ||
    (a.release_date < b.release_date ? -1 : a.release_date > b.release_date ? 1 : 0)
  );
}

export function getReleaseInfo(movie: MovieReq) {
  const originalCountry = movie.production_countries.at(0)?.iso_3166_1 ?? "";

  const releasesOf = (country: string) =>
    movie.release_dates.results.find((item) => item.iso_3166_1 === country)?.release_dates ?? [];

  const country = ["BR", ...(originalCountry === "" ? [] : [originalCountry])].find(
    (code) => releasesOf(code).length > 0,
  );

  if (country === undefined) {
    return { certification: "", release_date: movie.release_date, country: originalCountry };
  }

  const releases = releasesOf(country).toSorted(compareReleases);

  return {
    certification: releases.find((release) => release.certification !== "")?.certification ?? "",
    release_date: releases[0]?.release_date ?? movie.release_date,
    country,
  };
}
