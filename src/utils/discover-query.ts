import type { Sort } from "@/utils/genre-search";

const sortQueries: Record<Sort, (today: string) => Record<string, string>> = {
  popular: () => ({ sort_by: "popularity.desc" }),
  score: () => ({ sort_by: "vote_average.desc", "vote_count.gte": "300" }),
  newest: (today) => ({
    sort_by: "primary_release_date.desc",
    "primary_release_date.lte": today,
    "vote_count.gte": "10",
  }),
};

export function discoverQuery(genres: Array<number>, sort: Sort, today: Date) {
  return {
    language: "pt-BR",
    include_adult: "false",
    include_video: "false",
    page: "1",
    with_genres: genres.join(","),
    ...sortQueries[sort](today.toISOString().slice(0, 10)),
  };
}
