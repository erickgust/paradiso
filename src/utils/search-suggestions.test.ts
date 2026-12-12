import { describe, expect, it } from "vitest";
import { toSearchSuggestions } from "./search-suggestions";

const genres = [{ id: 18, name: "Drama" }];

const fightClub = {
  id: 550,
  title: "Clube da Luta",
  release_date: "1999-10-15",
  poster_path: "/a.jpg",
  genre_ids: [18],
  vote_average: 8.4,
  vote_count: 30_000,
  adult: false,
};

describe("toSearchSuggestions", () => {
  it("maps a result to the fields the panel shows", () => {
    expect(toSearchSuggestions([fightClub], genres, 6)).toEqual([
      {
        id: 550,
        title: "Clube da Luta",
        year: "1999",
        genre: "Drama",
        score: 84,
        posterPath: "/a.jpg",
      },
    ]);
  });

  it("keeps a missing poster as null", () => {
    expect(
      toSearchSuggestions([{ ...fightClub, poster_path: null }], genres, 6)[0]?.posterPath,
    ).toBeNull();
  });

  it("leaves the year empty without a valid release date", () => {
    expect(toSearchSuggestions([{ ...fightClub, release_date: "" }], genres, 6)[0]?.year).toBe("");
    expect(toSearchSuggestions([{ ...fightClub, release_date: "soon" }], genres, 6)[0]?.year).toBe(
      "",
    );
  });

  it("leaves the genre empty when it is unknown or missing", () => {
    expect(toSearchSuggestions([{ ...fightClub, genre_ids: [99] }], genres, 6)[0]?.genre).toBe("");
    expect(toSearchSuggestions([{ ...fightClub, genre_ids: [] }], genres, 6)[0]?.genre).toBe("");
  });

  it("has no score without votes", () => {
    expect(toSearchSuggestions([{ ...fightClub, vote_count: 0 }], genres, 6)[0]?.score).toBeNull();
  });

  it("drops adult results and keeps results without the flag", () => {
    const { adult: _adult, ...withoutFlag } = fightClub;

    expect(
      toSearchSuggestions([{ ...fightClub, id: 1, adult: true }, withoutFlag], genres, 6).map(
        (movie) => movie.id,
      ),
    ).toEqual([550]);
  });

  it("keeps at most the limit, in order", () => {
    const results = Array.from({ length: 10 }, (_, index) => ({ ...fightClub, id: index + 1 }));

    expect(toSearchSuggestions(results, genres, 6).map((movie) => movie.id)).toEqual([
      1, 2, 3, 4, 5, 6,
    ]);
  });

  it("returns nothing for no results", () => {
    expect(toSearchSuggestions([], genres, 6)).toEqual([]);
  });
});
