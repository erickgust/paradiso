import { describe, expect, it } from "vitest";
import { genreName } from "./genre-name";

const genres = [
  { id: 18, name: "Drama" },
  { id: 53, name: "Thriller" },
];

describe("genreName", () => {
  it("names the first genre of a movie", () => {
    expect(genreName([53, 18], genres)).toBe("Thriller");
  });

  it("is empty when the movie has no genre or it is unknown", () => {
    expect(genreName([], genres)).toBe("");
    expect(genreName([99], genres)).toBe("");
  });
});
