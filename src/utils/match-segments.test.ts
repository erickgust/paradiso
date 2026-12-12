import { describe, expect, it } from "vitest";
import { matchSegments } from "./match-segments";

describe("matchSegments", () => {
  it("marks the typed text at the start", () => {
    expect(matchSegments("Clube da Luta", "clube")).toEqual([
      { text: "Clube", match: true },
      { text: " da Luta", match: false },
    ]);
  });

  it("marks the typed text at the end, ignoring case", () => {
    expect(matchSegments("Kung Fu Futebol Clube", "CLUBE")).toEqual([
      { text: "Kung Fu Futebol ", match: false },
      { text: "Clube", match: true },
    ]);
  });

  it("ignores accents and keeps them in the result", () => {
    expect(matchSegments("Confusão em Família", "familia")).toEqual([
      { text: "Confusão em ", match: false },
      { text: "Família", match: true },
    ]);
  });

  it("leaves the text unmarked for a blank query", () => {
    expect(matchSegments("Matrix", "  ")).toEqual([{ text: "Matrix", match: false }]);
  });

  it("leaves the text unmarked without an occurrence", () => {
    expect(matchSegments("Matrix", "xyz")).toEqual([{ text: "Matrix", match: false }]);
  });

  it("marks only the first occurrence", () => {
    expect(matchSegments("ab ab", "ab")).toEqual([
      { text: "ab", match: true },
      { text: " ab", match: false },
    ]);
  });

  it("always rebuilds the input", () => {
    const text = "Pokémon: O Filme";

    expect(
      matchSegments(text, "filme")
        .map((segment) => segment.text)
        .join(""),
    ).toBe(text);
  });
});
